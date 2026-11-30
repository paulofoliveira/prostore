"use server";

import { db } from "@/src/prisma/db";
import { Product } from "@/types";
import { LATEST_PRODUCTS_LIMIT } from "../constants";

export async function getLatestProducts(): Promise<Product[]> {
    const products = await db.orm.public.Product
        .orderBy((product) => product.createdAt.desc())
        .limit(LATEST_PRODUCTS_LIMIT)
        .all();

    return products.map((product) => ({
        ...product,
        images: product.images?.filter((image): image is string => image !== null) ?? [],
        price: product.price.toString(),
        rating: product.rating.toString(),
    }));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
    const product = await db.orm.public.Product.where({ slug }).first();

    if (!product) return null;

    return {
        ...product,
        images: product.images?.filter((image): image is string => image !== null) ?? [],
        price: product.price.toString(),
        rating: product.rating.toString(),
    };
}
