import React from 'react';
import { ProductGrid } from '../features/pos/components/ProductGrid';
import { CartPanel } from '../features/pos/components/CartPanel';
import { CategoryFilter } from '../features/pos/components/CategoryFilter';
import { SearchBar } from '../features/pos/components/SearchBar';

export const POSPage: React.FC = () => {
  return (
    <div className="flex h-full">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-4 border-b border-gray-200 bg-white">
          <div className="max-w-md">
            <SearchBar />
          </div>
        </div>
        <CategoryFilter />
        <div className="flex-1 overflow-y-auto">
          <ProductGrid />
        </div>
      </div>
      <CartPanel />
    </div>
  );
};
