import { auth } from "@/auth";
import CheckoutSteps from "@/components/shared/checkout-steps";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getMyCart } from "@/lib/actions/cart.actions";
import { getUserById } from "@/lib/actions/user.actions";
import { ShippingAddress } from "@/types";
import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import PlaceOrderForm from "./place-order-form";
import CartOrOrderItemsTable from "@/components/shared/cart-or-order-items-table";
import CartOrOrderSummaryCard from "@/components/shared/cart-or-order-summary-card";

export const metadata: Metadata = {
    title: 'Place Order'
};

const PlaceOrderPage = async () => {

    const cart = await getMyCart();

    if (!cart || cart.items.length === 0) {
        redirect('/cart');
    }

    const session = await auth();

    const userId = session?.user?.id;

    if (!userId)
        throw new Error("No User ID");

    const user = await getUserById(userId);

    if (!user.address) redirect('/shipping-address');
    if (!user.paymentMethod) redirect('/payment-method');

    const userAddress = user.address as ShippingAddress;

    return (<>
        <CheckoutSteps current={3} />
        <h1 className="py-4 text-2xl">Place Order</h1>
        <div className="grid md:grid-cols-3 md:gap-5">
            <div className="md:col-span-2 overflow-x-auto space-y-4">
                <Card>
                    <CardContent className="p-4 gap-4">
                        <h2 className="text-xl pb-4">Shipping Address</h2>
                        <p>{userAddress.fullName}</p>
                        <p>
                            {userAddress.streetAddress}, {userAddress.city}{' '}
                            {userAddress.postalCode}, {userAddress.country}{' '}
                        </p>
                        <div className="mt-3">
                            <Link href='/shipping-address'>
                                <Button variant="outline">Edit</Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 gap-4">
                        <h2 className="text-xl pb-4">Payment Method</h2>
                        <p>{user.paymentMethod}</p>
                        <div className="mt-3">
                            <Link href='/payment-method'>
                                <Button variant="outline">Edit</Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className='p-4 gap-4'>
                        <h2 className='text-xl pb-4'>Order Items</h2>
                        <CartOrOrderItemsTable items={cart.items} />
                    </CardContent>
                </Card>
            </div>
            <div>
                <CartOrOrderSummaryCard data={cart}>
                    <PlaceOrderForm />
                </CartOrOrderSummaryCard>
            </div>
        </div>
    </>);
}

export default PlaceOrderPage;