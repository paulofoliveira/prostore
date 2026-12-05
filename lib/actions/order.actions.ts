'use server';

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { formatError } from "../utils";
import { auth } from "@/auth";
import { getMyCart } from "./cart.actions";
import { getUserById } from "./user.actions";
import { insertOrderItemSchema, insertOrderSchema } from "../validators";
import { db } from "@/src/prisma/db";

// Get order by id:

export async function getOrderById(orderId: string) {
    const order = await db.orm.public.Order
        .where({ id: orderId })
        .include("orderItems")
        .include("user", (user) => user.select("name", "email"))
        .first();

    if (!order) {
        return null;
    }

    return {
        ...order,
        user: order.user!,
    };
}

// Create order and create the order items:

export async function createOrder() {

    try {

        const session = await auth();
        if (!session) throw new Error('User is not authenticated');

        const cart = await getMyCart();
        const userId = session?.user?.id;
        if (!userId) throw new Error('User not found');

        const user = await getUserById(userId);

        if (!cart || cart.items.length === 0) {
            return {
                success: false,
                message: 'Your cart is empty',
                redirectTo: '.cart'
            };
        }

        if (!user.address) {
            return {
                success: false,
                message: 'No shipping address',
                redirectTo: '/shipping-address'
            };
        }

        if (!user.paymentMethod) {
            return {
                success: false,
                message: 'No payment method',
                redirectTo: '/payment-method'
            };
        }

        // Create order object:

        const order = insertOrderSchema.parse({
            userId: user.id,
            shippingAddress: user.address,
            paymentMethod: user.paymentMethod,
            itemsPrice: cart.itemsPrice,
            shippingPrice: cart.shippingPrice,
            taxPrice: cart.taxPrice,
            totalPrice: cart.totalPrice,
        });

        // Create a transaction to create order and order items in database:

        const orderItems = cart.items.map((item) => insertOrderItemSchema.parse(item));
        const createdOrder = await db.transaction(async (tx) => {
            const createdOrder = await tx.orm.public.Order.create(order);

            for (const item of orderItems) {
                await tx.orm.public.OrderItem.create({
                    ...item,
                    orderId: createdOrder.id,
                });
            }

            await tx.orm.public.Cart.where({ id: cart.id }).update({
                items: [],
                itemsPrice: "0.00",
                shippingPrice: "0.00",
                taxPrice: "0.00",
                totalPrice: "0.00",
            });

            return createdOrder;
        });

        return {
            success: true,
            message: "Order created successfully",
            redirectTo: `/order/${createdOrder.id}`,
        };

    } catch (error) {

        if (isRedirectError(error)) throw error;
        return {
            success: false,
            message: formatError(error)
        };
    }
}
