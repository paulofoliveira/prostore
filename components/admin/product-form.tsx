'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToastManager } from '@/components/ui/toast';
import { createProduct, updateProduct } from '@/lib/actions/product.actions';
import { productDefaultValues } from '@/lib/constants';
import { insertProductSchema, updateProductSchema } from '@/lib/validators';
import { UploadButton } from '@/lib/uploadthing';
import { Product } from '@/types';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { SubmitEvent, useState, useTransition } from 'react';
import slugify from 'slugify';

type ProductValues = Omit<Product, 'id' | 'rating' | 'numReviews' | 'createdAt'>;

const createEmptyProduct = (): ProductValues => ({
    ...productDefaultValues,
    images: [],
});

const ProductForm = ({ type, product, productId }: {
    type: 'Create' | 'Update'; product?: Product; productId?: string;
}) => {
    const router = useRouter();
    const { add } = useToastManager();
    const [isPending, startTransition] = useTransition();
    const [values, setValues] = useState<ProductValues>(() => product ?? createEmptyProduct());

    const setValue = <K extends keyof ProductValues>(key: K, value: ProductValues[K]) => {
        setValues((current) => ({ ...current, [key]: value }));
    };

    const generateSlug = () => {
        setValue('slug', slugify(values.name, { lower: true }));
    };

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {

        event.preventDefault();
        const data = values;

        if (type === 'Update') {
            if (!productId) {
                add({
                    description: 'Product ID is required',
                    type: 'error'
                });
                return;
            }

            const parsed = updateProductSchema.safeParse({ ...data, id: productId });

            if (!parsed.success) {
                add({
                    description: parsed.error.issues.map((issue) => issue.message).join('. '),
                    type: 'error'
                });
                return;
            }

            startTransition(async () => {
                const response = await updateProduct(productId, parsed.data);
                add({
                    description: response.message,
                    type: response.success ? 'success' : 'error'
                });
                if (response.success) router.push('/admin/products');
            });

            return;
        }

        const parsed = insertProductSchema.safeParse(data);

        if (!parsed.success) {
            add({
                description: parsed.error.issues.map((issue) => issue.message).join('. '),
                type: 'error'
            });
            return;
        }

        startTransition(async () => {

            const response = await createProduct(parsed.data);

            add({
                description: response.message,
                type: response.success ? 'success' : 'error'
            });

            if (response.success) {
                setValues(createEmptyProduct());
                router.push('/admin/products');
            }
        });
    };

    return (
        <form method='POST' onSubmit={handleSubmit} className='space-y-8'>
            <div className='grid gap-5 md:grid-cols-2'>
                <TextField label='Name' value={values.name} onChange={(value) => setValue('name', value)} />
                <div className='grid gap-2'>
                    <label htmlFor='slug' className='text-sm font-medium'>Slug</label>
                    <Input id='slug' value={values.slug} onChange={(event) => setValue('slug', event.target.value)} />
                    <Button type='button' variant='outline' size='sm' className='w-fit' onClick={generateSlug}>Generate</Button>
                </div>
                <TextField label='Category' value={values.category} onChange={(value) => setValue('category', value)} />
                <TextField label='Brand' value={values.brand} onChange={(value) => setValue('brand', value)} />
                <TextField label='Price' value={values.price} onChange={(value) => setValue('price', value)} />
                <TextField label='Stock' type='number' value={String(values.stock)} onChange={(value) => setValue('stock', Number(value))} />
            </div>

            <div className='grid gap-2'>
                <span className='text-sm font-medium'>Images</span>
                <Card>
                    <CardContent className='space-y-3 pt-4'>
                        {values.images.length > 0 && <div className='flex flex-wrap gap-2'>
                            {values.images.map((image) => <Image key={image} src={image} alt='Product image' className='size-20 rounded-sm object-cover object-center' width={100} height={100} />)}
                        </div>}
                        <UploadButton
                            endpoint='imageUploader'
                            onClientUploadComplete={(files) => {
                                setValues((current) => ({
                                    ...current,
                                    images: [...current.images, ...files.map((file) => file.ufsUrl)],
                                }));
                            }}
                            onUploadError={(error) => {
                                add({
                                    description: `ERROR! ${error.message}`,
                                    type: 'error'
                                });
                            }}
                        />
                    </CardContent>
                </Card>
            </div>

            <div className='grid gap-2'>
                <span className='text-sm font-medium'>Featured Product</span>
                <Card>
                    <CardContent className='space-y-3 pt-4'>
                        <label htmlFor='is-featured' className='flex items-center gap-2 text-sm font-medium'>
                            <Checkbox id='is-featured' checked={values.isFeatured} onCheckedChange={(checked) => setValue('isFeatured', checked)} />
                            Is Featured?
                        </label>
                        {values.isFeatured && values.banner && <Image src={values.banner} alt='Banner image' className='max-h-80 w-full rounded-sm object-cover object-center' width={1920} height={680} />}
                        {values.isFeatured && !values.banner && <UploadButton
                            endpoint='imageUploader'
                            onClientUploadComplete={(files) => {
                                const banner = files[0]?.ufsUrl;
                                if (banner) setValue('banner', banner);
                            }}
                            onUploadError={(error) => {
                                add({
                                    description: `ERROR! ${error.message}`,
                                    type: 'error'
                                });
                            }}
                        />}
                    </CardContent>
                </Card>
            </div>

            <div className='grid gap-2'>
                <label htmlFor='description' className='text-sm font-medium'>Description</label>
                <Textarea id='description' className='min-h-32 resize-none' value={values.description} onChange={(event) => setValue('description', event.target.value)} />
            </div>

            <Button type='submit' size='lg' disabled={isPending} className='w-full'>
                {isPending ? 'Submitting...' : `${type} Product`}
            </Button>
        </form>
    );
};

const TextField = ({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; type?: string }) => (
    <label className='grid gap-2 text-sm font-medium'>
        {label}
        <Input type={type} value={value} onChange={(event) => onChange(event.target.value)} required />
    </label>
);

export default ProductForm;
