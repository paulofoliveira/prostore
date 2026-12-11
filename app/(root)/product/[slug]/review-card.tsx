import Rating from "@/components/shared/product/rating";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import { Review } from "@/types";
import { Calendar, Star, User } from "lucide-react";

const ReviewCard = ({ review }: { review: Review }) => {
    return (<>
        <Card>
            <CardHeader>
                <CardTitle>{review.title}</CardTitle>
                <CardDescription>{review.description}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className='flex space-x-4 text-sm text-muted-foreground'>
                    <Rating value={review.rating} />
                    <div className='flex items-center'>
                        <User className='mr-1 size-3' />
                        {review.user?.name ?? 'User'}
                    </div>
                    <div className='flex items-center'>
                        <Calendar className='mr-1 size-3' />
                        {formatDateTime(review.createdAt).dateTime}
                    </div>
                </div>
            </CardContent>
        </Card>
    </>);
}

export default ReviewCard;