'use client';
import { ShoppingBag, Users, DollarSign, Package, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    orders: 0,
    revenue: 0,
    products: 0,
    users: 0
  });

  useEffect(() => {
    // In a real app, you would fetch these from an API
    // For now, let's just fetch product count and mock others or fetch orders
    const fetchStats = async () => {
      try {
        const [productsRes, ordersRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/orders')
        ]);

        const productsData = await productsRes.json();
        const ordersData = await ordersRes.json();

        // Ensure they are arrays
        const products = Array.isArray(productsData) ? productsData : [];
        const orders = Array.isArray(ordersData) ? ordersData : [];

        const revenue = orders.reduce((acc: number, order: any) => acc + (order.totalAmount || 0), 0);

        setStats({
          products: products.length,
          orders: orders.length,
          revenue,
          users: 12 // Mock
        });
      } catch (e) {
        console.error(e);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    { label: '總訂單數', value: stats.orders, icon: ShoppingBag, color: 'bg-blue-500' },
    { label: '總營收', value: `NT$ ${stats.revenue.toLocaleString()}`, icon: DollarSign, color: 'bg-green-500' },
    { label: '商品總數', value: stats.products, icon: Package, color: 'bg-[#004d35]' },
    { label: '會員人數', value: stats.users, icon: Users, color: 'bg-purple-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 text-gray-800">儀表板概覽</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center gap-4">
              <div className={`${card.color} p-4 rounded-full text-white`}>
                <Icon size={24} />
              </div>
              <div>
                <div className="text-sm text-gray-500">{card.label}</div>
                <div className="text-2xl font-bold text-gray-800">{card.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bento Box Layout for Management Features */}
      <h2 className="text-xl font-bold mb-4 text-gray-800">快速管理</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Customer Management */}
        <a href="/admin/customers" className="group block bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-[#004d35] transition-all duration-200">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="mb-4 bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center text-purple-600 group-hover:bg-[#004d35] group-hover:text-white transition-colors">
                <Users size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">客戶管理</h3>
              <p className="text-sm text-gray-500">管理會員資料、查看消費記錄與等級設定。</p>
            </div>
            <div className="mt-4 flex items-center text-[#004d35] font-medium text-sm">
              前往管理 <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </a>

        {/* Categories */}
        <a href="/admin/categories" className="group block bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-[#004d35] transition-all duration-200">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="mb-4 bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center text-blue-600 group-hover:bg-[#004d35] group-hover:text-white transition-colors">
                <Package size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">分類管理</h3>
              <p className="text-sm text-gray-500">設定商品分類結構、排序與層級。</p>
            </div>
            <div className="mt-4 flex items-center text-[#004d35] font-medium text-sm">
              前往管理 <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </a>

        {/* Banners */}
        <a href="/admin/banners" className="group block bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-[#004d35] transition-all duration-200">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="mb-4 bg-orange-100 w-12 h-12 rounded-lg flex items-center justify-center text-orange-600 group-hover:bg-[#004d35] group-hover:text-white transition-colors">
                <ShoppingBag size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">首頁輪播</h3>
              <p className="text-sm text-gray-500">管理首頁輪播圖片與活動連結。</p>
            </div>
            <div className="mt-4 flex items-center text-[#004d35] font-medium text-sm">
              前往管理 <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </a>

        {/* Shopee Bulk Upload */}
        <a href="/admin/shopee" className="group block bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-[#004d35] transition-all duration-200">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="mb-4 bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center text-green-600 group-hover:bg-[#004d35] group-hover:text-white transition-colors">
                <Upload size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">蝦皮批量上架</h3>
              <p className="text-sm text-gray-500">快速匯出蝦皮格式商品資料。</p>
            </div>
            <div className="mt-4 flex items-center text-[#004d35] font-medium text-sm">
              前往管理 <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </a>
      </div>

      {/* Sales & Inventory - New Row */}
      <h2 className="text-xl font-bold mb-4 text-gray-800">進階管理</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Sales Management */}
        <a href="/admin/sales" className="group block bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-[#004d35] transition-all duration-200">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="mb-4 bg-red-100 w-12 h-12 rounded-lg flex items-center justify-center text-red-600 group-hover:bg-[#004d35] group-hover:text-white transition-colors">
                <DollarSign size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">銷貨管理系統</h3>
              <p className="text-sm text-gray-500">查看銷售報表、分析營收趨勢與熱銷商品排行。</p>
            </div>
            <div className="mt-4 flex items-center text-[#004d35] font-medium text-sm">
              進入系統 <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </a>

        {/* Inventory Management */}
        <a href="/admin/inventory" className="group block bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-[#004d35] transition-all duration-200">
          <div className="flex flex-col h-full justify-between">
            <div>
              <div className="mb-4 bg-indigo-100 w-12 h-12 rounded-lg flex items-center justify-center text-indigo-600 group-hover:bg-[#004d35] group-hover:text-white transition-colors">
                <Package size={28} />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">庫存管理系統</h3>
              <p className="text-sm text-gray-500">監控庫存水位、設定安全存量警示與補貨建議。</p>
            </div>
            <div className="mt-4 flex items-center text-[#004d35] font-medium text-sm">
              進入系統 <span className="ml-1 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold mb-4">近期訂單</h2>
          <div className="text-gray-500 text-sm text-center py-8">
            (訂單列表區塊 - 請前往訂單管理查看詳細資訊)
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold mb-4">熱銷商品</h2>
          <div className="text-gray-500 text-sm text-center py-8">
            (熱銷商品統計圖表)
          </div>
        </div>
      </div>
    </div>
  );
}
