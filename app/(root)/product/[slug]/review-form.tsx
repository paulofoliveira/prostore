'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToastManager } from '@/components/ui/toast';
import { createUpdateReview, getReviewByProductId } from '@/lib/actions/review.actions';
import { reviewFormDefaultValues } from '@/lib/constants';
import { insertReviewSchema } from '@/lib/validators';
import { Star } from 'lucide-react';
import { SubmitEvent, useState, useTransition } from 'react';

type ReviewFormValues = {
    title: string;
    description: string;
    rating: number;
};

const ReviewForm = ({ userId, productId, onReviewSubmitted }: {
    userId: string;
    productId: string;
    onReviewSubmitted: () => void;
}) => {
    const { add } = useToastManager();
    const [open, setOpen] = useState(false);
    const [values, setValues] = useState<ReviewFormValues>(reviewFormDefaultValues);
    const [isPending, startTransition] = useTransition();

    const setValue = <K extends keyof ReviewFormValues>(key: K, value: ReviewFormValues[K]) => {
        setValues((current) => ({ ...current, [key]: value }));
    };

    const handleOpenForm = async () => {
        try {
            const review = await getReviewByProductId({ productId });

            if (review) {
                setValues({
                    title: review.title,
                    description: review.description,
                    rating: review.rating,
                });
            } else {
                setValues(reviewFormDefaultValues);
            }

            setOpen(true);
        } catch (error) {
            add({
                description: error instanceof Error ? error.message : 'Unable to load your review.',
                type: 'error',
            });
        }
    };

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        const parsed = insertReviewSchema.safeParse({
            ...values,
            productId,
            userId,
        });

        if (!parsed.success) {
            add({
                description: parsed.error.issues.map((issue) => issue.message).join('. '),
                type: 'error',
            });
            return;
        }

        startTransition(async () => {
            const response = await createUpdateReview(parsed.data);

            add({
                description: response.message,
                type: response.success ? 'success' : 'error',
            });

            if (response.success) {
                setOpen(false);
                onReviewSubmitted();
            }
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <Button type='button' onClick={handleOpenForm}>
                Write a Review
            </Button>
            <DialogContent>
                <form method='post' onSubmit={handleSubmit} className='space-y-4'>
                    <DialogHeader>
                        <DialogTitle>Write a Review</DialogTitle>
                        <DialogDescription>
                            Share your thoughts with other customers.
                        </DialogDescription>
                    </DialogHeader>
                    <label className='grid gap-2 text-sm font-medium'>
                        Title
                        <Input
                            value={values.title}
                            onChange={(event) => setValue('title', event.target.value)}
                            placeholder='Enter title' />
                    </label>
                    <label className='grid gap-2 text-sm font-medium'>
                        Description
                        <Textarea
                            value={values.description}
                            onChange={(event) => setValue('description', event.target.value)}
                            placeholder='Enter description' />
                    </label>
                    <div className='grid gap-2 text-sm font-medium'>
                        <span>Rating</span>
                        <Select
                            value={values.rating ? String(values.rating) : undefined}
                            onValueChange={(value) => setValue('rating', Number(value))}>
                            <SelectTrigger className='w-full'>
                                <SelectValue placeholder='Select a rating' />
                            </SelectTrigger>
                            <SelectContent>
                                {Array.from({ length: 5 }, (_, index) => index + 1).map((rating) => (
                                    <SelectItem key={rating} value={String(rating)}>
                                        <span className='flex items-center gap-1'>
                                            {rating}
                                            <Star className='size-4 fill-yellow-400 text-yellow-400' />
                                        </span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button type='submit' size='lg' className='w-full' disabled={isPending}>
                            {isPending ? 'Submitting...' : 'Submit'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ReviewForm;
