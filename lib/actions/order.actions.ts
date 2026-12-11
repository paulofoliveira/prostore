'use server';

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { formatError } from "../utils";
import { auth } from "@/auth";
import { getMyCart } from "./cart.actions";
import { getUserById } from "./user.actions";
import { insertOrderItemSchema, insertOrderSchema, paymentResultSchema } from "../validators";
import { db } from "@/src/prisma/db";
import { paypal } from "../paypal";
import { PaymentResult, ShippingAddress } from "@/types";
import { revalidatePath } from "next/cache";
import { PAGE_SIZE } from "../constants";
import { sendPurchaseReceipt } from "@/email";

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

// Create new paypal order:

export async function createPayPalOrder(orderId: string) {
    try {

        const order = await getOrderById(orderId);

        if (!order) {
            throw new Error("Order not found");
        }

        const price = Number(order.totalPrice);
        const payPalOrder = await paypal.createOrder(price);
        const paymentResult = paymentResultSchema.parse({
            id: payPalOrder.id,
            status: "",
            email_address: "",
            pricePaid: "0",
        });

        await db.orm.public.Order.where({ id: orderId }).update({ paymentResult });

        return {
            success: true,
            message: "Item order created successfully",
            data: payPalOrder.id,
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        };
    }
}

// Approve paypal order and update order to paid:

export async function approvePayPalOrder(orderId: string, data: { orderID: string }) {
    try {

        const order = await getOrderById(orderId);

        if (!order) {
            throw new Error("Order not found");
        }

        const captureData = await paypal.capturePayment(data.orderID);

        if (!captureData || captureData.id !== (order.paymentResult as PaymentResult)?.id || captureData.status !== "COMPLETED") {
            throw new Error("Error in PayPal payment");
        }

        await updateOrderToPaid({
            orderId,
            paymentResult: {
                id: captureData.id,
                status: captureData.status,
                email_address: captureData.payer.email_address,
                pricePaid: captureData.purchase_units[0]?.payments?.captures[0]?.amount?.value
            }
        });

        revalidatePath(`/order/${order.id}`);

        return {
            success: true,
            message: "Your order had been paid"
        };

    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        };
    }
}

// Update order to paid:

export async function updateOrderToPaid({ orderId, paymentResult }: { orderId: string; paymentResult?: PaymentResult }) {

    const order = await getOrderById(orderId);

    if (!order) {
        throw new Error("Order not found");
    }

    if (order.isPaid) {
        throw new Error("Order is already paid");
    }

    const validatedPaymentResult = paymentResult ? paymentResultSchema.parse(paymentResult) : undefined;

    await db.transaction(async (tx) => {
        await tx.orm.public.Order.where({ id: order.id }).update({
            isPaid: true,
            paidAt: new Date(),
            paymentResult: validatedPaymentResult,
        });

        for (const item of order.orderItems) {
            const product = await tx.orm.public.Product.where({ id: item.productId }).first();

            if (!product) {
                throw new Error(`Product ${item.productId} not found`);
            }

            if (product.stock < item.quantity) {
                throw new Error(`Not enough stock for ${product.name}`);
            }

            await tx.orm.public.Product.where({ id: product.id }).update({
                stock: product.stock - item.quantity,
            });
        }
    });

    const updatedOrder = await getOrderById(orderId);

    if (!updatedOrder) throw new Error('Order not found');

    sendPurchaseReceipt({
        order: {
            ...updatedOrder,
            shippingAddress: updatedOrder.shippingAddress as ShippingAddress,
            paymentResult: updatedOrder.paymentResult as PaymentResult,
        },
    });

}

// Get user's orders:

