import { z } from 'zod';
import { insertCartSchema, insertProductSchema } from '@/lib/validators';

export type Product = z.infer<typeof insertProductSchema> & {
    id: string;
    rating: string;
    numReviews: number;
    createdAt: Date;
};

export type Cart = z.infer<typeof insertCartSchema>;