'use client';

import { useEffect, useState } from 'react';
import { DollarSign, ShoppingBag, Package, Users, Clock } from 'lucide-react';

interface DashboardStats {
  totalRevenue: number;
  activeOrdersCount: number;
  totalProductsCount: number;
  totalCustomersCount: number;
  recentOrders: any[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    activeOrdersCount: 0,
    totalProductsCount: 0,
    totalCustomersCount: 0,
    recentOrders: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/stats')
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch stats', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Revenue */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium uppercase">Total Revenue</h3>
            <p className="text-3xl font-bold text-[#171717] mt-2">
              ${stats.totalRevenue.toLocaleString()}
            </p>
          </div>
          <div className="bg-green-100 p-2 rounded-full">
            <DollarSign className="text-green-600 w-6 h-6" />
          </div>
        </div>
        
        {/* Active Orders */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium uppercase">Active Orders</h3>
            <p className="text-3xl font-bold text-[#171717] mt-2">
              {stats.activeOrdersCount}
            </p>
          </div>
          <div className="bg-blue-100 p-2 rounded-full">
            <ShoppingBag className="text-blue-600 w-6 h-6" />
          </div>
        </div>
        
        {/* Total Products */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium uppercase">Total Products</h3>
            <p className="text-3xl font-bold text-[#171717] mt-2">
              {stats.totalProductsCount}
            </p>
          </div>
          <div className="bg-purple-100 p-2 rounded-full">
            <Package className="text-purple-600 w-6 h-6" />
          </div>
        </div>
        
        {/* Customers */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-start justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium uppercase">Customers</h3>
            <p className="text-3xl font-bold text-[#171717] mt-2">
              {stats.totalCustomersCount}
            </p>
          </div>
          <div className="bg-orange-100 p-2 rounded-full">
            <Users className="text-orange-600 w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-8 bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Clock size={20} className="text-gray-400" />
          Recent Orders
        </h3>
        
        {stats.recentOrders.length === 0 ? (
          <p className="text-gray-500">No recent activity.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Order ID</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Customer</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-mono text-gray-600">
                      {order.id.slice(0, 8)}...
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800">
                      {order.user?.name || order.user?.email || 'Guest'}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-800">
                      ${order.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                        order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                        order.status === 'PAID' ? 'bg-indigo-100 text-indigo-700' :
                        order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
