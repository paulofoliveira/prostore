'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { SearchIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

const SearchForm = ({ categories }: {
    categories: { category: string; _count: number }[];
}) => {
    const searchParams = useSearchParams();
    const query = searchParams.get('q') ?? '';
    const category = searchParams.get('category') ?? 'all';

    return (
        <form key={`${query}-${category}`} action='/search' method='GET'>
            <div className='flex w-full max-w-sm items-center space-x-2'>
                <Select name='category' defaultValue={category}>
                    <SelectTrigger className='w-[180px]'>
                        <SelectValue placeholder='All' />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value='all'>All</SelectItem>
                        {categories.map((item) => (
                            <SelectItem key={item.category} value={item.category}>
                                {item.category}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Input
                    name='q'
                    type='text'
                    defaultValue={query}
                    placeholder='Search...'
                    className='md:w-[100px] lg:w-[300px]'
                />
                <Button type='submit' aria-label='Search'>
                    <SearchIcon />
                </Button>
            </div>
        </form>
    );
};

export default SearchForm;
