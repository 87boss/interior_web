'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingBag, Image as ImageIcon, Layers, Package, Menu, X, Users, Store, Plus, Monitor } from 'lucide-react';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathnameStr = usePathname();
  const pathname = pathnameStr || '';
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { href: '/admin', label: '儀表板', icon: LayoutDashboard },
    { href: '/', label: '賣場首頁', icon: Store },
    { href: '/admin/sourcing', label: '選品系統', icon: Layers }, // Using Layers or similar, maybe ClipboardList if imported
    { href: '/admin/orders', label: '訂單管理', icon: ShoppingBag },
    { href: '/admin/products', label: '商品管理', icon: Package },

    { href: '/pos', label: 'POS 系統', icon: Monitor, external: true },
  ];

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden flex-col md:flex-row">
      {/* Mobile Header (Block, not fixed, so content is below it) */}
      <div className="md:hidden shrink-0 bg-white shadow-sm z-20 px-4 py-3 flex items-center justify-between border-b">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-[#004d35]">
            {pathname.startsWith('/admin/sourcing') ? '賣家中心 選品系統' :
              pathname.startsWith('/admin/orders') ? '賣家中心 訂單管理' :
                pathname.startsWith('/admin/products') ? '賣家中心 商品管理' :
                  pathname.startsWith('/admin/categories') ? '賣家中心 分類管理' :
                    '賣家中心'}
          </h1>
        </div>
        {pathname.startsWith('/admin/sourcing') ? (
          <Link href="/admin/sourcing/new" className="bg-[#ee4d2d] text-white px-3 py-1.5 rounded shadow-sm hover:bg-[#d73211] text-sm flex items-center gap-1 transition-colors">
            <Plus size={16} />
            <span>新增</span>
          </Link>
        ) : (
          <Link href="/" className="text-sm text-gray-500 hover:text-[#004d35]">
            買家首頁
          </Link>
        )}
      </div>

      {/* Sidebar (Desktop Only) */}
      <div className="hidden md:block w-64 bg-white shadow-md z-30 shrink-0 overflow-y-auto">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-[#004d35]">賣家中心</h1>
        </div>
        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href) && item.href !== '/';
            const linkProps = (item as { external?: boolean }).external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {};
            return (
              <Link
                key={item.href}
                href={item.href}
                {...linkProps}
                className={`flex items-center gap-3 px-4 py-3 rounded transition-colors ${isActive
                  ? 'bg-[#004d35] text-white'
                  : 'text-gray-600 hover:bg-gray-50'
                  }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile Bottom Navigation (Fixed at bottom) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 flex justify-around items-center h-16 safe-area-bottom">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${isActive ? 'text-[#004d35]' : 'text-gray-500'
                }`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Main Content (Scrollable) */}
      <div className={`flex-1 overflow-y-auto relative ${pathname.startsWith('/admin/sourcing') ||
        pathname.startsWith('/admin/orders') ||
        pathname.startsWith('/admin/products') ||
        pathname.startsWith('/admin/categories')
        ? '' : 'p-4 md:p-8'}`}>
        <div className="pb-16 md:pb-0">
          {children}
        </div>
      </div>
    </div>
  );
}
