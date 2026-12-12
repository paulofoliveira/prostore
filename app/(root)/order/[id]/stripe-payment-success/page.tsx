import { Button } from "@/components/ui/button";
import { getOrderById } from "@/lib/actions/order.actions";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Stripe from "stripe";

const getStripe = () => {
    const apiKey = process.env.STRIPE_SECRET_KEY;

    if (!apiKey) {
        throw new Error('STRIPE_SECRET_KEY não foi configurada');
    }

    return new Stripe(apiKey);
};

const StripePaymentSuccessPage = async (props: {
    params: Promise<{ id: string; }>,
    searchParams: Promise<{ payment_intent: string; }>
}) => {

    const { id } = await props.params;
    const { payment_intent: paymentIntentId } = await props.searchParams;
    const stripe = getStripe();

    const order = await getOrderById(id);

    if (!order) {
        return notFound();
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.metadata.orderId == null || paymentIntent.metadata.orderId !== id) {
        return notFound();
    }

    const isSuccess = paymentIntent.status === 'succeeded';

    if (!isSuccess) {
        return redirect(`/order/${id}`);
    }

    return (<>
        <div className="max-w-4xl w-full mx-auto space-y-8">
            <div className="flex flex-col gap-6 items-center">
                <h1 className="h1-bold">Thanks for your purchase</h1>
                <div>We are processing your order</div>
                <Button render={<Link href={`/order/${id}`} />}>View Order</Button>
            </div>
        </div>
    </>);
}

export default StripePaymentSuccessPage;
