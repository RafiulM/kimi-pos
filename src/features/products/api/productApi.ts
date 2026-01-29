import { fetchJson } from '../../../shared/api/client';

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  stockQuantity: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  sku: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  stockQuantity?: number;
  active?: boolean;
}

export interface UpdateProductInput {
  sku?: string;
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  stockQuantity?: number;
  active?: boolean;
}

export interface ProductFilters {
  search?: string;
  category?: string;
}

export const productApi = {
  getAll: async (filters?: ProductFilters): Promise<Product[]> => {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.category) params.append('category', filters.category);

    const query = params.toString();
    return fetchJson<Product[]>(`/products${query ? `?${query}` : ''}`);
  },

  getById: async (id: string): Promise<Product> => {
    return fetchJson<Product>(`/products/${id}`);
  },

  create: async (product: CreateProductInput): Promise<Product> => {
    return fetchJson<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  update: async (id: string, product: UpdateProductInput): Promise<Product> => {
    return fetchJson<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
  },

  delete: async (id: string): Promise<void> => {
    await fetchJson(`/products/${id}`, { method: 'DELETE' });
  },

  getCategories: async (): Promise<string[]> => {
    return fetchJson<string[]>('/products/categories');
  },
};
