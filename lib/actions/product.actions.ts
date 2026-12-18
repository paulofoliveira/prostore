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
    'use cache';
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
    'use cache';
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
    query = 'all',
    category = 'all',
    limit = PAGE_SIZE,
    page,
    price = 'all',
    rating = 'all',
    sort = 'newest',
}: {
    query?: string;
    category?: string;
    limit?: number;
    page: number;
    price?: string;
    rating?: string;
    sort?: string;
}) {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const normalizedCategory = category.trim().toLocaleLowerCase();
    const [minimumPrice, maximumPrice] = price.split('-').map(Number);
    const hasPriceFilter =
        price !== 'all' &&
        Number.isFinite(minimumPrice) &&
        Number.isFinite(maximumPrice);
    const minimumRating = Number(rating);
    const hasRatingFilter = rating !== 'all' && Number.isFinite(minimumRating);

    // The current Prisma ORM preview API does not expose Prisma Client's
    // case-insensitive `contains` filter, so filter the ordered result set.
    const products = await db.orm.public.Product
        .orderBy((product) => product.createdAt.desc())
        .all();

    const filteredProducts = products.filter((product) => {
        const matchesQuery =
            !normalizedQuery ||
            normalizedQuery === 'all' ||
            product.name.toLocaleLowerCase().includes(normalizedQuery);
        const matchesCategory =
            !normalizedCategory ||
            normalizedCategory === 'all' ||
            product.category.toLocaleLowerCase() === normalizedCategory;
        const productPrice = Number(product.price);
        const matchesPrice =
            !hasPriceFilter ||
            (productPrice >= minimumPrice && productPrice <= maximumPrice);
        const matchesRating =
            !hasRatingFilter || Number(product.rating) >= minimumRating;

        return matchesQuery && matchesCategory && matchesPrice && matchesRating;
    });

    const sortedProducts = filteredProducts.sort((first, second) => {
        if (sort === 'lowest') return Number(first.price) - Number(second.price);
        if (sort === 'highest') return Number(second.price) - Number(first.price);
        if (sort === 'rating') return Number(second.rating) - Number(first.rating);

        return second.createdAt.getTime() - first.createdAt.getTime();
    });

    return {
        data: sortedProducts.slice((page - 1) * limit, page * limit).map((product) => ({
            ...product,
            images: product.images?.filter((image): image is string => image !== null) ?? [],
            price: product.price,
            rating: product.rating,
        })),
        totalPages: Math.ceil(sortedProducts.length / limit),
    };
}

export async function getAllCategories() {
    'use cache';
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
