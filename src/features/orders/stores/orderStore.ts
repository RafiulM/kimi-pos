import { create } from 'zustand';
import type { CartItem } from '../../pos/stores/cartStore';
import { orderApi, type Order, type SalesReport } from '../api/orderApi';

export interface OrderFrontend {
  id: string;
  orderNumber: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'digital';
  createdAt: Date;
}

interface OrderState {
  orders: OrderFrontend[];
  salesReport: SalesReport | null;
  isLoading: boolean;
  error: string | null;
  addOrder: (order: Omit<OrderFrontend, 'id' | 'orderNumber' | 'createdAt'>) => Promise<OrderFrontend>;
  fetchOrders: () => Promise<void>;
  fetchSalesReport: () => Promise<void>;
  getOrderById: (id: string) => OrderFrontend | undefined;
  getDailySales: () => number;
  getWeeklySales: () => number;
  getMonthlySales: () => number;
  clearError: () => void;
}

// Helper to convert backend Order to frontend OrderFrontend
const toFrontendOrder = (order: Order): OrderFrontend => ({
  id: order.id,
  orderNumber: order.orderNumber,
  subtotal: order.subtotal,
  tax: order.tax,
  total: order.total,
  paymentMethod: order.paymentMethod as 'cash' | 'card' | 'digital',
  createdAt: new Date(order.createdAt),
  items: (order.items || []).map(item => ({
    id: item.id,
    productId: item.productId,
    name: item.productName,
    price: item.unitPrice,
    quantity: item.quantity,
  })),
});

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  salesReport: null,
  isLoading: false,
  error: null,

  addOrder: async (orderData) => {
    set({ isLoading: true, error: null });
    try {
      const order = await orderApi.create({
        items: orderData.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        paymentMethod: orderData.paymentMethod,
        tax: orderData.tax,
      });

      const newOrder = toFrontendOrder(order);
      set((state) => ({
        orders: [newOrder, ...state.orders],
        isLoading: false,
      }));

      return newOrder;
    } catch (error: any) {
      set({
        error: error.data?.error || 'Failed to create order',
        isLoading: false,
      });
      throw error;
    }
  },

  fetchOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const orders = await orderApi.getAll();
      set({
        orders: orders.map(toFrontendOrder),
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.data?.error || 'Failed to fetch orders',
        isLoading: false,
      });
    }
  },

  fetchSalesReport: async () => {
    try {
      const report = await orderApi.getSalesReport();
      set({ salesReport: report });
    } catch (error: any) {
      console.error('Failed to fetch sales report:', error);
    }
  },

  getOrderById: (id) => {
    return get().orders.find((order) => order.id === id);
  },

  getDailySales: () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return get()
      .orders.filter((order) => new Date(order.createdAt) >= today)
      .reduce((sum, order) => sum + order.total, 0);
  },

  getWeeklySales: () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    return get()
      .orders.filter((order) => new Date(order.createdAt) >= weekAgo)
      .reduce((sum, order) => sum + order.total, 0);
  },

  getMonthlySales: () => {
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);

    return get()
      .orders.filter((order) => new Date(order.createdAt) >= monthAgo)
      .reduce((sum, order) => sum + order.total, 0);
  },

  clearError: () => set({ error: null }),
}));
