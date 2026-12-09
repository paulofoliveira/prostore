import DeleteDialog from '@/components/shared/delete-dialog';
import Pagination from '@/components/shared/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { deleteUser, getAllUsers } from '@/lib/actions/user.actions';
import { requireAdmin } from '@/lib/auth-guard';
import { formatId } from '@/lib/utils';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Admin Users',
};

const AdminUsersPage = async (props: {
    searchParams: Promise<{ page?: string; query?: string }>;
}) => {
    await requireAdmin();

    const { page = '1', query: searchText = '' } = await props.searchParams;
    const users = await getAllUsers({ page: Number(page) || 1, searchText });

    return (
        <div className='space-y-2'>
            <div className='flex items-center gap-3'>
                <h1 className='h2-bold'>Users</h1>
                {searchText && (
                    <div>
                        Filtered by <i>&quot;{searchText}&quot;</i>{' '}
                        <Button render={<Link href='/admin/users' />} variant='outline' size='sm'>
                            Remove Filter
                        </Button>
                    </div>
                )}
            </div>
            <div className='overflow-x-auto'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>NAME</TableHead>
                            <TableHead>EMAIL</TableHead>
                            <TableHead>ROLE</TableHead>
                            <TableHead>ACTIONS</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.data.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>{formatId(user.id)}</TableCell>
                                <TableCell>{user.name}</TableCell>
                                <TableCell>{user.email}</TableCell>
                                <TableCell>
                                    <Badge variant={user.role === 'user' ? 'secondary' : 'default'}>
                                        {user.role === 'user' ? 'User' : 'Admin'}
                                    </Badge>
                                </TableCell>
                                <TableCell className='flex gap-1'>
                                    <Button
                                        render={<Link href={`/admin/users/${user.id}`} />}
                                        variant='outline'
                                        size='sm'>
                                        Edit
                                    </Button>
                                    <DeleteDialog id={user.id} action={deleteUser} resourceName='user' />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            {users.totalPages > 1 && <Pagination page={Number(page) || 1} totalPages={users.totalPages} />}
        </div>
    );
};

export default AdminUsersPage;
