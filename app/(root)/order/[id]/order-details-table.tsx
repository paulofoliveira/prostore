'use client';

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime, formatId } from "@/lib/utils";
import { Order } from "@/types";

import CartOrOrderItemsTable from "@/components/shared/cart-or-order-items-table";
import CartOrOrderSummaryCard from "@/components/shared/cart-or-order-summary-card";

const OrderDetailsTable = ({ order }: { order: Order }) => {

    const {
        shippingAddress,
        orderItems,
        paymentMethod,
        isDelivered,
        isPaid,
        paidAt,
        deliveredAt,
    } = order;


    return (<>
        <h1 className="py-4 text-2xl">Order {formatId(order.id)}</h1>
        <div className="grid md:grid-cols-3 md:gap-5">
            <div className="col-span-2 space-4-y overlow-x-auto">
                <Card>
                    <CardContent className="p-4 gap-4">
                        <h2 className="text-xl pb-4">Payment Method</h2>
                        <p className="mb-2">{paymentMethod}</p>
                        {isPaid ? (
                            <Badge variant="secondary">
                                Paid at {formatDateTime(paidAt!).dateTime}
                            </Badge>
                        ) : (
                            <Badge variant="destructive">Not paid</Badge>
                        )}
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 gap-4">
                        <h2 className="text-xl pb-4">Shipping Address</h2>
                        <p >{shippingAddress.fullName}</p>
                        <p className="mb-2">
                            {shippingAddress.streetAddress}, {shippingAddress.city}{' '}
                            {shippingAddress.postalCode}, {shippingAddress.country}{' '}
                        </p>
                        {isDelivered ? (
                            <Badge variant="secondary">
                                Delivered at {formatDateTime(deliveredAt!).dateTime}
                            </Badge>
                        ) : (
                            <Badge variant="destructive">Not delivered</Badge>
                        )}
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 gap-4">
                        <h2 className="text-xl pb-4">Ordem Items</h2>
                        <CartOrOrderItemsTable items={orderItems} />
                    </CardContent>
                </Card>
                <CartOrOrderSummaryCard data={order} />
            </div>
        </div>
    </>);
}

export default OrderDetailsTable;