'use client';

import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import { createOrder } from "@/lib/actions/order.actions";
import { Check, Loader } from "lucide-react";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useTransition } from "react";

const PlaceOrderForm = () => {
    const router = useRouter();
    const { add } = useToastManager();
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        startTransition(async () => {
            const response = await createOrder();

            if (!response.success) {
                add({
                    type: "error",
                    description: response.message,
                });
            }

            if ("redirectTo" in response && response.redirectTo) {
                router.push(response.redirectTo);
            }
        });
    };

    return (
        <form className="w-full" onSubmit={handleSubmit}>
            <Button className="w-full" type="submit" disabled={isPending}>
                {isPending ? (
                    <Loader className="size-4 animate-spin" />
                ) : (
                    <Check className="size-4" />
                )}
                Place Order
            </Button>
        </form>
    );
}

export default PlaceOrderForm;
