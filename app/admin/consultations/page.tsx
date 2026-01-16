'use client';

import { useState, useEffect } from 'react';
import { Mail, Phone, Calendar, CheckCircle, Clock, XCircle, Search, Filter } from 'lucide-react';

interface Consultation {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  spaceType: string;
  budget: string | null;
  status: string;
  description: string | null;
  preferredDate: string | null;
  createdAt: string;
}

export default function ConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    fetch('/api/admin/consultations')
      .then(res => res.json())
      .then(data => {
        setConsultations(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs">待處理</span>;
      case 'CONTACTED': return <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs">已聯絡</span>;
      case 'SCHEDULED': return <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs">已預約</span>;
      case 'COMPLETED': return <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs">已完成</span>;
      default: return <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">{status}</span>;
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">諮詢管理 (Consultations)</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">載入中...</div>
        ) : consultations.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p>目前沒有任何諮詢紀錄</p>
            <p className="text-xs mt-2 text-gray-400">當客戶在首頁填寫表單後，會顯示於此處</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">客戶姓名</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">聯絡方式</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">需求</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">狀態</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">提交時間</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {consultations.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2"><Phone size={14} /> {item.phone}</div>
                      {item.email && <div className="flex items-center gap-2 mt-1"><Mail size={14} /> {item.email}</div>}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <span className="block font-medium">{item.spaceType}</span>
                      <span className="text-xs text-gray-400">{item.budget || '未填預算'}</span>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString()}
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
