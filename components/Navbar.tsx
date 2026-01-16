'use client';
import Link from 'next/link';
import { ShoppingCart, Search, User } from 'lucide-react';
import { useSession, signOut } from 'next-auth/react';
import { useCart } from '@/lib/store';
import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export default function Navbar() {
  const cartItems = useCart((state) => state.items);
  const { data: session } = useSession();
  const isLoggedIn = !!session;
  const isVip = session?.user?.isVip || false;
  const name = session?.user?.name || '用戶';

  const [query, setQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  if (pathname?.startsWith('/admin')) return null;

  const handleSearch = () => {
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  // Close dropdown when clicking outside (simple version: close when route changes)
  // Or just toggle on click.

  return (
    <div className="sticky top-0 z-50">
      {/* Top Bar */}
      <div className="bg-[#f53d2d] text-white text-xs py-1 px-4 flex justify-between items-center">
        <div className="flex gap-4">
          {isLoggedIn && session?.user?.role === 'ADMIN' && (
            <Link href="/admin">賣家中心</Link>
          )}
        </div>
        <div className="flex gap-4 items-center">
          {isLoggedIn ? (
            <>
              <span className="flex items-center gap-1">
                <User size={14} /> {name}
              </span>
              <div className="h-3 w-[1px] bg-white/30 mx-1"></div>

              {/* My Dropdown */}
              <div className="relative cursor-pointer" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                <div className="hover:text-yellow-200 py-2 select-none">我的</div>
                {isDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40 bg-transparent" onClick={(e) => { e.stopPropagation(); setIsDropdownOpen(false); }} />
                    <div className="absolute top-full right-0 bg-white text-black shadow-md rounded-sm py-1 min-w-[120px] z-50">
                      <Link href="/profile/edit" className="block px-4 py-2 hover:bg-gray-100 text-sm whitespace-nowrap">修改個人資訊</Link>
                      <Link href="/orders?status=PENDING" className="block px-4 py-2 hover:bg-gray-100 text-sm whitespace-nowrap">待付款</Link>
                      <Link href="/orders?status=SHIPPED" className="block px-4 py-2 hover:bg-gray-100 text-sm whitespace-nowrap">待取貨</Link>
                      <Link href="/orders" className="block px-4 py-2 hover:bg-gray-100 text-sm whitespace-nowrap">歷史訂單</Link>
                    </div>
                  </>
                )}
              </div>
              <div className="h-3 w-[1px] bg-white/30 mx-1"></div>
              <button onClick={() => signOut()}>登出</button>
            </>
          ) : (
            <>
              <Link href="/register">註冊</Link>
              <Link href="/login">登入</Link>
            </>
          )}
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-[#004d35] text-white py-4 px-4 shadow-md">
        <div className="container mx-auto flex items-center gap-8">
          <Link href="/" className="text-2xl font-bold flex items-center gap-2">
            <span className="text-3xl">🛍️</span>
            <div>
              <div>墊腳石書局</div>
              <div className="text-xs font-normal">瑋勝國際批發網</div>
            </div>
          </Link>

          {/* Search */}
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="搜尋商品..."
              className="w-full py-2 px-4 rounded-sm text-black outline-none focus:ring-2 focus:ring-[#004d35]"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button
              onClick={handleSearch}
              className="absolute right-1 top-1 bg-[#003826] p-1.5 rounded-sm hover:brightness-95"
            >
              <Search size={20} />
            </button>
          </div>

          {/* Cart */}
          <Link href="/cart" className="relative p-2">
            <ShoppingCart size={28} />
            {cartItems.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-white text-[#004d35] text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center border border-[#004d35]">
                {cartItems.length}
              </span>
            )}
          </Link>
        </div>
      </div>
    </div>
  );
}
