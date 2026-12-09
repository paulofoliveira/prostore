import DeleteDialog from '@/components/shared/delete-dialog';
import Pagination from '@/components/shared/pagination';
import { Badge } from '@/components/ui/badge';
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

export const metadata: Metadata = {
    title: 'Admin Users',
};

const AdminUsersPage = async (props: {
    searchParams: Promise<{ page?: string }>;
}) => {
    await requireAdmin();

    const { page = '1' } = await props.searchParams;
    const users = await getAllUsers({ page: Number(page) || 1 });

    return (
        <div className='space-y-2'>
            <h1 className='h2-bold'>Users</h1>
            {/* TODO: Add query filtering to getAllUsers before exposing the reference filter controls. */}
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
                                <TableCell>
                                    {/* TODO: Add /admin/users/[id] before exposing the reference Edit action. */}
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
