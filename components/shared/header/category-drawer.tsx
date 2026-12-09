import { Button } from '@/components/ui/button';
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from '@/components/ui/drawer';
import { getAllCategories } from '@/lib/actions/product.actions';
import { MenuIcon } from 'lucide-react';
import Link from 'next/link';

const CategoryDrawer = async () => {
    const categories = await getAllCategories();

    return (
        <Drawer swipeDirection='left'>
            <DrawerTrigger render={<Button variant='outline' aria-label='Open categories' />}>
                <MenuIcon />
            </DrawerTrigger>
            <DrawerContent className='h-full max-w-sm'>
                <DrawerHeader>
                    <DrawerTitle>Select a category</DrawerTitle>
                    <div className='mt-4 space-y-1'>
                        {categories.map(({ category, _count }) => (
                            <DrawerClose key={category} render={<Link href={`/search?category=${encodeURIComponent(category)}`} />}>
                                <Button variant='ghost' className='w-full justify-start'>
                                    {category} ({_count})
                                </Button>
                            </DrawerClose>
                        ))}
                    </div>
                </DrawerHeader>
            </DrawerContent>
        </Drawer>
    );
};

export default CategoryDrawer;
