'use client';

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useToastManager } from '@/components/ui/toast';
import { Loader2 } from 'lucide-react';
import { useState, useTransition } from 'react';

type DeleteAction = (id: string) => Promise<{ success: boolean; message: string; }>;

const DeleteDialog = ({
    id,
    action,
    resourceName = 'order',
}: {
    id: string;
    action: DeleteAction;
    resourceName?: string;
}) => {
    const [open, setOpen] = useState(false);
    const [isPending, startTransition] = useTransition();
    const { add } = useToastManager();

    const handleDelete = () => {
        startTransition(async () => {
            const response = await action(id);

            add({
                description: response.message,
                type: response.success ? 'success' : 'error',
            });

            if (response.success) {
                setOpen(false);
            }
        });
    };

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger render={<Button variant='destructive' size='sm' />}>
                Delete
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete this {resourceName}?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. The {resourceName} will be permanently deleted.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={isPending} variant='destructive'>
                        {isPending && <Loader2 className='animate-spin' />}
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default DeleteDialog;
