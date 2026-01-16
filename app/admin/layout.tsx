import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-[#171717] text-white flex flex-col">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-xl font-bold font-heading text-[#D4AF37]">Admin Panel</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/admin" className="block px-4 py-2 rounded hover:bg-white/10 transition">
            Dashboard
          </Link>
          
          <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
            E-Commerce
          </div>
          <Link href="/admin/products" className="block px-4 py-2 rounded hover:bg-white/10 transition">
            Products
          </Link>
          <Link href="/admin/orders" className="block px-4 py-2 rounded hover:bg-white/10 transition">
            Orders
          </Link>
          <Link href="/admin/inventory" className="block px-4 py-2 rounded hover:bg-white/10 transition">
            Inventory
          </Link>

          <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
            Design Services
          </div>
          <Link href="/admin/consultations" className="block px-4 py-2 rounded hover:bg-white/10 transition">
            Consultations
          </Link>
          <Link href="/admin/quotes" className="block px-4 py-2 rounded hover:bg-white/10 transition">
            Quotations
          </Link>

          <div className="pt-4 pb-2 px-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
            System
          </div>
          <Link href="/admin/settings" className="block px-4 py-2 rounded hover:bg-white/10 transition">
            Settings
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-800">
          <Link href="/" className="block px-4 py-2 text-sm text-gray-400 hover:text-white">
            ← Back to Store
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
