'use client';

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime, formatId } from "@/lib/utils";
import { Order } from "@/types";

import CartOrOrderItemsTable from "@/components/shared/cart-or-order-items-table";
import CartOrOrderSummaryCard from "@/components/shared/cart-or-order-summary-card";

import { PayPalButtons, PayPalScriptProvider, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import { approvePayPalOrder, createPayPalOrder, deliverOrder, updateOrderToPaidCashOnDelivery } from "@/lib/actions/order.actions";

import { useToastManager } from '@/components/ui/toast';
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import StripePayment from "./stripe-payment";

const OrderDetailsTable = ({ order, stripeClientSecret, paypalClientId, isAdmin = false }: { order: Omit<Order, "paymentResult">, stripeClientSecret: string | null; paypalClientId: string, isAdmin: boolean }) => {

    const {
        shippingAddress,
        orderItems,
        paymentMethod,
        isDelivered,
        isPaid,
        paidAt,
        deliveredAt,
    } = order;

    const { add } = useToastManager();

    const PrintLoadingState = () => {
        const [{ isPending, isRejected }] = usePayPalScriptReducer();
        let status = '';
        if (isPending) {
            status = 'Loading Paypal...';
        }
        else if (isRejected) {
            status = 'Error Loading PayPal';
        }

        return status;
    }

    const handleCreatePayPalOrder = async (): Promise<string> => {

        const response = await createPayPalOrder(order.id);

        if (!response.success) {

            add({
                type: "error",
                description: response.message,
            });

            throw new Error(response.message);
        }

        return response.data;
    };

    const handleApprovePayPalOrder = async (data: { orderID: string }) => {

        const response = await approvePayPalOrder(order.id, data);

        add({
            type: !response.success ? "error" : "success",
            description: response.message
        });
    };

    // Button to mark order as paid:

    const MarkAsPaidButton = () => {

        const [isPending, startTransition] = useTransition();
        const { add } = useToastManager();

        return (<>
            <Button type="button" disabled={isPending} onClick={() =>
                startTransition(async () => {
                    const response = await updateOrderToPaidCashOnDelivery(order.id);
                    add({
                        type: !response.success ? "error" : "success",
                        description: response.message
                    });
                })}>
                {isPending ? 'processing...' : 'Mark as Paid'}
            </Button>
        </>)
    };

    // Button to mark order as delivered:

    const MarkAsDeliveredButton = () => {

        const [isPending, startTransition] = useTransition();
        const { add } = useToastManager();

        return (<>
            <Button type="button" disabled={isPending} onClick={() =>
                startTransition(async () => {
                    const response = await deliverOrder(order.id);
                    add({
                        type: !response.success ? "error" : "success",
                        description: response.message
                    });
                })}>
                {isPending ? 'processing...' : 'Mark as Delivered'}
            </Button>
        </>)
    };

    return (<>
        <h1 className="py-4 text-2xl">Order {formatId(order.id)}</h1>
        <div className="grid md:grid-cols-3 md:gap-5">
            <div className="md:col-span-2 space-y-4 overflow-x-auto">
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
            </div>
            <div>
                <CartOrOrderSummaryCard data={order}>
                    {!isPaid && paymentMethod === 'PayPal' && (
                        <div>
                            <PayPalScriptProvider options={{ clientId: paypalClientId }}>
                                <PrintLoadingState />
                                <PayPalButtons createOrder={handleCreatePayPalOrder} onApprove={handleApprovePayPalOrder} />
                            </PayPalScriptProvider>
                        </div>
                    )}

                    {!isPaid && paymentMethod === 'Stripe' && stripeClientSecret && (
                        <StripePayment priceInCents={Number(order.totalPrice) * 100} orderId={order.id} clientSecret={stripeClientSecret} />
                    )}

                    {isAdmin && !isPaid && paymentMethod === 'CashOnDelivery' && (
                        <MarkAsPaidButton />
                    )}

                    {isAdmin && isPaid && !isDelivered && (
                        <MarkAsDeliveredButton />
                    )}
                </CartOrOrderSummaryCard>
            </div>
        </div>
    </>);
}

export default OrderDetailsTable;
