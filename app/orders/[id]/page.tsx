'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { CheckCircle, Package, Truck, Clock, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [id, setId] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState<'NEWEBPAY_CREDIT' | 'NEWEBPAY_APPLE' | 'NEWEBPAY_LINE'>('NEWEBPAY_CREDIT');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const searchParams = useSearchParams();
    const isNew = searchParams?.get('new') === 'true';
    const router = useRouter();
    const { data: session } = useSession();

    useEffect(() => {
        params.then(unwrappedParams => {
            setId(unwrappedParams.id);
            fetchOrder(unwrappedParams.id);
        });
    }, [params]);

    const fetchOrder = async (orderId: string) => {
        try {
            const res = await fetch(`/api/orders/${orderId}`);
            if (res.ok) {
                const data = await res.json();
                setOrder(data);
            } else {
                console.error('Failed to fetch order');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        try {
            const payRes = await fetch('/api/newebpay/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    orderId: order.id,
                    userId: session?.user?.id,
                    totalAmount: order.totalAmount,
                    itemName: `Shoppy Order #${order.id}`,
                    paymentMethod: paymentMethod,
                }),
            });
            const html = await payRes.text();
            document.write(html);
        } catch (e) {
            console.error('NewebPay Error', e);
            alert('前往藍新支付發生錯誤，請稍後再試');
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-500">載入訂單資料中...</div>;
    if (!order) return <div className="p-10 text-center text-red-500">找不到訂單</div>;

    return (
        <div className="container mx-auto py-8 px-4 max-w-3xl">
            {isNew && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6 flex flex-col items-center text-center animate-in fade-in slide-in-from-top-4 duration-500">
                    <CheckCircle className="text-green-600 w-16 h-16 mb-4" />
                    <h1 className="text-2xl font-bold text-green-800 mb-2">訂單成立！</h1>
                    <p className="text-green-700 mb-4">感謝您的購買，我們將盡快為您處理。</p>
                    <div className="text-sm text-green-800 bg-green-100 px-4 py-2 rounded">
                        <span className="font-bold">請到門市付款取貨</span>
                        <div className="mt-1">地址：542南投縣草屯鎮碧山路150號 (草屯墊腳石書局)</div>
                    </div>
                </div>
            )}

            <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <div>
                        <div className="text-sm text-gray-500 mb-1">訂單編號</div>
                        <div className="font-mono font-bold text-gray-800 text-lg">#{order.id.slice(-8).toUpperCase()}</div>
                    </div>
                    <div className="text-right">
                        <div className="text-sm text-gray-500 mb-1">訂單狀態</div>
                        <span className="px-3 py-1 rounded-full text-sm font-bold bg-yellow-100 text-yellow-800">
                            {order.status === 'PENDING' ? '待付款' : order.status}
                        </span>
                    </div>
                </div>

                <div className="p-6">
                    <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <Package className="text-gray-400" />
                        商品明細
                    </h2>
                    <div className="space-y-4 mb-6">
                        {order.items.map((item: any) => (
                            <div key={item.id} className="flex gap-4 border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                                <div className="relative w-16 h-16 bg-gray-100 rounded border border-gray-200 flex-shrink-0">
                                    {item.product.imageUrl ? (
                                        <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" />
                                    ) : (
                                        <div className="flex items-center justify-center h-full text-xs text-gray-400">No Img</div>
                                    )}
                                </div>
                                <div className="flex-1">
                                    <div className="font-medium text-gray-900">{item.product.name}</div>
                                    {item.variation && (
                                        <div className="text-sm text-gray-500">規格: {item.variation}</div>
                                    )}
                                    <div className="flex justify-between mt-1">
                                        <div className="text-sm text-gray-600">x {item.quantity}</div>
                                        <div className="font-bold text-gray-800">NT$ {item.price * item.quantity}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                        <div className="flex justify-between items-center text-lg font-bold">
                            <span>總金額</span>
                            <span className="text-[#004d35]">NT$ {order.totalAmount}</span>
                        </div>
                    </div>
                </div>

                {order.status === 'PENDING' && (
                    <div className="bg-gray-50 p-6 border-t border-gray-100">
                        <h3 className="font-bold text-gray-900 mb-4">選擇付款方式</h3>
                        <div className="space-y-3 mb-6">
                            <label className={`flex items-center p-4 border rounded cursor-pointer transition-colors ${paymentMethod === 'NEWEBPAY_CREDIT' ? 'border-[#004d35] bg-green-50' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="NEWEBPAY_CREDIT"
                                    checked={paymentMethod === 'NEWEBPAY_CREDIT'}
                                    onChange={() => setPaymentMethod('NEWEBPAY_CREDIT')}
                                    className="mr-3 w-5 h-5 accent-[#004d35]"
                                />
                                <CreditCard className="mr-3 text-gray-600" />
                                <div>
                                    <div className="font-bold text-gray-800">信用卡 (藍新金流)</div>
                                    <div className="text-xs text-gray-500">支援 Visa, MasterCard, JCB</div>
                                </div>
                            </label>

                            <label className={`flex items-center p-4 border rounded cursor-pointer transition-colors ${paymentMethod === 'NEWEBPAY_APPLE' ? 'border-[#004d35] bg-green-50' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="NEWEBPAY_APPLE"
                                    checked={paymentMethod === 'NEWEBPAY_APPLE'}
                                    onChange={() => setPaymentMethod('NEWEBPAY_APPLE')}
                                    className="mr-3 w-5 h-5 accent-[#004d35]"
                                />
                                <div className="mr-3 text-gray-600 font-bold text-xl w-6 text-center"></div>
                                <div>
                                    <div className="font-bold text-gray-800">Apple Pay (藍新金流)</div>
                                    <div className="text-xs text-gray-500">使用 Apple Pay 快速付款</div>
                                </div>
                            </label>

                            <label className={`flex items-center p-4 border rounded cursor-pointer transition-colors ${paymentMethod === 'NEWEBPAY_LINE' ? 'border-[#004d35] bg-green-50' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="NEWEBPAY_LINE"
                                    checked={paymentMethod === 'NEWEBPAY_LINE'}
                                    onChange={() => setPaymentMethod('NEWEBPAY_LINE')}
                                    className="mr-3 w-5 h-5 accent-[#004d35]"
                                />
                                <div className="mr-3 text-[#00C300] font-bold text-lg w-6 text-center">L</div>
                                <div>
                                    <div className="font-bold text-gray-800">Line Pay (藍新金流)</div>
                                    <div className="text-xs text-gray-500">使用 Line Pay 掃碼付款</div>
                                </div>
                            </label>
                        </div>

                        <button
                            onClick={handlePayment}
                            disabled={isSubmitting}
                            className={`w-full py-3 rounded font-bold text-white ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#004d35] hover:bg-[#003826]'}`}
                        >
                            {isSubmitting ? '處理中...' : '立即付款'}
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-8 text-center">
                <Link href="/" className="text-[#004d35] hover:underline font-medium">
                    繼續購物 &rarr;
                </Link>
                <div className="mt-2">
                    <Link href="/orders" className="text-gray-500 hover:text-gray-700 text-sm">
                        查看我的歷史訂單
                    </Link>
                </div>
            </div>
        </div>
    );
}
