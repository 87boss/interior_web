'use client';
import { useCart } from '@/lib/store';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Store, CreditCard } from 'lucide-react';

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;

    if (!session) {
      router.push('/login');
      return;
    }

    if (!session.user?.isVip) {
      router.push('/vip-upgrade');
    }
  }, [session, status, router]);

  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'PICKUP' | 'NEWEBPAY_CREDIT' | 'NEWEBPAY_APPLE' | 'NEWEBPAY_LINE'>('PICKUP');

  const handlePlaceOrder = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: session?.user?.id,
          totalAmount: total(),
          items: items.map(i => ({
            productId: (i as any).productId || i.id,
            quantity: i.quantity,
            price: i.price,
            variation: (i as any).selectedOption
          }))
        }),
      });

      if (res.ok) {
        const order = await res.json();

        if (paymentMethod.startsWith('NEWEBPAY_')) {
          try {
            const payRes = await fetch('/api/newebpay/checkout', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: order.id,
                userId: session?.user?.id,
                totalAmount: total(),
                itemName: `Shoppy Order #${order.id}`,
                paymentMethod: paymentMethod, // Pass specific method
              }),
            });
            const html = await payRes.text();
            clearCart();
            document.write(html);
          } catch (e) {
            console.error('NewebPay Error', e);
            setErrorMessage('前往藍新支付發生錯誤，請至訂單查詢頁面重試');
            router.push('/orders');
          }
        } else {
          clearCart();
          router.push(`/orders/${order.id}?new=true`);
        }
      } else {
        const errorData = await res.json().catch(() => ({}));
        setErrorMessage(errorData.error || '訂單建立失敗');
        setIsSubmitting(false);
      }
    } catch (e) {
      console.error(e);
      setErrorMessage('發生錯誤，請稍後再試');
      setIsSubmitting(false);
    }
  };

  if (status === 'loading' || !session?.user?.isVip) return <div className="p-10 text-center">載入中...</div>;

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <h1 className="text-xl font-bold mb-6 text-gray-900">結帳</h1>

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4 animate-pulse">
          ⚠️ {errorMessage}
        </div>
      )}

      <div className="bg-white p-6 shadow-sm mb-4 border-t-4 border-blue-500 rounded-sm border-x border-b border-gray-200">
        <h2 className="font-bold mb-4 text-gray-900 text-lg border-b pb-2">客戶基本資料</h2>
        <div className="text-sm text-gray-700 leading-relaxed font-medium space-y-1 mb-4">
          <p><span className="text-gray-500">姓名：</span>{session.user.name}</p>
          <p><span className="text-gray-500">Email：</span>{session.user.email}</p>
          <p className="text-xs text-blue-600 mt-1">ℹ️ 下單後會寄出訂單資訊到您的信箱</p>
        </div>

        <h2 className="font-bold mb-2 text-gray-900 text-lg border-b pb-2 mt-6">取貨方式</h2>
        <div className="text-sm text-gray-700 leading-relaxed font-medium bg-gray-50 p-3 rounded border border-gray-200">
          <p className="font-bold text-[#004d35] mb-1">門市取貨付款</p>
          <p>請到 <span className="font-bold text-gray-900">草屯墊腳石書局</span> 取貨付款</p>
          <p className="text-gray-600 mt-2">地址：542南投縣草屯鎮碧山路150號</p>
          <p className="text-gray-600">電話：04 9235 6908</p>
        </div>
      </div>

      <div className="bg-white p-6 shadow-sm mb-4 rounded-sm border border-gray-200">
        <h2 className="font-bold mb-4 text-gray-900 text-lg border-b pb-2">付款方式</h2>
        <div className="space-y-3">
          <label className={`flex items-center p-4 border rounded cursor-pointer transition-colors ${paymentMethod === 'PICKUP' ? 'border-[#004d35] bg-green-50' : 'border-gray-200 hover:bg-gray-50'}`}>
            <input
              type="radio"
              name="payment"
              value="PICKUP"
              checked={paymentMethod === 'PICKUP'}
              onChange={() => setPaymentMethod('PICKUP')}
              className="mr-3 w-5 h-5 accent-[#004d35]"
            />
            <Store className="mr-3 text-gray-600" />
            <div>
              <div className="font-bold text-gray-800">門市取貨付款</div>
              <div className="text-xs text-gray-500">取貨時再付款</div>
            </div>
          </label>

          <label className={`flex items-center p-4 border rounded cursor-pointer transition-colors ${paymentMethod === 'NEWEBPAY_CREDIT' ? 'border-[#004d35] bg-green-50' : 'border-gray-200 hover:bg-gray-50'}`}>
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

          <label className={`flex items-center p-4 border rounded cursor-pointer transition-colors ${paymentMethod === 'NEWEBPAY_APPLE' ? 'border-[#004d35] bg-green-50' : 'border-gray-200 hover:bg-gray-50'}`}>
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

          <label className={`flex items-center p-4 border rounded cursor-pointer transition-colors ${paymentMethod === 'NEWEBPAY_LINE' ? 'border-[#004d35] bg-green-50' : 'border-gray-200 hover:bg-gray-50'}`}>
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
      </div>

      <div className="bg-white p-6 shadow-sm mb-4 rounded-sm border border-gray-200">
        <h2 className="font-bold mb-4 text-gray-900 text-lg border-b pb-2">商品明細</h2>
        {items.map(item => (
          <div key={item.id} className="flex justify-between text-sm mb-3 text-gray-800">
            <span className="font-medium">{item.name} x {item.quantity}</span>
            <span className="font-bold">NT$ {item.price * item.quantity}</span>
          </div>
        ))}
        <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between font-bold text-lg text-gray-900">
          <span>訂單總金額</span>
          <span className="text-[#004d35]">NT$ {total()}</span>
        </div>
      </div>

      <button
        onClick={handlePlaceOrder}
        disabled={isSubmitting}
        className={`w-full py-3 rounded font-bold text-white ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#004d35] hover:bg-[#003826]'
          }`}
      >
        {isSubmitting ? '處理中...' : (
          paymentMethod.startsWith('NEWEBPAY_') ? '前往藍新付款' : '下訂單'
        )}
      </button>
    </div>
  );
}
