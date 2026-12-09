"use server";

import { db } from "@/src/prisma/db";
import { Product } from "@/types";
import { auth } from "@/auth";
import { PAGE_SIZE, LATEST_PRODUCTS_LIMIT } from "../constants";
import { formatError } from "../utils";
import { revalidatePath } from "next/cache";
import { insertProductSchema, updateProductSchema } from "../validators";
import z from "zod";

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

export async function getFeaturedProducts(): Promise<Product[]> {
    const products = await db.orm.public.Product
        .where({ isFeatured: true })
        .orderBy((product) => product.createdAt.desc())
        .limit(4)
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

export async function getProductById(id: string): Promise<Product | null> {
    const product = await db.orm.public.Product.where({ id }).first();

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

export async function getAllCategories() {
    const products = await db.orm.public.Product.select('category').all();
    const categories = new Map<string, number>();

    for (const product of products) {
        categories.set(product.category, (categories.get(product.category) ?? 0) + 1);
    }

    return Array.from(categories, ([category, _count]) => ({ category, _count }));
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

export async function updateProduct(id: string, data: z.infer<typeof updateProductSchema>) {
    try {
        const session = await auth();

        if (session?.user?.role !== 'admin') {
            throw new Error('User is not authorized');
        }

        const product = insertProductSchema.parse(data);
        const productExists = await db.orm.public.Product.where({ id }).first();

        if (!productExists) {
            throw new Error('Product not found');
        }

        await db.orm.public.Product.where({ id }).update(product);
        revalidatePath('/admin/products');
        revalidatePath(`/admin/products/${id}`);
        revalidatePath(`/product/${product.slug}`);

        return {
            success: true,
            message: 'Product updated successfully',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }
}

export async function createProduct(data: z.infer<typeof insertProductSchema>) {
    try {
        const session = await auth();

        if (session?.user?.role !== 'admin') {
            throw new Error('User is not authorized');
        }

        const product = insertProductSchema.parse(data);
        await db.orm.public.Product.create(product);
        revalidatePath('/admin/products');

        return {
            success: true,
            message: 'Product created successfully',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }
}
