import React, { useEffect } from 'react';
import {
  createBrowserRouter,
  Navigate,
  Outlet,
} from 'react-router-dom';
import { useAuthStore } from '../features/auth/stores/authStore';
import { useProductStore } from '../features/products/stores/productStore';
import { useOrderStore } from '../features/orders/stores/orderStore';
import { MainLayout } from '../shared/components/layout/MainLayout';
import { LoginPage } from '../pages/LoginPage';
import { SignupPage } from '../pages/SignupPage';
import { POSPage } from '../pages/POSPage';
import { ProductsPage } from '../pages/ProductsPage';
import { OrdersPage } from '../pages/OrdersPage';
import { DashboardPage } from '../pages/DashboardPage';

// Component to initialize data on app load
const DataProvider: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { fetchProducts, fetchCategories } = useProductStore();
  const { fetchOrders, fetchSalesReport } = useOrderStore();

  useEffect(() => {
    if (isAuthenticated) {
      // Fetch initial data
      fetchProducts();
      fetchCategories();
      fetchOrders();
      fetchSalesReport();
    }
  }, [isAuthenticated, fetchProducts, fetchCategories, fetchOrders, fetchSalesReport]);

  return <Outlet />;
};

const ProtectedRoute: React.FC = () => {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MainLayout>
      <DataProvider />
    </MainLayout>
  );
};

const PublicRoute: React.FC = () => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/signup',
        element: <SignupPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <POSPage />,
      },
      {
        path: '/products',
        element: <ProductsPage />,
      },
      {
        path: '/orders',
        element: <OrdersPage />,
      },
      {
        path: '/dashboard',
        element: <DashboardPage />,
      },
    ],
  },
]);
