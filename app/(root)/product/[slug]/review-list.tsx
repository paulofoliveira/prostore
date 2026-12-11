'use client';

import { getReviews } from '@/lib/actions/review.actions';
import type { Review } from '@/types';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import ReviewForm from './review-form';
import ReviewCard from './review-card';

const ReviewList = ({ userId, productId, productSlug }: {
    userId: string;
    productId: string;
    productSlug: string;
}) => {
    const [reviews, setReviews] = useState<Review[]>([]);

    const loadReviews = async () => {
        const { data } = await getReviews({ productId });
        setReviews(data);
    };

    useEffect(() => {
        let isActive = true;

        getReviews({ productId }).then(({ data }) => {
            if (isActive) setReviews(data);
        });

        return () => {
            isActive = false;
        };
    }, [productId]);

    return (
        <div className='space-y-4'>
            {reviews.length === 0 && <div>No reviews yet</div>}

            {userId ? (
                <ReviewForm
                    userId={userId}
                    productId={productId}
                    onReviewSubmitted={loadReviews} />
            ) : (
                <div>
                    Please
                    <Link
                        className='px-2 text-blue-700'
                        href={`/sign-in?callbackUrl=/product/${productSlug}`}>
                        sign in
                    </Link>
                    to write a review
                </div>
            )}

            <div className='flex flex-col gap-3'>
                {reviews.map((review) => (
                    <ReviewCard review={review} key={review.id} />
                ))}
            </div>
        </div>
    );
};

export default ReviewList;
