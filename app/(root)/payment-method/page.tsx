import { auth } from "@/auth";
import PaymentMethodForm from "./payment-method-form";
import { getUserById } from "@/lib/actions/user.actions";
import CheckoutSteps from "@/components/shared/checkout-steps";

const PaymentMethodPage = async () => {

    const session = await auth();
    const userId = session?.user?.id;

    if (!userId)
        throw new Error("No User ID");

    const user = await getUserById(userId);

    return (
        <>
            <CheckoutSteps current={2} />
            <PaymentMethodForm preferredPaymentMethod={user.paymentMethod} />
        </>
    );
}

export default PaymentMethodPage;