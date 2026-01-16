'use client';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect } from 'react';

export default function VipSuccessPage() {
  const { update } = useSession();

  useEffect(() => {
    // Force session update to reflect VIP status
    update();
  }, [update]);

  return (
    <div className="container mx-auto py-20 px-4 text-center">
      <div className="flex flex-col items-center justify-center gap-4">
        <CheckCircle className="text-green-500 w-20 h-20" />
        <h1 className="text-3xl font-bold text-gray-800">付款成功！</h1>
        <p className="text-xl text-gray-600">
          恭喜您已成為 VIP 會員，現在您可以享受專屬優惠。
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="bg-[#004d35] text-white px-8 py-3 rounded hover:bg-[#003826] font-bold"
          >
            開始購物
          </Link>
        </div>
      </div>
    </div>
  );
}
