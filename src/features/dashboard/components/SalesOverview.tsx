import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { TrendingUp, DollarSign, ShoppingBag, Users } from 'lucide-react';
import { useOrderStore } from '../../orders/stores/orderStore';
import { formatCurrency } from '../../../shared/utils/formatters';
import { Card, CardHeader } from '../../../shared/components/ui/Card';

// Generate mock data for the chart
const generateDailyData = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return days.map((day) => ({
    name: day,
    sales: Math.floor(Math.random() * 500) + 200,
    orders: Math.floor(Math.random() * 30) + 10,
  }));
};

const chartData = generateDailyData();

export const SalesOverview: React.FC = () => {
  const { getDailySales, getWeeklySales, getMonthlySales, orders } = useOrderStore();

  const dailySales = getDailySales();
  const weeklySales = getWeeklySales();
  const monthlySales = getMonthlySales();
  const totalOrders = orders.length;

  const stats = [
    {
      title: 'Today\'s Sales',
      value: formatCurrency(dailySales),
      icon: DollarSign,
      change: '+12%',
      positive: true,
    },
    {
      title: 'Weekly Sales',
      value: formatCurrency(weeklySales),
      icon: TrendingUp,
      change: '+8%',
      positive: true,
    },
    {
      title: 'Monthly Sales',
      value: formatCurrency(monthlySales),
      icon: ShoppingBag,
      change: '+15%',
      positive: true,
    },
    {
      title: 'Total Orders',
      value: totalOrders.toString(),
      icon: Users,
      change: '+5%',
      positive: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} padding="lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {stat.value}
                </p>
                <span
                  className={`text-sm mt-1 inline-block ${
                    stat.positive ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {stat.change} from last period
                </span>
              </div>
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-primary-600" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padding="lg">
          <CardHeader title="Daily Sales" subtitle="Sales performance this week" />
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                  formatter={(value) => typeof value === 'number' ? formatCurrency(value) : value}
                />
                <Bar
                  dataKey="sales"
                  fill="#f97316"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="lg">
          <CardHeader title="Order Trends" subtitle="Number of orders this week" />
          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="#f97316"
                  strokeWidth={2}
                  dot={{ fill: '#f97316', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card padding="lg">
        <CardHeader title="Recent Orders" />
        <div className="mt-4 space-y-3">
          {orders.slice(0, 5).map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900">{order.orderNumber}</p>
                <p className="text-sm text-gray-600">
                  {order.items.length} items • {order.paymentMethod === 'cash' ? 'Cash' : 'Card'}
                </p>
              </div>
              <span className="font-semibold text-gray-900">
                {formatCurrency(order.total)}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
