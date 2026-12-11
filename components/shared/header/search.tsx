import { getAllCategories } from '@/lib/actions/product.actions';
import { Suspense } from 'react';
import SearchForm from './search-form';

const Search = async () => {

    const categories = await getAllCategories();

    return (
        <Suspense fallback={<div className='h-8 w-96' />}>
            <SearchForm categories={categories} />
        </Suspense>
    );
};

export default Search;
