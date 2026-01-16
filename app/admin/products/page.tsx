'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Plus, Trash2, Edit, Copy, MoreHorizontal, Filter, ChevronRight, ChevronLeft } from 'lucide-react';
import { ThumbnailImage } from '@/components/ThumbnailImage';
import { ProductCardSkeletonGrid, ProductCardSkeletonRow } from '@/components/ProductCardSkeleton';

type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
  images?: string; // Add images field
  // Mock fields for UI demo if not in DB yet
  sold?: number;
  views?: number;
  likes?: number;
  status?: 'LIVE' | 'DELISTED' | 'BANNED';
};

type Category = {
  id: string;
  name: string;
};

// ... imports
// ... types

import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

// ... (Product and Category types kept same)

export default function AdminProductsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  // const [loading, setLoading] = useState(true); // Handled by hook
  const [activeTab, setActiveTab] = useState('all');

  const [searchQuery, setSearchQuery] = useState('');
  const [apiSearch, setApiSearch] = useState(''); // Debounced search term for API

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Pagination State removed in favor of hook

  // Stats State
  const [stats, setStats] = useState({ all: 0, live: 0, delisted: 0 });

  const fetchStats = async () => {
    try {
      const params = new URLSearchParams();
      if (apiSearch) params.set('search', apiSearch);
      const res = await fetch(`/api/products/stats?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error('Failed to fetch stats', e);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [apiSearch]); // Refetch when search changes

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      setApiSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // API Params
  // Note: API already supports 'page', 'limit', 'search'. 
  // We need to support 'category' and 'status' (tab) if we want server-side filtering for them.
  // Current API logic updates might be needed if filter is strictly server-side.
  // *Assumption*: We will stick to client-side filter for Category/Tab because modifying Products API for them was not in strict scope, 
  // BUT Infinite Scroll works best with Server-Side filtering.
  // The User Plan says "Update Search to be performed on Backend". 
  // It doesn't explicitly mandate Category/Tab to be backend but sticking to client-side filter on infinite lists is broken (only filters loaded items).
  // Strategy: For now, I will pass search to backend. 
  // Tabs/Categories: I will try to map them to backend params if possible or accept they might only filter loaded items if API update skipped.
  // Wait, I checked api/products/route.ts, it DOES NOT support 'status' or 'category' params yet in my previous read.
  // To fully support infinite scroll, I should ideally update API for these too, OR accept a compromise.
  // Given I am in "FrontEnd" step, I will implement hook usage. 
  // Use `search` param effectively. `category` and `status` might need to be added to API or ignored for now.
  // Let's implement basics first.

  // NOTE: I will pass 'search' to API.
  // If SelectedCategory is not 'all', we might have issue if API doesn't support it.
  // Let's rely on 'search' for now as primary server filter. 
  // I will keep client-side filtering for category/tab ON THE items returned, which is suboptimal but consistent with current API state.
  // IMPROVEMENT: I should add status/category to API in future.

  const apiParams: Record<string, string> = {
    search: apiSearch,
    ...(activeTab !== 'all' ? { status: activeTab } : {}),
    ...(selectedCategory !== 'all' ? { category: selectedCategory } : {})
  };

  const { items, loading, hasMore, lastElementRef, refresh } = useInfiniteScroll<Product>({
    apiEndpoint: '/api/products',
    limit: 12,
    additionalParams: apiParams
  });

  // Map status for display, category filter now handled by backend
  const filteredProducts = items.map(p => ({
    ...p,
    status: (p.stock > 0 ? 'LIVE' : 'DELISTED'),
    sold: (p as any).sold || 0
  }));

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Removed direct fetchProducts calls, hook handles it via apiSearch dependency

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/products/${deleteConfirmId}`, { method: 'DELETE' });
      if (res.ok) {
        refresh(); // Refresh list via hook
        setDeleteConfirmId(null);
      } else {
        alert('刪除失敗');
      }
    } catch (error) {
      alert('發生錯誤');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const handleSyncToShopee = async (productId: string) => {
    // ... existing sync logic (keeping it short for brevity in replacement if unchanged)
    if (!confirm('確定要複製此商品到蝦皮上架區？')) return;
    try {
      const res = await fetch('/api/shopee/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
      const data = await res.json();
      if (res.ok) alert('已複製到蝦皮上架區');
      else alert(`複製失敗: ${data.error || '未知錯誤'}`);
    } catch (e) {
      alert(`發生錯誤: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setActiveTab('all');
    // Hook will react to params change
  };

  // Tabs
  const tabs = [
    { id: 'all', label: '全部', count: stats.all },
    { id: 'live', label: '架上商品', count: stats.live },
    { id: 'delisted', label: '已下架', count: stats.delisted },
  ];

  return (
    <div className="min-h-screen bg-[#f6f6f6] font-sans text-[#333]">
      {/* ... Header ... */}
      <div className="sticky top-0 z-40 bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between px-4 max-w-full overflow-x-auto no-scrollbar">
          {/* Tabs Container */}
          <div className="flex items-stretch h-[60px]">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 md:px-6 flex flex-col justify-center items-center min-w-[80px] md:min-w-[100px] transition-colors ${activeTab === tab.id
                  ? 'text-[#ee4d2d]'
                  : 'text-gray-600 hover:text-[#ee4d2d]'
                  }`}
              >
                <span className="text-sm md:text-base font-medium mb-0.5">{tab.label}</span>
                <span className="text-xs text-gray-500">
                  {tab.count}
                </span>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#ee4d2d]" />
                )}
              </button>
            ))}
          </div>

          <Link
            href="/admin/products/new"
            className="ml-4 bg-[#ee4d2d] text-white px-3 py-1.5 md:px-4 md:py-2 rounded shadow-sm hover:bg-[#d73211] text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus size={16} />
            <span className="hidden md:inline">新增商品</span>
            <span className="md:hidden">新增</span>
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex items-center gap-2 max-w-full overflow-x-auto no-scrollbar">
            <div className="relative flex-1 min-w-[150px]">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="搜尋名稱/ID (Server)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                // onKeyDown removed, effect handles it
                className="block w-full pl-9 pr-3 py-1.5 md:py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:border-[#ee4d2d] focus:ring-1 focus:ring-[#ee4d2d] text-sm"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1.5 md:py-2 text-sm focus:border-[#ee4d2d] focus:outline-none max-w-[120px]"
            >
              <option value="all">全部分類</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
            </select>

            <button
              onClick={handleReset}
              className="px-3 py-1.5 md:py-2 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50 whitespace-nowrap"
            >
              重置
            </button>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-2 md:p-6 pb-20">
        {items.length === 0 && loading ? (
          <ProductCardSkeletonGrid count={12} />
        ) : items.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded border border-gray-200 border-dashed">
            <div className="text-gray-300 mb-2"><Search size={48} strokeWidth={1} /></div>
            <p className="text-gray-500">沒有符合條件的商品</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 md:gap-3">
            {filteredProducts.map((product, index) => {
              // Note: We map filteredProducts for rendering, BUT rely on 'items' for Observer.
              // IMPORTANT: If filteredProducts is smaller than items (due to client filter), 
              // the last element might NOT be the actual last fetched item.
              // However, passing ref to the last *visible* item is usually fine for triggering.
              const isLastItem = index === filteredProducts.length - 1;

              // Determine display image
              let displayImage = product.imageUrl;
              if (product.images) {
                try {
                  const images = JSON.parse(product.images);
                  if (Array.isArray(images) && images.length > 0 && images[0]) {
                    displayImage = images[0];
                  }
                } catch (e) {
                  // Ignore JSON parse error, fallback to imageUrl
                }
              }

              return (
                <div key={product.id} ref={isLastItem ? lastElementRef : null} className="bg-white border border-gray-200 rounded-sm hover:border-[#ee4d2d] hover:shadow-md transition-all group flex flex-col relative">
                  {/* ... Product Card Layout (Same as before) ... */}
                  <div className="aspect-square relative bg-gray-100 overflow-hidden border-b border-gray-100 cursor-pointer">
                    <Link href={`/admin/products/${product.id}`}>
                      {displayImage ? (
                        <ThumbnailImage
                          src={displayImage}
                          alt={product.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-xs text-gray-400">No Image</div>
                      )}
                    </Link>
                    {/* Status overlays... */}
                    {product.stock === 0 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
                        <span className="text-white text-xs font-bold px-2 py-1 bg-black/60 rounded">已售完</span>
                      </div>
                    )}
                    {(product as any).status === 'DELISTED' && (
                      <div className="absolute top-2 right-2 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded pointer-events-none">已下架</div>
                    )}
                  </div>

                  <div className="p-2.5 flex-1 flex flex-col">
                    <Link href={`/admin/products/${product.id}`} className="text-sm text-gray-800 line-clamp-2 min-h-[2.5em] mb-1 hover:text-[#ee4d2d] transition-colors">{product.name}</Link>
                    <div className="mt-auto">
                      <div className="flex items-baseline gap-1 mb-1">
                        <span className="text-xs text-[#ee4d2d]">NT$</span>
                        <span className="text-lg font-medium text-[#ee4d2d]">{product.price.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-gray-500 mb-2">
                        <span>庫存: {product.stock}</span>
                        <span className="truncate max-w-[60px] text-right">售: {(product as any).sold || 0}</span>
                      </div>
                      <div className="flex gap-1.5 pt-2 border-t border-gray-100">
                        <Link href={`/admin/products/${product.id}`} className="flex-1 py-1 text-xs text-center border border-gray-200 rounded hover:bg-gray-50 text-gray-600">編輯</Link>
                        <button onClick={() => handleDelete(product.id)} className="px-1.5 py-1 text-xs border border-gray-200 rounded hover:bg-red-50 text-gray-600 hover:text-red-500"><Trash2 size={12} /></button>
                        <button onClick={() => handleSyncToShopee(product.id)} className="px-1.5 py-1 text-xs border border-gray-200 rounded hover:bg-orange-50 text-gray-600 hover:text-[#ee4d2d]" title="蝦皮上架"><Copy size={12} /></button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {loading && items.length > 0 && (
          <ProductCardSkeletonRow count={6} />
        )}
        {!loading && items.length > 0 && !hasMore && (
          <div className="text-center py-6 text-gray-400 text-sm">
            沒有更多商品了
          </div>
        )}
      </div>



      {/* Delete Modal (Same as before) */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                <Trash2 size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">確定刪除此商品？</h3>
              <p className="text-gray-500 text-sm mb-6">
                此動作無法復原，商品將會被移至已刪除清單。
              </p>

              <div className="flex gap-3 w-full">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={isDeleting}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>刪除中...</span>
                    </>
                  ) : (
                    <span>確認刪除</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
