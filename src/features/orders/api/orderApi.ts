import { fetchJson } from '../../../shared/api/client';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'digital';
  status: string;
  cashierId: string;
  createdAt: string;
  items?: OrderItem[];
}

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderInput {
  items: CreateOrderItemInput[];
  paymentMethod: 'cash' | 'card' | 'digital';
  tax: number;
}

export interface SalesReport {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalItems: number;
}

export interface OrderFilters {
  startDate?: Date;
  endDate?: Date;
}

export const orderApi = {
  getAll: async (filters?: OrderFilters): Promise<Order[]> => {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate.toISOString());
    if (filters?.endDate) params.append('endDate', filters.endDate.toISOString());

    const query = params.toString();
    return fetchJson<Order[]>(`/orders${query ? `?${query}` : ''}`);
  },

  getById: async (id: string): Promise<Order> => {
    return fetchJson<Order>(`/orders/${id}`);
  },

  create: async (order: CreateOrderInput): Promise<Order> => {
    return fetchJson<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
  },

  getSalesReport: async (filters?: OrderFilters): Promise<SalesReport> => {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate.toISOString());
    if (filters?.endDate) params.append('endDate', filters.endDate.toISOString());

    const query = params.toString();
    return fetchJson<SalesReport>(`/orders/sales/report${query ? `?${query}` : ''}`);
  },
};
