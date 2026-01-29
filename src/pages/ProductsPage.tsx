import React from 'react';
import { ProductList } from '../features/products/components/ProductList';

export const ProductsPage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <p className="text-gray-600">Manage your product catalog</p>
      </div>
      <ProductList />
    </div>
  );
};
