import React from 'react';
import { OrderList } from '../features/orders/components/OrderList';

export const OrdersPage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-600">View and manage orders</p>
      </div>
      <OrderList />
    </div>
  );
};
