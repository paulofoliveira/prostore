import ProductForm from '@/components/admin/product-form';
import { auth } from '@/auth';
import { getProductById } from '@/lib/actions/product.actions';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = { title: 'Update Product' };

const AdminProductUpdatePage = async (props: { params: Promise<{ id: string }> }) => {
    const session = await auth();

    if (session?.user?.role !== 'admin') {
        throw new Error('User is not authorized');
    }

    const { id } = await props.params;
    const product = await getProductById(id);

    if (!product) notFound();

    return (
        <div className='mx-auto max-w-5xl space-y-8'>
            <h1 className='h2-bold'>Update Product</h1>
            <ProductForm type='Update' product={product} productId={product.id} />
        </div>
    );
};

export default AdminProductUpdatePage;