export async function getMyOrders({ limit = PAGE_SIZE, page }: {
    limit?: number;
    page: number;
}) {
    const session = await auth();

    if (!session)
        throw new Error("User is not authorized");

    const userId = session?.user?.id;

    if (!userId)
        throw new Error("User not found in session");

    const orders = db.orm.public.Order.where({ userId });

    const [data, { totalOrders }] = await Promise.all([
        orders
            .orderBy((order) => order.createdAt.desc())
            .limit(limit)
            .offset((page - 1) * limit)
            .all(),
        orders.aggregate((aggregate) => ({ totalOrders: aggregate.count() })),
    ]);

    return {
        data,
        totalPages: Math.ceil(totalOrders / limit),
    };
}

// Get all orders for the admin dashboard:

export async function getAllOrders({ limit = PAGE_SIZE, page, query = '' }: {
    limit?: number;
    page: number;
    query?: string;
}) {
    const orders = db.orm.public.Order;

    const normalizedQuery = query.trim().toLocaleLowerCase();
    const data = await orders
        .include("user", (user) => user.select("name"))
        .orderBy((order) => order.createdAt.desc())
        .all();

    const filteredOrders = data.filter((order) =>
        !normalizedQuery || order.user?.name.toLocaleLowerCase().includes(normalizedQuery)
    );

    return {
        data: filteredOrders.slice((page - 1) * limit, page * limit),
        totalPages: Math.ceil(filteredOrders.length / limit),
    };
}

type SalesDataType = {
    month: string;
    totalSales: number;
}[];

// Get sales data and order summary:

export async function getOrderSummary() {
    const [
        { ordersCount, totalSales },
        { productsCount },
        { usersCount },
        ordersForSalesData,
        latestSales,
    ] = await Promise.all([
        db.orm.public.Order.aggregate((aggregate) => ({
            ordersCount: aggregate.count(),
            totalSales: aggregate.sum("totalPrice"),
        })),
        db.orm.public.Product.aggregate((aggregate) => ({
            productsCount: aggregate.count(),
        })),
        db.orm.public.User.aggregate((aggregate) => ({
            usersCount: aggregate.count(),
        })),
        db.orm.public.Order
            .select("createdAt", "totalPrice")
            .orderBy((order) => order.createdAt.asc())
            .all(),
        db.orm.public.Order
            .include("user", (user) => user.select("name"))
            .orderBy((order) => order.createdAt.desc())
            .limit(6)
            .all(),
    ]);

    const salesByMonth = new Map<string, number>();

    for (const order of ordersForSalesData) {
        const month = `${String(order.createdAt.getUTCMonth() + 1).padStart(2, "0")}/${String(order.createdAt.getUTCFullYear()).slice(-2)}`;
        salesByMonth.set(month, (salesByMonth.get(month) ?? 0) + Number(order.totalPrice));
    }

    const salesData: SalesDataType = Array.from(salesByMonth, ([month, totalSales]) => ({
        month,
        totalSales,
    }));

    return {
        ordersCount,
        productsCount,
        usersCount,
        totalSales: Number(totalSales ?? 0),
        salesData,
        latestSales,
    };
}

// Delete an order:

export async function deleteOrder(id: string) {
    try {
        await db.orm.public.Order.where({ id }).delete();

        revalidatePath('/admin/orders');

        return {
            success: true,
            message: 'Order deleted successfully',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }
}

// Update "Cash on Delivery" (COD) order to paid:

export async function updateOrderToPaidCashOnDelivery(orderId: string) {
    try {

        await updateOrderToPaid({ orderId });
        revalidatePath(`/order/${orderId}`);

        return {
            success: true,
            message: "Order marked as paid"
        };

    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }
}

// Update "Cash on Delivery" (COD) order to delivered:


export async function deliverOrder(orderId: string) {
    try {

        const order = await db.orm.public.Order.where({ id: orderId }).first();

        if (!order) {
            throw new Error("Order not found");
        }

        if (!order.isPaid) {
            throw new Error("Order is not paid");
        }

        await db.orm.public.Order.where({ id: orderId }).update({
            isDelivered: true,
            deliveredAt: new Date()
        });

        revalidatePath(`/order/${orderId}`);

        return {
            success: true,
            message: "Order has been marked delivered"
        };

    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }
}
