'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { X, Search } from 'lucide-react';
import Image from 'next/image';

type Order = {
  id: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  user: { name: string; email: string };
  items: {
    product: {
      name: string;
      imageUrl?: string;
    };
    quantity: number;
    price: number;
    variation?: string;
  }[];
};

type TabType = 'PENDING' | 'SHIPPED' | 'COMPLETED';

// ... imports
import { ChevronLeft, ChevronRight } from 'lucide-react';

// ... Status Logic mapping
const getStatusForTab = (tab: TabType) => {
  switch (tab) {
    case 'PENDING': return 'PENDING,PAID';
    case 'SHIPPED': return 'SHIPPED';
    case 'COMPLETED': return 'COMPLETED,CANCELLED';
    default: return '';
  }
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();

  // Tabs State
  const [activeTab, setActiveTab] = useState<TabType>('PENDING');

  // Pagination State
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(20);

  // Modal States
  // ... (keep existing)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isDestructive?: boolean;
    isLoading?: boolean;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => { },
  });

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      params.append('status', getStatusForTab(activeTab));

      const res = await fetch(`/api/orders?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.data) {
          setOrders(data.data);
          setTotalPages(data.pagination.totalPages);
        } else {
          setOrders([]);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, activeTab]);

  // Reset page on tab change
  useEffect(() => {
    setPage(1);
  }, [activeTab]);

  // ... (keep existing handlers: closeConfirmModal, deleteOrder, updateStatus, handlePrint)
  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
  };

  const deleteOrder = async (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: '刪除訂單',
      message: '確定要「永久刪除」此訂單嗎？此操作無法復原！',
      isDestructive: true,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        try {
          const res = await fetch(`/api/orders/${id}`, {
            method: 'DELETE',
          });

          if (res.ok) {
            setOrders(prev => prev.filter(o => o.id !== id));
            closeConfirmModal();
          } else {
            alert('刪除失敗');
            closeConfirmModal();
          }
        } catch (error) {
          console.error(error);
          alert('刪除發生錯誤');
          closeConfirmModal();
        }
      }
    });
  };

  const updateStatus = async (id: string, newStatus: string) => {
    const isCompleting = newStatus === 'COMPLETED';
    const isShipping = newStatus === 'SHIPPED';

    let message = `確定將訂單狀態更新為 ${newStatus}?`;
    let title = '更新狀態';

    if (isCompleting) {
      title = '完成訂單';
      message = '確定將此訂單標記為「已完成」？訂單將移至「已完成」分頁。';
    } else if (isShipping) {
      title = '訂單出貨';
      message = '確定將此訂單標記為「已備貨」？訂單將移至「已備貨」分頁。';
    }

    setConfirmModal({
      isOpen: true,
      title: title,
      message: message,
      isDestructive: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        try {
          const res = await fetch(`/api/orders/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }),
          });

          if (res.ok) {
            setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
            // Optional: Remove from current view if status no longer matches tab
            // But usually nice to leave it there until refresh
            closeConfirmModal();
            fetchOrders(); // Refresh to ensure correct list
          } else {
            alert('更新失敗');
            closeConfirmModal();
          }
        } catch (error) {
          console.error(error);
          alert('更新失敗: 網路錯誤');
          closeConfirmModal();
        }
      }
    });
  };

  const handlePrint = () => {
    window.print();
  };


  const tabs: { id: TabType, label: string }[] = [
    { id: 'PENDING', label: '待處理' },
    { id: 'SHIPPED', label: '已備貨' },
    { id: 'COMPLETED', label: '歷史訂單' },
  ];

  if (!session) return <div className="p-10">請先登入</div>;

  return (
    <div className="min-h-screen bg-[#f6f6f6] font-sans text-[#333]">
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            z-index: 9999;
          }
          body {
            visibility: hidden;
          }
          .print-only * {
            visibility: visible;
          }
        }
        .print-only {
          display: none;
        }
      `}</style>

      {/* Dedicated Print View - Visible ONLY when printing */}
      {printingOrder && (
        <div className="print-only bg-white text-black p-8 font-sans">
          <div className="max-w-3xl mx-auto border p-8">
            <div className="text-center border-b pb-4 mb-6">
              <h1 className="text-3xl font-bold mb-2">墊腳石書局</h1>
              <p className="text-sm text-gray-600">VIP 專屬購物網 - 出貨單</p>
            </div>

            <div className="flex justify-between mb-8">
              <div>
                <h3 className="font-bold text-gray-700 mb-2">客戶資料:</h3>
                <p className="text-sm">姓名: <span className="font-bold">{printingOrder.user.name}</span></p>
                <p className="text-sm">Email: {printingOrder.user.email}</p>
              </div>
              <div className="text-right">
                <h3 className="font-bold text-gray-700 mb-2">訂單資訊:</h3>
                <p className="text-sm">編號: <span className="font-mono">{printingOrder.id.slice(-6).toUpperCase()}</span></p>
                <p className="text-sm">日期: {new Date(printingOrder.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <table className="w-full mb-8 text-sm">
              <thead>
                <tr className="border-b-2 border-gray-800">
                  <th className="py-2 text-left">商品名稱</th>
                  <th className="py-2 text-center w-20">數量</th>
                  <th className="py-2 text-right w-24">單價</th>
                  <th className="py-2 text-right w-24">小計</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {printingOrder.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3">
                      <div>{item.product.name}</div>
                      {item.variation && (
                        <div className="text-xs text-gray-500 mt-1">規格: {item.variation}</div>
                      )}
                    </td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right">NT$ {item.price}</td>
                    <td className="py-3 text-right">NT$ {item.price * item.quantity}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-gray-800 font-bold text-lg">
                  <td colSpan={3} className="py-4 text-right">總金額</td>
                  <td className="py-4 text-right">NT$ {printingOrder.totalAmount}</td>
                </tr>
              </tfoot>
            </table>

            <div className="border-t pt-4 text-center text-xs text-gray-500">
              <p>感謝您的購買！如有任何問題請聯繫客服。</p>
            </div>
          </div>
        </div>
      )}

      {/* New Full Width Header */}
      <div className="sticky top-0 z-40 bg-white shadow-sm border-b border-gray-200 no-print">
        <div className="flex items-center justify-between px-4 max-w-full overflow-x-auto no-scrollbar">
          {/* Tabs Container - Full Height items */}
          <div className="flex items-stretch h-[60px]">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-6 flex flex-col justify-center items-center min-w-[100px] transition-colors ${activeTab === tab.id
                  ? 'text-[#004d35]'
                  : 'text-gray-600 hover:text-[#004d35]'
                  }`}
              >
                <span className="text-base font-medium mb-0.5">{tab.label}</span>
                {/* Count removed as it's not available in paginated API easily */}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#004d35]" />
                )}
              </button>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-2">
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="p-4 bg-white border-b border-gray-100 no-print">
        <div className="relative max-w-lg mx-auto md:mx-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={16} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="搜尋訂單編號 / 客戶名稱 (目前僅支持本地頁面搜尋)"
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:placeholder-gray-300 focus:border-[#004d35] focus:ring-1 focus:ring-[#004d35] sm:text-sm transition duration-150 ease-in-out"
          />
        </div>
      </div>

      {/* Confirmation Modal - Same */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 no-print animate-in fade-in duration-200">
          <div className="bg-white rounded-lg w-full max-w-sm p-6 shadow-xl transform transition-all scale-100">
            <h3 className={`text-lg font-bold mb-2 ${confirmModal.isDestructive ? 'text-red-600' : 'text-gray-900'}`}>
              {confirmModal.title}
            </h3>
            <p className="text-gray-600 mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={closeConfirmModal}
                disabled={confirmModal.isLoading}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded text-sm font-medium transition-colors disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={confirmModal.onConfirm}
                disabled={confirmModal.isLoading}
                className={`px-4 py-2 text-white rounded text-sm font-medium shadow-sm transition-colors flex items-center ${confirmModal.isDestructive
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-[#004d35] hover:bg-[#003826]'
                  } disabled:opacity-70`}
              >
                {confirmModal.isLoading ? '處理中...' : '確認'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="p-2 md:p-6 no-print pb-20">
        {loading ? (
          <div className="p-10 text-center text-gray-500">載入中...</div>
        ) : (
          <>
            <div className="bg-white rounded shadow overflow-x-auto border border-gray-100">
              {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded border border-gray-200 border-dashed">
                  <p className="text-gray-500">目前此分頁沒有訂單</p>
                </div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 font-bold">訂單編號</th>
                      <th className="px-6 py-3 font-bold">商品縮圖 (首項)</th>
                      <th className="px-6 py-3 font-bold">客戶</th>
                      <th className="px-6 py-3 font-bold">商品概要</th>
                      <th className="px-6 py-3 font-bold">總金額</th>
                      <th className="px-6 py-3 font-bold">狀態</th>
                      <th className="px-6 py-3 font-bold">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#004d35]/5 transition-colors">
                        {/* Same Row Content */}
                        <td className="px-6 py-4 font-medium text-gray-900">{order.id.slice(-6)}</td>
                        <td className="px-6 py-4">
                          <div className="w-12 h-12 relative border rounded overflow-hidden bg-gray-50 flex items-center justify-center">
                            {order.items[0]?.product.imageUrl ? (
                              <Image
                                src={order.items[0].product.imageUrl}
                                alt="Thumb"
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <span className="text-xs text-gray-400">No Img</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-bold text-gray-800">{order.user.name}</div>
                          <div className="text-xs text-gray-500">{order.user.email}</div>
                        </td>
                        <td className="px-6 py-4 text-gray-700">
                          <div className="line-clamp-2">
                            {order.items.map(i => `${i.product.name} ${i.variation ? `(${i.variation})` : ''} x${i.quantity}`).join(', ')}
                          </div>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="text-[#004d35] hover:underline text-xs font-bold mt-1"
                          >
                            查看明細 ({order.items.length} 樣商品)
                          </button>
                        </td>
                        <td className="px-6 py-4 text-[#004d35] font-bold">NT$ {order.totalAmount}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-bold
                                ${order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                              order.status === 'SHIPPED' ? 'bg-blue-100 text-blue-800' :
                                order.status === 'COMPLETED' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-2">
                            <div className="flex gap-2 items-center">
                              <select
                                value={order.status}
                                onChange={(e) => updateStatus(order.id, e.target.value)}
                                className="border border-gray-300 rounded p-1 text-xs text-gray-700 focus:ring-2 focus:ring-[#004d35] outline-none"
                              >
                                <option value="PENDING">處理中</option>
                                <option value="PAID">已付款</option>
                                <option value="SHIPPED">已出貨</option>
                                <option value="COMPLETED">已完成</option>
                                <option value="CANCELLED">已取消</option>
                              </select>

                              {/* Status Action Buttons */}
                              {['PENDING', 'PAID'].includes(order.status) && (
                                <button
                                  onClick={() => updateStatus(order.id, 'SHIPPED')}
                                  className="bg-blue-600 text-white hover:bg-blue-700 px-2 py-1 rounded text-xs transition-colors whitespace-nowrap"
                                >
                                  已備貨
                                </button>
                              )}

                              {order.status === 'SHIPPED' && (
                                <button
                                  onClick={() => updateStatus(order.id, 'COMPLETED')}
                                  className="bg-green-600 text-white hover:bg-green-700 px-2 py-1 rounded text-xs transition-colors whitespace-nowrap"
                                >
                                  完成訂單
                                </button>
                              )}
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => setPrintingOrder(order)}
                                className="bg-gray-800 text-white hover:bg-gray-700 px-2 py-1 rounded text-xs transition-colors whitespace-nowrap flex-1"
                              >
                                印出貨單
                              </button>

                              {order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && (
                                <button
                                  onClick={() => updateStatus(order.id, 'CANCELLED')}
                                  className="bg-white text-red-600 border border-red-200 hover:bg-red-50 px-2 py-1 rounded text-xs transition-colors whitespace-nowrap"
                                >
                                  取消
                                </button>
                              )}
                              {order.status === 'CANCELLED' && (
                                <button
                                  onClick={() => deleteOrder(order.id)}
                                  className="bg-gray-100 text-gray-500 border border-gray-300 hover:bg-red-600 hover:text-white px-2 py-1 rounded text-xs transition-colors"
                                >
                                  刪除
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
                上一頁
              </button>
              <span className="text-sm text-gray-600 font-medium">
                第 {page} 頁 / 共 {totalPages} 頁
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="flex items-center gap-1 px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                下一頁
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* ... keeping printingOrder and selectedOrder modals ... */}
      {printingOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-800">出貨單預覽</h2>
              <button
                onClick={() => setPrintingOrder(null)}
                className="text-gray-500 hover:text-gray-700 p-2"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-8 overflow-y-auto bg-white" id="invoice-preview">
              {/* Invoice Content - Visible during print */}
              <div className="max-w-2xl mx-auto border p-8 bg-white text-black">
                <div className="text-center border-b pb-4 mb-6">
                  <h1 className="text-3xl font-bold mb-2">墊腳石書局</h1>
                  <p className="text-sm text-gray-600">VIP 專屬購物網 - 出貨單</p>
                </div>

                <div className="flex justify-between mb-8">
                  <div>
                    <h3 className="font-bold text-gray-700 mb-2">客戶資料:</h3>
                    <p className="text-sm">姓名: <span className="font-bold">{printingOrder.user.name}</span></p>
                    <p className="text-sm">Email: {printingOrder.user.email}</p>
                  </div>
                  <div className="text-right">
                    <h3 className="font-bold text-gray-700 mb-2">訂單資訊:</h3>
                    <p className="text-sm">編號: <span className="font-mono">{printingOrder.id.slice(-6).toUpperCase()}</span></p>
                    <p className="text-sm">日期: {new Date(printingOrder.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                <table className="w-full mb-8 text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-800">
                      <th className="py-2 text-left">商品名稱</th>
                      <th className="py-2 text-center w-20">數量</th>
                      <th className="py-2 text-right w-24">單價</th>
                      <th className="py-2 text-right w-24">小計</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {printingOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-3">
                          <div>{item.product.name}</div>
                          {item.variation && (
                            <div className="text-xs text-gray-500 mt-1">規格: {item.variation}</div>
                          )}
                        </td>
                        <td className="py-3 text-center">{item.quantity}</td>
                        <td className="py-3 text-right">NT$ {item.price}</td>
                        <td className="py-3 text-right">NT$ {item.price * item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-gray-800 font-bold text-lg">
                      <td colSpan={3} className="py-4 text-right">總金額</td>
                      <td className="py-4 text-right">NT$ {printingOrder.totalAmount}</td>
                    </tr>
                  </tfoot>
                </table>

                <div className="border-t pt-4 text-center text-xs text-gray-500">
                  <p>感謝您的購買！如有任何問題請聯繫客服。</p>
                </div>
              </div>
            </div>

            <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setPrintingOrder(null)}
                className="px-6 py-2 border rounded text-gray-600 hover:bg-gray-100"
              >
                關閉
              </button>
              <button
                onClick={handlePrint}
                className="bg-[#004d35] text-white px-6 py-2 rounded hover:bg-[#003826] font-bold flex items-center gap-2"
              >
                <span>列印</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-4 border-b flex justify-between items-center bg-gray-50">
              <h2 className="text-xl font-bold text-gray-800">訂單明細 #{selectedOrder.id.slice(-6)}</h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="text-gray-500 hover:text-gray-700 p-2"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                <div>
                  <label className="text-gray-500 block">購買人</label>
                  <div className="font-bold text-gray-800">{selectedOrder.user.name}</div>
                  <div className="text-gray-600">{selectedOrder.user.email}</div>
                </div>
                <div>
                  <label className="text-gray-500 block">訂單狀態</label>
                  <span className="font-bold text-[#004d35]">{selectedOrder.status}</span>
                </div>
                <div>
                  <label className="text-gray-500 block">總金額</label>
                  <div className="font-bold text-xl text-[#004d35]">NT$ {selectedOrder.totalAmount}</div>
                </div>
                <div>
                  <label className="text-gray-500 block">訂購時間</label>
                  <div className="text-gray-800">{new Date(selectedOrder.createdAt).toLocaleString()}</div>
                </div>
              </div>

              <h3 className="font-bold text-lg mb-3 border-b pb-2">商品清單</h3>
              <div className="space-y-4">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex gap-4 items-center bg-gray-50 p-3 rounded hover:bg-gray-100 transition-colors">
                    <div className="w-16 h-16 relative border rounded bg-white flex-shrink-0 flex items-center justify-center overflow-hidden">
                      {item.product.imageUrl ? (
                        <Image
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <span className="text-xs text-gray-400">No Img</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-800 text-sm mb-1">{item.product.name}</h4>
                      <div className="text-xs text-gray-500">
                        {item.variation && (
                          <span className="block text-gray-600 mb-1">規格: {item.variation}</span>
                        )}
                        <span>數量: {item.quantity} | 單價: NT$ {item.price}</span>
                      </div>
                    </div>
                    <div className="font-bold text-gray-700">
                      NT$ {item.price * item.quantity}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t bg-gray-50 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="bg-gray-800 text-white px-6 py-2 rounded hover:bg-gray-700 font-bold"
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
