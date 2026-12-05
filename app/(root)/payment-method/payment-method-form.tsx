'use client';

import { useToastManager } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { updateUserPaymentMethod } from '@/lib/actions/user.actions';
import { DEFAULT_PAYMENT_METHOD, PAYMENT_METHODS } from '@/lib/constants';
import { paymentMethodSchema } from '@/lib/validators';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Loader } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

const PaymentMethodForm = ({ preferredPaymentMethod }: { preferredPaymentMethod: string | null }) => {

    const { add } = useToastManager();
    const router = useRouter();

    const form = useForm<z.infer<typeof paymentMethodSchema>>({
        resolver: zodResolver(paymentMethodSchema),
        defaultValues: {
            type: preferredPaymentMethod || DEFAULT_PAYMENT_METHOD
        },
    });

    const [isPending, startTransition] = useTransition();

    const onSubmit: SubmitHandler<z.infer<typeof paymentMethodSchema>> = (values) => {
        startTransition(async () => {
            const response = await updateUserPaymentMethod(values);

            if (!response.success) {
                add({
                    type: 'error',
                    description: response.message,
                });
                return;
            }

            router.push('/place-order');
        });
    };

    return (
        <div className='mx-auto max-w-md space-y-4'>
            <h1 className='h2-bold mt-4'>Payment Method</h1>
            <p className='text-sm text-muted-foreground'>
                Please select a payment method.
            </p>
            <form
                method='post'
                className='space-y-4'
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}>
                <Controller
                    control={form.control}
                    name='type'
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <RadioGroup
                                value={field.value}
                                onValueChange={field.onChange}
                                aria-invalid={fieldState.invalid}
                                className='flex flex-col space-y-2'>
                                {PAYMENT_METHODS.map((paymentMethod) => (
                                    <Field
                                        key={paymentMethod}
                                        orientation='horizontal'
                                        className='items-center space-x-3 space-y-0'>
                                        <RadioGroupItem
                                            id={paymentMethod}
                                            value={paymentMethod}
                                        />
                                        <FieldLabel
                                            htmlFor={paymentMethod}
                                            className='font-normal'>
                                            {paymentMethod}
                                        </FieldLabel>
                                    </Field>
                                ))}
                            </RadioGroup>
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
                <div className='flex gap-2'>
                    <Button type='submit' disabled={isPending}>
                        {isPending ? (
                            <Loader className='size-4 animate-spin' />
                        ) : (
                            <ArrowRight className='size-4' />
                        )}
                        Continue
                    </Button>
                </div>
            </form>
        </div>
    );
}

export default PaymentMethodForm;
