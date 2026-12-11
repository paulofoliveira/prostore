import { getOrderById } from "@/lib/actions/order.actions";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderDetailsTable from "./order-details-table";
import { ShippingAddress } from "@/types";
import { auth } from "@/auth";
import Stripe from 'stripe';

export const metadata: Metadata = {
    title: 'Order Details'
};

const OrderDetailsPage = async (props: {
    params: Promise<{ id: string }>
}) => {

    const { id } = await props.params;

    const order = await getOrderById(id);

    if (!order) {
        notFound();
    }

    const session = await auth();

    let stripeClientSecret = null;

    if (order.paymentMethod === 'Stripe' && !order.isPaid) {

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(Number(order.totalPrice) * 100),
            currency: 'USD',
            metadata: {
                orderId: order.id
            }
        });
        stripeClientSecret = paymentIntent.client_secret;
    }

    return (<>
        <OrderDetailsTable order={{
            ...order,
            shippingAddress: order.shippingAddress as ShippingAddress
        }}
            stripeClientSecret={stripeClientSecret}
            paypalClientId={process.env.PAYPAL_CLIENT_ID || 'sb'}
            isAdmin={session?.user?.role === 'admin' || false} />
    </>
    );
}

export default OrderDetailsPage;