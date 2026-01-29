import React from 'react';
import { ProductCard } from './ProductCard';
import { useProductStore } from '../../products/stores/productStore';
import { useCartStore } from '../stores/cartStore';
import { Package } from 'lucide-react';

export const ProductGrid: React.FC = () => {
  const { getFilteredProducts } = useProductStore();
  const { addItem } = useCartStore();

  const products = getFilteredProducts();

  const handleAddToCart = (product: ReturnType<typeof getFilteredProducts>[number]) => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
    });
  };

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-500">
        <Package className="w-12 h-12 mb-4" />
        <p>No products found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={handleAddToCart}
        />
      ))}
    </div>
  );
};
