'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package, ChevronRight } from 'lucide-react';

import { useSearchParams } from 'next/navigation';

import { Suspense } from 'react';

function OrderContent() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const searchParams = useSearchParams();
    const status = searchParams?.get('status');
    const title = status === 'SHIPPED' ? '待取貨' : status === 'PENDING' ? '待付款' : '我的訂單';

    useEffect(() => {
        fetchOrders();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status]);

    const fetchOrders = async () => {
        try {
            const url = status ? `/api/orders/user?status=${status}` : '/api/orders/user';
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setOrders(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmReceipt = async (orderId: string) => {
        if (!confirm('確認已收到商品並完成訂單？')) return;

        try {
            const res = await fetch(`/api/orders/${orderId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'COMPLETED' }),
            });

            if (res.ok) {
                // Refresh or remove from list
                // If on SHIPPED tab, remove. If on All, just update status.
                alert('訂單已完成！');
                fetchOrders();
            } else {
                const err = await res.json().catch(() => ({}));
                alert(`更新失敗 (${res.status}): ${err.error || '未知錯誤'}`);
            }
        } catch (error) {
            console.error(error);
            alert(`發生錯誤: ${error}`);
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-500">載入訂單記錄中...</div>;

    return (
        <div className="container mx-auto py-8 px-4 max-w-4xl">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">{title}</h1>

            {orders.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded border border-gray-200 border-dashed">
                    <Package className="mx-auto text-gray-300 w-16 h-16 mb-2" />
                    <p className="text-gray-500 mb-4">目前沒有訂單紀錄</p>
                    <Link href="/" className="text-[#004d35] font-bold hover:underline">去逛逛 &rarr;</Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <Link
                            key={order.id}
                            href={`/orders/${order.id}`}
                            className="block bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-[#004d35] transition-colors shadow-sm"
                        >
                            <div className="p-4 sm:p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <div className="text-xs text-gray-500 mb-1">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </div>
                                        <div className="font-bold text-gray-900">
                                            訂單編號: #{order.id.slice(-8).toUpperCase()}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                            order.status === 'PAID' ? 'bg-green-100 text-green-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                            {order.status === 'PENDING' ? '待付款' :
                                                order.status === 'SHIPPED' ? '待取貨' :
                                                    order.status === 'COMPLETED' ? '已完成' :
                                                        order.status}
                                        </span>
                                        <div className="text-[#004d35] font-bold mt-1">
                                            NT$ {order.totalAmount}
                                        </div>
                                        {order.status === 'PENDING' && (
                                            <div className="mt-2">
                                                <span className="inline-block bg-[#004d35] text-white text-xs px-3 py-1.5 rounded-sm hover:bg-[#003826]">
                                                    前往付款
                                                </span>
                                            </div>
                                        )}
                                        {/* Confirm Receipt for Shipped Orders */}
                                        {order.status === 'SHIPPED' && (
                                            <div className="mt-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handleConfirmReceipt(order.id);
                                                    }}
                                                    className="inline-block bg-[#004d35] text-white text-xs px-3 py-1.5 rounded-sm hover:bg-[#003826]"
                                                >
                                                    確認取貨
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2 overflow-x-auto pb-2">
                                {order.items.slice(0, 5).map((item: any, idx: number) => (
                                    <div key={idx} className="relative w-16 h-16 flex-shrink-0 bg-gray-100 rounded border border-gray-100">
                                        {item.product?.imageUrl ? (
                                            <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover rounded-sm" />
                                        ) : null}

                                        {/* Show +N if more items */}
                                        {idx === 4 && order.items.length > 5 && (
                                            <div className="absolute inset-0 bg-black/60 text-white flex items-center justify-center text-xs font-bold rounded-sm">
                                                +{order.items.length - 5}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function OrderHistoryPage() {
    return (
        <Suspense fallback={<div className="p-10 text-center text-gray-500">載入中...</div>}>
            <OrderContent />
        </Suspense>
    );
}
