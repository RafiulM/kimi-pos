import { create } from 'zustand';
import { productApi, type Product } from '../api/productApi';

export interface ProductFrontend {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  categoryId: string;
  imageUrl?: string;
  stockQuantity: number;
  isActive: boolean;
}

export interface Category {
  id: string;
  name: string;
}

interface ProductState {
  products: ProductFrontend[];
  categories: Category[];
  selectedCategory: string | null;
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  setSelectedCategory: (categoryId: string | null) => void;
  setSearchQuery: (query: string) => void;
  getFilteredProducts: () => ProductFrontend[];
  fetchProducts: () => Promise<void>;
  fetchCategories: () => Promise<void>;
  addProduct: (product: Omit<ProductFrontend, 'id'>) => Promise<void>;
  updateProduct: (id: string, product: Partial<ProductFrontend>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  clearError: () => void;
}

// Helper to convert backend Product to frontend ProductFrontend
const toFrontendProduct = (p: Product): ProductFrontend => ({
  id: p.id,
  sku: p.sku,
  name: p.name,
  description: p.description,
  price: p.price,
  categoryId: p.category,
  stockQuantity: p.stockQuantity,
  isActive: p.active,
});

// Helper to convert frontend ProductFrontend to backend CreateProductInput
const toBackendProduct = (p: Partial<ProductFrontend>) => ({
  ...(p.sku !== undefined && { sku: p.sku }),
  ...(p.name !== undefined && { name: p.name }),
  ...(p.description !== undefined && { description: p.description || undefined }),
  ...(p.price !== undefined && { price: p.price }),
  ...(p.categoryId !== undefined && { category: p.categoryId }),
  ...(p.stockQuantity !== undefined && { stockQuantity: p.stockQuantity }),
  ...(p.isActive !== undefined && { active: p.isActive }),
});

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  categories: [],
  selectedCategory: null,
  searchQuery: '',
  isLoading: false,
  error: null,

  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  getFilteredProducts: () => {
    const { products, selectedCategory, searchQuery } = get();
    return products.filter((product) => {
      const matchesCategory = selectedCategory
        ? product.categoryId === selectedCategory
        : true;
      const matchesSearch = searchQuery
        ? product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          product.sku.toLowerCase().includes(searchQuery.toLowerCase())
        : true;
      return matchesCategory && matchesSearch && product.isActive;
    });
  },

  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    try {
      const { searchQuery, selectedCategory } = get();
      const products = await productApi.getAll({
        search: searchQuery || undefined,
        category: selectedCategory || undefined,
      });
      set({
        products: products.map(toFrontendProduct),
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.data?.error || 'Failed to fetch products',
        isLoading: false,
      });
    }
  },

  fetchCategories: async () => {
    try {
      const categoryNames = await productApi.getCategories();
      // Convert category names to Category objects
      const categories = categoryNames.map((name) => ({
        id: name,
        name,
      }));
      set({ categories });
    } catch (error: any) {
      console.error('Failed to fetch categories:', error);
    }
  },

  addProduct: async (product) => {
    set({ isLoading: true, error: null });
    try {
      const newProduct = await productApi.create({
        sku: product.sku,
        name: product.name,
        description: product.description || undefined,
        price: product.price,
        category: product.categoryId,
        stockQuantity: product.stockQuantity,
        active: product.isActive,
      });
      set((state) => ({
        products: [...state.products, toFrontendProduct(newProduct)],
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.data?.error || 'Failed to add product',
        isLoading: false,
      });
      throw error;
    }
  },

  updateProduct: async (id, product) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await productApi.update(id, toBackendProduct(product));
      set((state) => ({
        products: state.products.map((p) =>
          p.id === id ? toFrontendProduct(updated) : p
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.data?.error || 'Failed to update product',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteProduct: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await productApi.delete(id);
      set((state) => ({
        products: state.products.filter((p) => p.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.data?.error || 'Failed to delete product',
        isLoading: false,
      });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
