'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, Banknote, CreditCard, Smartphone } from 'lucide-react';

interface TransactionItem {
    id: string;
    quantity: number;
    price: number;
    product: {
        name: string;
    };
}

interface Transaction {
    id: string;
    totalAmount: number;
    paymentMethod: string;
    createdAt: string;
    items: TransactionItem[];
}

interface Summary {
    totalTransactions: number;
    totalAmount: number;
    byPaymentMethod: Record<string, number>;
}

export default function POSHistoryPage() {
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [summary, setSummary] = useState<Summary | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

    useEffect(() => {
        const fetchTransactions = async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`/api/pos/transactions?date=${date}`);
                const data = await res.json();
                setTransactions(data.transactions || []);
                setSummary(data.summary || null);
            } catch (error) {
                console.error('Fetch error:', error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchTransactions();
    }, [date]);

    const getPaymentIcon = (method: string) => {
        switch (method) {
            case 'CASH':
                return <Banknote size={16} className="text-green-600" />;
            case 'CARD':
                return <CreditCard size={16} className="text-blue-600" />;
            case 'LINEPAY':
                return <Smartphone size={16} className="text-green-500" />;
            default:
                return null;
        }
    };

    const getPaymentLabel = (method: string) => {
        switch (method) {
            case 'CASH':
                return '現金';
            case 'CARD':
                return '信用卡';
            case 'LINEPAY':
                return 'Line Pay';
            default:
                return method;
        }
    };

    return (
        <div className="h-full flex flex-col p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                    <Link
                        href="/pos"
                        className="flex items-center gap-1 text-gray-600 hover:text-[#004d35]"
                    >
                        <ArrowLeft size={20} />
                        <span>返回</span>
                    </Link>
                    <h1 className="text-xl font-bold">交易紀錄</h1>
                </div>
                <div className="flex items-center gap-2">
                    <Calendar size={20} className="text-gray-500" />
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="border rounded-lg px-3 py-2"
                    />
                </div>
            </div>

            {/* Summary Cards */}
            {summary && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="text-gray-500 text-sm">交易筆數</div>
                        <div className="text-2xl font-bold">{summary.totalTransactions}</div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="text-gray-500 text-sm">總營業額</div>
                        <div className="text-2xl font-bold text-[#ee4d2d]">
                            ${summary.totalAmount.toLocaleString()}
                        </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="text-gray-500 text-sm">現金收入</div>
                        <div className="text-2xl font-bold text-green-600">
                            ${(summary.byPaymentMethod.CASH || 0).toLocaleString()}
                        </div>
                    </div>
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="text-gray-500 text-sm">電子支付</div>
                        <div className="text-2xl font-bold text-blue-600">
                            ${((summary.byPaymentMethod.CARD || 0) + (summary.byPaymentMethod.LINEPAY || 0)).toLocaleString()}
                        </div>
                    </div>
                </div>
            )}

            {/* Transactions List */}
            <div className="flex-1 bg-white rounded-lg shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="text-center text-gray-500 py-8">載入中...</div>
                ) : transactions.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">今日無交易紀錄</div>
                ) : (
                    <div className="divide-y overflow-y-auto h-full">
                        {transactions.map((transaction) => (
                            <button
                                key={transaction.id}
                                onClick={() => setSelectedTransaction(transaction)}
                                className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {getPaymentIcon(transaction.paymentMethod)}
                                        <div>
                                            <div className="font-medium">
                                                ${transaction.totalAmount.toLocaleString()}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {new Date(transaction.createdAt).toLocaleTimeString('zh-TW')}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        {transaction.items.length} 件商品
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Transaction Detail Modal */}
            {selectedTransaction && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold">交易明細</h3>
                            <button
                                onClick={() => setSelectedTransaction(null)}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="text-sm text-gray-500 mb-4">
                            {new Date(selectedTransaction.createdAt).toLocaleString('zh-TW')}
                        </div>
                        <div className="divide-y mb-4">
                            {selectedTransaction.items.map((item) => (
                                <div key={item.id} className="py-2 flex justify-between">
                                    <div>
                                        <div>{item.product.name}</div>
                                        <div className="text-sm text-gray-500">x{item.quantity}</div>
                                    </div>
                                    <div className="font-medium">
                                        ${(item.price * item.quantity).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="border-t pt-4">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    {getPaymentIcon(selectedTransaction.paymentMethod)}
                                    <span>{getPaymentLabel(selectedTransaction.paymentMethod)}</span>
                                </div>
                                <div className="text-xl font-bold text-[#ee4d2d]">
                                    ${selectedTransaction.totalAmount.toLocaleString()}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
