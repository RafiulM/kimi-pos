import React from 'react';
import { SalesOverview } from '../features/dashboard/components/SalesOverview';

export const DashboardPage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Overview of your business performance</p>
      </div>
      <SalesOverview />
    </div>
  );
};
