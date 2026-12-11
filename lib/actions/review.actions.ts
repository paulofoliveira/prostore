'use server';

import { auth } from '@/auth';
import { db } from '@/src/prisma/db';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { formatError } from '../utils';
import { insertReviewSchema } from '../validators';

// Create or update a review and refresh the product rating summary.

export async function createUpdateReview(data: z.infer<typeof insertReviewSchema>) {
    try {
        const session = await auth();
        const userId = session?.user?.id;

        if (!userId) {
            throw new Error('User is not authenticated');
        }

        // Always take the author from the authenticated session, never from client input.
        const review = insertReviewSchema.parse({ ...data, userId });
        const product = await db.orm.public.Product.where({ id: review.productId }).first();

        if (!product) {
            throw new Error('Product not found');
        }

        await db.transaction(async (tx) => {
            const existingReview = await tx.orm.public.Review.where({
                productId: review.productId,
                userId: review.userId,
            }).first();

            if (existingReview) {
                await tx.orm.public.Review.where({ id: existingReview.id }).update({
                    title: review.title,
                    description: review.description,
                    rating: review.rating,
                });
            } else {
                await tx.orm.public.Review.create(review);
            }

            const { averageRating, numReviews } = await tx.orm.public.Review
                .where({ productId: review.productId })
                .aggregate((aggregate) => ({
                    averageRating: aggregate.avg('rating'),
                    numReviews: aggregate.count(),
                }));

            await tx.orm.public.Product.where({ id: review.productId }).update({
                rating: String(averageRating ?? 0),
                numReviews,
            });
        });

        revalidatePath(`/product/${product.slug}`);

        return {
            success: true,
            message: 'Review updated successfully',
        };
    } catch (error) {
        return {
            success: false,
            message: formatError(error),
        };
    }

}

export async function getReviews({ productId }: { productId: string }) {
    const data = await db.orm.public.Review
        .where({ productId })
        .include('user', (user) => user.select('name'))
        .orderBy((review) => review.createdAt.desc())
        .all();

    return { data };
}

export async function getReviewByProductId({ productId }: { productId: string }) {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
        throw new Error('User is not authenticated');
    }

    return db.orm.public.Review.where({ productId, userId }).first();
}
