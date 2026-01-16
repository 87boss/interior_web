'use client';

import { useState, useEffect } from 'react';
import { FileText, Plus, Filter, Search } from 'lucide-react';

interface Quote {
  id: string;
  quoteNumber: string;
  clientName: string;
  clientPhone: string;
  totalAmount: number;
  status: string;
  validUntil: string | null;
  createdAt: string;
}

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/quotes')
      .then(res => res.json())
      .then(data => {
        setQuotes(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT': return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">草稿</span>;
      case 'SENT': return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">已發送</span>;
      case 'ACCEPTED': return <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">已接受</span>;
      case 'REJECTED': return <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs">已拒絕</span>;
      default: return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">{status}</span>;
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">報價單管理 (Quotations)</h1>
        <button className="bg-[#004d35] text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-[#003826]">
          <Plus size={16} /> 建立報價單
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">載入中...</div>
        ) : quotes.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p>目前沒有任何報價單</p>
            <p className="text-xs mt-2 text-gray-400">點擊右上角按鈕建立第一份報價單</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">編號</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">客戶</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">總金額</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">狀態</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">建立日期</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {quotes.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-mono text-sm text-gray-600">{item.quoteNumber}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{item.clientName}</div>
                      <div className="text-xs text-gray-500">{item.clientPhone}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800">
                      ${item.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">編輯</button>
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
