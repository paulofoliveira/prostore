"use server";

import { db } from "@/src/prisma/db";
import { Product } from "@/types";
import { auth } from "@/auth";
import { PAGE_SIZE, LATEST_PRODUCTS_LIMIT } from "../constants";
import { formatError } from "../utils";
import { revalidatePath } from "next/cache";

export async function getLatestProducts(): Promise<Product[]> {
    const products = await db.orm.public.Product
        .orderBy((product) => product.createdAt.desc())
        .limit(LATEST_PRODUCTS_LIMIT)
        .all();

    return products.map((product) => ({
        ...product,
        images: product.images?.filter((image): image is string => image !== null) ?? [],
        price: product.price,
        rating: product.rating,
    }));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
    const product = await db.orm.public.Product.where({ slug }).first();

    if (!product) return null;

    return {
        ...product,
        images: product.images?.filter((image): image is string => image !== null) ?? [],
        price: product.price,
        rating: product.rating,
    };
}

export async function getAllProducts({
    query = '',
    category = '',
    limit = PAGE_SIZE,
    page,
}: {
    query?: string;
    category?: string;
    limit?: number;
    page: number;
}) {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const normalizedCategory = category.trim().toLocaleLowerCase();

    // The current Prisma ORM preview API does not expose Prisma Client's
    // case-insensitive `contains` filter, so filter the ordered result set.
    const products = await db.orm.public.Product
        .orderBy((product) => product.createdAt.desc())
        .all();

    const filteredProducts = products.filter((product) => {
        const matchesQuery = !normalizedQuery || product.name.toLocaleLowerCase().includes(normalizedQuery);
        const matchesCategory = !normalizedCategory || product.category.toLocaleLowerCase() === normalizedCategory;

        return matchesQuery && matchesCategory;
    });

    return {
        data: filteredProducts.slice((page - 1) * limit, page * limit),
        totalPages: Math.ceil(filteredProducts.length / limit),
    };
}

export async function deleteProduct(id: string) {
    try {
        const session = await auth();

        if (session?.user?.role !== 'admin') {
            throw new Error('User is not authorized');
        }

        await db.orm.public.Product.where({ id }).delete();
        revalidatePath('/admin/products');

        return {
            success: true,
            message: 'Product deleted successfully',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }
}
