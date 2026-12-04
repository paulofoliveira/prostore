'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToastManager } from "@/components/ui/toast";
import { updateUserAddress } from "@/lib/actions/user.actions";
import { ShippingAddress } from "@/types";
import { shippingAddressSchema } from "@/lib/validators";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { useTransition } from "react";
import { shippingAddressDefaultValues } from "@/lib/constants";
import { useRouter } from "next/navigation";

const ShippingAddressForm = ({ address }: { address?: ShippingAddress }) => {
    const router = useRouter();
    const { add } = useToastManager();
    const [isPending, startTransition] = useTransition();
    const form = useForm<ShippingAddress>({
        resolver: zodResolver(shippingAddressSchema),
        defaultValues: address ?? shippingAddressDefaultValues,
    });

    const onSubmit: SubmitHandler<ShippingAddress> = (values) => {
        startTransition(async () => {
            const response = await updateUserAddress(values);

            add({
                description: response.message,
                type: response.success ? "success" : "error",
            });

            if (response.success)
                router.push('/payment-method');
        });
    };

    return (
        <div className="mx-auto max-w-md space-y-4">
            <h1 className="h2-bold mt-4">Shipping Address</h1>
            <p className="text-sm text-muted-foreground">
                Please enter an address to ship to.
            </p>
            <form
                method="post"
                className="space-y-4"
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}>
                <div className="flex flex-col gap-5 md:flex-row">
                    <Controller control={form.control} name="fullName" render={({ field, fieldState }) => (
                        <Field className="w-full" data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="fullName">Full Name</FieldLabel>
                            <Input {...field} id="fullName" placeholder="Enter full name" autoComplete="name" aria-invalid={fieldState.invalid} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )} />
                </div>
                <div className="flex flex-col gap-5 md:flex-row">
                    <Controller control={form.control} name="streetAddress" render={({ field, fieldState }) => (
                        <Field className="w-full" data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="streetAddress">Address</FieldLabel>
                            <Input {...field} id="streetAddress" placeholder="Enter address" autoComplete="street-address" aria-invalid={fieldState.invalid} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )} />
                </div>
                <div className="flex flex-col gap-5 md:flex-row">
                    <Controller control={form.control} name="city" render={({ field, fieldState }) => (
                        <Field className="w-full" data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="city">City</FieldLabel>
                            <Input {...field} id="city" placeholder="Enter city" autoComplete="address-level2" aria-invalid={fieldState.invalid} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )} />
                </div>
                <div className="flex flex-col gap-5 md:flex-row">
                    <Controller control={form.control} name="postalCode" render={({ field, fieldState }) => (
                        <Field className="w-full" data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="postalCode">Postal Code</FieldLabel>
                            <Input {...field} id="postalCode" placeholder="Enter postal code" autoComplete="postal-code" aria-invalid={fieldState.invalid} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )} />
                </div>
                <div className="flex flex-col gap-5 md:flex-row">
                    <Controller control={form.control} name="country" render={({ field, fieldState }) => (
                        <Field className="w-full" data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="country">Country</FieldLabel>
                            <Input {...field} id="country" placeholder="Enter country" autoComplete="country-name" aria-invalid={fieldState.invalid} />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )} />
                </div>
                <div className="flex gap-2">
                    <Button type="submit" disabled={isPending}>
                        {isPending ? <Loader className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
                        Continue
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default ShippingAddressForm;
