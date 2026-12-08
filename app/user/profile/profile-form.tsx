'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader, Save } from 'lucide-react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { useSession } from 'next-auth/react';
import { useTransition } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useToastManager } from '@/components/ui/toast';
import { updateProfile } from '@/lib/actions/user.actions';
import { updateProfileSchema } from '@/lib/validators';

type ProfileValues = z.infer<typeof updateProfileSchema>;

const ProfileForm = () => {
    const { data: session, update } = useSession();
    const { add } = useToastManager();
    const [isPending, startTransition] = useTransition();

    const form = useForm<ProfileValues>({
        resolver: zodResolver(updateProfileSchema),
        defaultValues: {
            name: session?.user?.name ?? '',
        },
    });

    const onSubmit: SubmitHandler<ProfileValues> = (values) => {
        startTransition(async () => {
            const response = await updateProfile(values);

            if (response.success) {
                await update({ name: values.name });
            }

            add({
                type: response.success ? 'success' : 'error',
                description: response.message,
            });
        });
    };

    return (
        <form
            method='post'
            className='space-y-4'
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}>
            <Controller
                control={form.control}
                name='name'
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor='name'>Name</FieldLabel>
                        <Input
                            {...field}
                            id='name'
                            placeholder='Enter your name'
                            autoComplete='name'
                            aria-invalid={fieldState.invalid} />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />
            <Button type='submit' disabled={isPending}>
                {isPending ? <Loader className='size-4 animate-spin' /> : <Save className='size-4' />}
                Update Profile
            </Button>
        </form>
    );
};

export default ProfileForm;
