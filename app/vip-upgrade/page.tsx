'use client';
import { useUser } from '@/lib/store';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function VipUpgradePage() {
  const { upgradeToVip: mockUpgradeToVip } = useUser();
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const isLoggedIn = !!session;
  const name = session?.user?.name || '用戶';

  const handlePayment = async (isReal = false) => {
    setLoading(true);

    if (isReal) {
      // Real NewebPay Flow
      try {
        const response = await fetch('/api/newebpay/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: session?.user?.id || 'test-user',
            itemName: 'VIP會員年費方案',
            totalAmount: 499,
            email: session?.user?.email
          }),
        });
        const html = await response.text();
        // Replace current page with NewebPay form auto-submit page
        document.write(html);
      } catch (e) {
        console.error(e);
        alert('導向支付失敗');
        setLoading(false);
      }
      return;
    }

    // Simulation of Payment Process
    setTimeout(() => {
      // TODO: Update user role in DB via API
      // For now, we still use local store for immediate feedback in this demo, 
      // but ideally we should call an API to update database status.
      mockUpgradeToVip();
      alert('付款成功！您已升級為 VIP 會員');
      router.push('/');
    }, 1500);
  };

  if (!isLoggedIn) {
    return <div className="p-10 text-center">請先登入</div>;
  }

  return (
    <div className="container mx-auto py-10 px-4 max-w-2xl">
      <div className="bg-white p-8 rounded shadow-md border-t-4 border-yellow-400">
        <h1 className="text-2xl font-bold mb-4 text-center">升級 VIP 會員</h1>
        <p className="text-center text-gray-600 mb-8">
          親愛的 <span className="font-bold text-black">{name}</span>，
          <br />
          目前您是一般會員，升級後即可享有專屬結帳權益。
        </p>

        <div className="bg-yellow-50 p-6 rounded mb-8 border border-yellow-200">
          <h2 className="font-bold text-lg mb-2 text-yellow-800">VIP 專屬權益</h2>
          <ul className="list-disc list-inside text-sm space-y-2 text-gray-700">
            <li>全館商品專屬結帳權</li>
            <li>不定期免運優惠</li>
            <li>優先出貨服務</li>
          </ul>
        </div>

        <div className="flex justify-between items-center border-t border-b py-4 mb-8">
          <span>VIP 年費</span>
          <span className="text-xl font-bold text-[#004d35]">NT$ 499 / 年</span>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => handlePayment(false)}
            disabled={loading}
            className="w-full bg-[#004d35] text-white py-3 rounded hover:bg-[#003826] font-bold text-lg"
          >
            {loading ? '處理中...' : '模擬快速通關 (直接升級)'}
          </button>

          <button
            onClick={() => handlePayment(true)}
            disabled={loading}
            className="w-full bg-white border border-blue-600 text-blue-600 py-3 rounded hover:bg-blue-50 font-bold text-lg"
          >
            藍新金流真實支付 (測試環境)
          </button>
        </div>

        <p className="text-xs text-center text-gray-400 mt-4">
          選擇「模擬」可立即體驗 VIP 功能；選擇「藍新」將導向測試刷卡頁面
        </p>
      </div>
    </div>
  );
}
