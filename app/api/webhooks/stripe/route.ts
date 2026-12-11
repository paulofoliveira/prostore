import { updateOrderToPaid } from "@/lib/actions/order.actions";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(req: NextRequest) {

    const requestContent = await req.text();
    const stripeSignature = req.headers.get('stripe-signature') as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET as string;

    const event = await Stripe.webhooks.constructEvent(
        requestContent,
        stripeSignature,
        webhookSecret
    );

    if (event.type === 'charge.succeeded') {

        const { object } = event.data;

        await updateOrderToPaid({
            orderId: object.metadata.orderId, paymentResult: {
                id: object.id,
                status: 'COMPLETED',
                email_address: object.billing_details.email!,
                pricePaid: (object.amount / 100).toFixed()
            }
        });

        return NextResponse.json({
            message: "updateOrderToPaid was successful"
        });
    }

    return NextResponse.json({
        message: "Event is not change.succeded"
    });
}
