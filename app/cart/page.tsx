'use client';
import { useCart } from '@/lib/store';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { items, removeItem, total } = useCart();
  const { data: session } = useSession();
  const router = useRouter();

  const handleCheckout = () => {
    if (!session) {
      alert('請先登入會員');
      router.push('/login');
      return;
    }
    const isVip = session.user?.isVip;
    if (!isVip) {
      if (confirm('此功能僅限 VIP 會員使用，是否前往升級？')) {
        router.push('/vip-upgrade');
      }
      return;
    }
    router.push('/checkout');
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <h1 className="text-xl font-bold mb-4 text-gray-900">購物車</h1>
      {items.length === 0 ? (
        <div className="text-center py-20 bg-white text-gray-500 rounded shadow-sm">購物車是空的</div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="bg-white p-4 shadow-sm rounded border border-gray-200">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b border-gray-100 py-4 last:border-0">
                <div className="flex items-center gap-4">
                  {item.imageUrl && <img src={item.imageUrl} className="w-20 h-20 object-cover border border-gray-200 rounded" alt={item.name} />}
                  <div>
                    <div className="font-bold text-gray-900 text-lg mb-1">{item.name}</div>
                    <div className="text-sm text-gray-600 font-medium">NT$ {item.price} x {item.quantity}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[#004d35] font-bold text-lg">NT$ {item.price * item.quantity}</div>
                  <button onClick={() => removeItem(item.id)} className="text-red-600 text-sm mt-2 hover:underline font-medium">刪除</button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 shadow-sm sticky bottom-0 flex justify-end items-center gap-6 rounded border border-gray-200">
            <div className="text-lg text-gray-800 font-medium">總金額 ({items.length} 商品): <span className="text-[#004d35] text-2xl font-bold ml-2">NT$ {total()}</span></div>
            <button
              onClick={handleCheckout}
              className="bg-[#004d35] text-white py-3 px-12 rounded hover:bg-[#003826] font-bold shadow-md transition-colors"
            >
              去買單
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
