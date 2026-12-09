'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToastManager } from '@/components/ui/toast';
import { updateUser } from '@/lib/actions/user.actions';
import { USER_ROLES } from '@/lib/constants';
import { updateUserSchema } from '@/lib/validators';
import { useRouter } from 'next/navigation';
import { SubmitEvent, useState, useTransition } from 'react';
import { z } from 'zod';

type User = z.infer<typeof updateUserSchema>;

const UpdateUserForm = ({ user }: { user: User }) => {
    const router = useRouter();
    const { add } = useToastManager();
    const [values, setValues] = useState<User>(user);
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();

        const parsed = updateUserSchema.safeParse(values);

        if (!parsed.success) {
            add({
                description: parsed.error.issues.map((issue) => issue.message).join('. '),
                type: 'error',
            });
        }
        else {
            startTransition(async () => {
                const response = await updateUser(parsed.data);
                add({ description: response.message, type: response.success ? 'success' : 'error' });

                if (response.success) router.push('/admin/users');
            });
        }
    };

    return (
        <form method='POST' onSubmit={handleSubmit} className='space-y-5'>
            <label className='grid gap-2 text-sm font-medium'>
                Email
                <Input value={values.email} disabled placeholder='Enter user email' />
            </label>
            <label className='grid gap-2 text-sm font-medium'>
                Name
                <Input
                    value={values.name}
                    onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
                    placeholder='Enter user name'
                    required
                />
            </label>
            <label className='grid gap-2 text-sm font-medium'>
                Role
                <select
                    value={values.role}
                    onChange={(event) => setValues((current) => ({ ...current, role: event.target.value }))}
                    className='h-9 rounded-md border border-input bg-transparent px-3 text-sm'>
                    {USER_ROLES.map((role) => (
                        <option key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                        </option>
                    ))}
                </select>
            </label>
            <Button type='submit' className='w-full' disabled={isPending}>
                {isPending ? 'Submitting...' : 'Update User'}
            </Button>
        </form>
    );
};

export default UpdateUserForm;
