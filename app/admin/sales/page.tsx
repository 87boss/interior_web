'use client';
import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, Calendar, ArrowUpRight } from 'lucide-react';

export default function SalesDashboard() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/orders').then(res => res.json()).then(data => {
            setOrders(data);
            setLoading(false);
        });
    }, []);

    // Calculate Stats
    const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = orders
        .filter(o => o.createdAt.startsWith(today))
        .reduce((acc, o) => acc + o.totalAmount, 0);
    const avgOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

    // Simple Product Sales Aggregation
    const productSales: Record<string, number> = {};
    orders.forEach(order => {
        order.items.forEach((item: any) => {
            productSales[item.product.name] = (productSales[item.product.name] || 0) + item.quantity;
        });
    });
    const topProducts = Object.entries(productSales)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5);

    return (
        <div className="min-h-screen bg-[#f6f6f6] p-6 text-[#333]">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                <DollarSign className="text-red-500" /> 銷貨管理系統
            </h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm mb-1 flex items-center gap-1"><Calendar size={14} /> 今日營收</div>
                    <div className="text-2xl font-bold text-gray-900">NT$ {todayRevenue.toLocaleString()}</div>
                    <div className="text-xs text-green-600 mt-2 flex items-center">
                        <TrendingUp size={12} className="mr-1" /> 實時更新
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm mb-1">本月總營收 (預估)</div>
                    <div className="text-2xl font-bold text-gray-900">NT$ {totalRevenue.toLocaleString()}</div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm mb-1">平均客單價</div>
                    <div className="text-2xl font-bold text-gray-900">NT$ {avgOrderValue.toLocaleString()}</div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Products */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                    <h2 className="text-lg font-bold mb-4 text-gray-800">熱銷商品排行</h2>
                    <div className="space-y-4">
                        {topProducts.map(([name, qty], idx) => (
                            <div key={name} className="flex justify-between items-center border-b border-gray-50 pb-3 last:border-0">
                                <div className="flex items-center gap-3">
                                    <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                                            idx === 1 ? 'bg-gray-100 text-gray-700' :
                                                idx === 2 ? 'bg-orange-100 text-orange-700' : 'text-gray-400'
                                        }`}>
                                        {idx + 1}
                                    </span>
                                    <span className="text-gray-800 font-medium">{name}</span>
                                </div>
                                <span className="text-gray-500 text-sm">{qty} 件</span>
                            </div>
                        ))}
                        {topProducts.length === 0 && <div className="text-gray-400 text-center py-4">尚無銷售數據</div>}
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-gray-800">近期交易</h2>
                        <a href="/admin/orders" className="text-[#004d35] text-sm hover:underline flex items-center">
                            查看全部 <ArrowUpRight size={14} className="ml-1" />
                        </a>
                    </div>
                    <div className="space-y-4">
                        {orders.slice(0, 5).map(order => (
                            <div key={order.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                                <div>
                                    <div className="font-bold text-gray-800">#{order.id.slice(-6)}</div>
                                    <div className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</div>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-[#004d35]">NT$ {order.totalAmount}</div>
                                    <span className={`text-[10px] px-2 py-0.5 rounded ${order.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                        }`}>{order.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
