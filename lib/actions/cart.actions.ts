'use server';

import { auth } from "@/auth";
import { cookies } from "next/headers";
import { db } from "@/src/prisma/db";
import { Cart, CartItem } from "@/types";
import { formatError, round2 } from "../utils";
import { cartItemSchema, insertCartSchema } from "../validators";
import { revalidatePath } from "next/cache";

const calculatePrice = (items: CartItem[]) => {

    const itemsPrice = round2(
        items.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0)
    ),
        shippingPrice = round2(itemsPrice > 100 ? 0 : 100),
        taxPrice = round2(0.15 * itemsPrice),
        totalPrice = itemsPrice + shippingPrice + taxPrice;

    return {
        itemsPrice: itemsPrice.toFixed(2),
        shippingPrice: shippingPrice.toFixed(2),
        taxPrice: taxPrice.toFixed(2),
        totalPrice: totalPrice.toFixed(2)
    };
};

export async function getMyCart(): Promise<(Cart & { id: string }) | undefined> {

    const sessionCartId = (await cookies()).get("sessionCartId")?.value;

    if (!sessionCartId) {
        throw new Error("Cart session not found");
    }

    const session = await auth();
    const userId = session?.user?.id;

    const cart = await db.orm.public.Cart.where({
        sessionCartId,
        ...(userId ? { userId } : {}),
    }).first();

    if (!cart) {
        return undefined;
    }

    return {
        id: cart.id,
        userId: cart.userId,
        sessionCartId: cart.sessionCartId,
        items: cartItemSchema.array().parse(cart.items ?? []),
        itemsPrice: cart.itemsPrice.toString(),
        totalPrice: cart.totalPrice.toString(),
        shippingPrice: cart.shippingPrice.toString(),
        taxPrice: cart.taxPrice.toString(),
    };
}

export async function addItemToCart(data: CartItem) {

    try {

        const sessionCartId = (await cookies()).get("sessionCartId")?.value;

        if (!sessionCartId) {
            throw new Error("Cart session not found");
        }

        const session = await auth();
        const userId = session?.user?.id;

        const cart = await getMyCart();
        const isNewCart = !cart;

        const item = cartItemSchema.parse(data);

        const product = await db.orm.public.Product.where({ id: item.productId }).first();

        if (!product) {
            throw new Error("Product not found");
        }

        if (product.stock < item.quantity) {
            throw new Error("Not enough items in stock");
        }

        if (!cart) {

            const newItems = [item];
            const newCart = insertCartSchema.parse({
                userId: userId,
                items: newItems,
                sessionCartId: sessionCartId,
                ...calculatePrice(newItems)
            });

            await db.orm.public.Cart.create(newCart);
        } else {
            const currentItems = cartItemSchema.array().parse(cart.items);
            const existingItem = currentItems.find(
                (cartItem) => cartItem.productId === item.productId
            );
            const quantity = (existingItem?.quantity ?? 0) + item.quantity;

            if (product.stock < quantity) {
                throw new Error("Not enough items in stock");
            }

            const updatedItems = existingItem
                ? currentItems.map((cartItem) =>
                    cartItem.productId === item.productId
                        ? { ...cartItem, quantity }
                        : cartItem
                )
                : [...currentItems, item];
            const updatedCart = insertCartSchema.parse({
                userId: cart.userId,
                items: updatedItems,
                sessionCartId: cart.sessionCartId,
                ...calculatePrice(updatedItems)
            });

            await db.orm.public.Cart.where({ id: cart.id }).update(updatedCart);
        }

        revalidatePath(`/product/${product.slug}`);

        return {
            success: true,
            message: isNewCart ? 'Item added to cart' : 'Cart updated'
        };

    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        };
    }
}

export async function removeItemFromCart(productId: string) {

    try {

        const cart = await getMyCart();

        if (!cart) {
            throw new Error("Cart not found");
        }

        const product = await db.orm.public.Product.where({ id: productId }).first();

        if (!product) {
            throw new Error("Product not found");
        }

        const currentItems = cartItemSchema.array().parse(cart.items);
        const existingItem = currentItems.find(
            (cartItem) => cartItem.productId === productId
        );

        if (!existingItem) {
            throw new Error("Item not found in cart");
        }

        const updatedItems = existingItem.quantity <= 1
            ? currentItems.filter((cartItem) => cartItem.productId !== productId)
            : currentItems.map((cartItem) =>
                cartItem.productId === productId
                    ? { ...cartItem, quantity: cartItem.quantity - 1 }
                    : cartItem
            );
        const updatedCart = insertCartSchema.parse({
            userId: cart.userId,
            items: updatedItems,
            sessionCartId: cart.sessionCartId,
            ...calculatePrice(updatedItems)
        });

        await db.orm.public.Cart.where({ id: cart.id }).update(updatedCart);
        revalidatePath(`/product/${product.slug}`);

        return {
            success: true,
            message: "Item removed from cart"
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error)
        };
    }
}
