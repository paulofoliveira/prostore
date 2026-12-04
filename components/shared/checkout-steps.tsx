import { cn } from "@/lib/utils";
import React from "react";
import { hr } from "zod/v4/locales";

const CheckoutSteps = ({ current = 0 }) => {

    const placeOrderStepName = 'Place Order';
    const steps = ['User Login', 'Shipping Address', 'Payment Method', placeOrderStepName];

    return (
        <div className="flex-between flex-col md:flex-row space-x-2 space-y-2 mb-10">
            {steps.map((step, index) => (
                <React.Fragment key={step}>
                    <div className={cn('p-2 w-56 rounded-full text-center text-sm', index === current ? 'bg-secondary' : '')}>
                        {step}
                    </div>
                    {step !== placeOrderStepName && (
                        <hr className='w-16 border-t border-gray-300 mx-2' />
                    )}
                </React.Fragment>
            ))}
        </div>
    );
}

export default CheckoutSteps;