import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { ReactNode } from "react";

const CartOrOrderSummaryCard = ({
    data,
    children,
}: {
    data: {
        itemsPrice: string;
        taxPrice: string;
        shippingPrice: string;
        totalPrice: string;
    };
    children?: ReactNode;
}) => {
    return (<>
        <Card>
            <CardContent className='p-4 gap-4 space-y-4'>
                <div className='flex justify-between'>
                    <div>Items</div>
                    <div>{formatCurrency(data.itemsPrice)}</div>
                </div>
                <div className='flex justify-between'>
                    <div>Tax</div>
                    <div>{formatCurrency(data.taxPrice)}</div>
                </div>
                <div className='flex justify-between'>
                    <div>Shipping</div>
                    <div>{formatCurrency(data.shippingPrice)}</div>
                </div>
                <div className='flex justify-between'>
                    <div>Total</div>
                    <div>{formatCurrency(data.totalPrice)}</div>
                </div>
                {children}
            </CardContent>
        </Card>
    </>);
}

export default CartOrOrderSummaryCard;