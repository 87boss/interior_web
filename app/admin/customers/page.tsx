'use client';

import { useState, useEffect } from 'react';
import { User, ShoppingBag, Shield, Star } from 'lucide-react';

type Customer = {
    id: string;
    name: string | null;
    email: string;
    role: string;
    isVip: boolean;
    createdAt: string;
    _count: {
        orders: number;
    };
};

export default function AdminCustomersPage() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const res = await fetch('/api/admin/users');
                if (!res.ok) throw new Error('Failed to fetch');
                const data = await res.json();
                setCustomers(data);
            } catch (error) {
                console.error(error);
                alert('載入客戶資料失敗');
            } finally {
                setLoading(false);
            }
        };
        fetchCustomers();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-500">載入中...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">客戶管理</h1>
                <div className="text-sm text-gray-500">
                    共 {customers.length} 位會員
                </div>
            </div>

            <div className="bg-white rounded-lg shadow border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 text-gray-700 font-bold">客戶資訊</th>
                                <th className="p-4 text-gray-700 font-bold">角色</th>
                                <th className="p-4 text-gray-700 font-bold">訂單數</th>
                                <th className="p-4 text-gray-700 font-bold">註冊日期</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {customers.map((customer) => (
                                <tr key={customer.id} className="hover:bg-[#004d35]/5 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
                                                <User size={20} />
                                            </div>
                                            <div>
                                                <div className="font-bold text-gray-800">{customer.name || '未設定名稱'}</div>
                                                <div className="text-sm text-gray-500">{customer.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-col gap-1 items-start">
                                            <span className={`px-2 py-0.5 rounded text-xs font-bold inline-flex items-center gap-1 ${customer.role === 'ADMIN'
                                                    ? 'bg-purple-100 text-purple-700'
                                                    : 'bg-blue-50 text-blue-600'
                                                }`}>
                                                {customer.role === 'ADMIN' && <Shield size={10} />}
                                                {customer.role}
                                            </span>
                                            {customer.isVip && (
                                                <span className="px-2 py-0.5 rounded text-xs font-bold bg-yellow-100 text-yellow-700 inline-flex items-center gap-1">
                                                    <Star size={10} fill="currentColor" />
                                                    VIP
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-1 text-gray-700 font-medium">
                                            <ShoppingBag size={14} className="text-gray-400" />
                                            {customer._count.orders}
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-500 text-sm">
                                        {new Date(customer.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {customers.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        尚無客戶資料
                    </div>
                )}
            </div>
        </div>
    );
}
