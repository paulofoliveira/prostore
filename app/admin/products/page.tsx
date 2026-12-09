import { auth } from '@/auth';
import DeleteDialog from '@/components/shared/delete-dialog';
import Pagination from '@/components/shared/pagination';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { deleteProduct, getAllProducts } from '@/lib/actions/product.actions';
import { formatCurrency, formatId } from '@/lib/utils';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Admin Products' };

const AdminProductsPage = async (props: {
    searchParams: Promise<{ page?: string; query?: string; category?: string }>;
}) => {
    const session = await auth();

    if (session?.user?.role !== 'admin') {
        throw new Error('User is not authorized');
    }

    const { page: pageParam, query = '', category = '' } = await props.searchParams;
    const page = Number(pageParam) || 1;
    const products = await getAllProducts({ query, page, category });

    return (
        <div className='space-y-2'>
            <div className='flex-between'>
                <div className='flex items-center gap-3'>
                    <h1 className='h2-bold'>Products</h1>
                    {query && (
                        <div>
                            Filtered by <i>&quot;{query}&quot;</i>{' '}
                            <Button render={<Link href='/admin/products' />} variant='outline' size='sm'>
                                Remove Filter
                            </Button>
                        </div>
                    )}
                </div>
                <Button render={<Link href='/admin/products/create' />}>Create Product</Button>
            </div>

            <div className='overflow-x-auto'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>NAME</TableHead>
                            <TableHead className='text-right'>PRICE</TableHead>
                            <TableHead>CATEGORY</TableHead>
                            <TableHead>STOCK</TableHead>
                            <TableHead>RATING</TableHead>
                            <TableHead className='w-[100px]'>ACTIONS</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.data.map((product) => (
                            <TableRow key={product.id}>
                                <TableCell>{formatId(product.id)}</TableCell>
                                <TableCell>{product.name}</TableCell>
                                <TableCell className='text-right'>{formatCurrency(product.price)}</TableCell>
                                <TableCell>{product.category}</TableCell>
                                <TableCell>{product.stock}</TableCell>
                                <TableCell>{product.rating}</TableCell>
                                <TableCell className='flex gap-1'>
                                    <Button
                                        render={<Link href={`/admin/products/${product.id}`} />}
                                        variant='outline'
                                        size='sm'>
                                        Edit
                                    </Button>
                                    <DeleteDialog id={product.id} action={deleteProduct} resourceName='product' />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
            {products.totalPages > 1 && <Pagination page={page} totalPages={products.totalPages} />}
        </div>
    );
};

export default AdminProductsPage;
