'use client';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Plus, Check, ExternalLink, RefreshCw, Download, Search, Edit, Trash2, Filter, ChevronLeft, ChevronRight, MoreHorizontal, Truck, Package, ArrowRight } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ThumbnailImage } from '@/components/ThumbnailImage';
import { ProductCardSkeletonGrid, ProductCardSkeletonRow } from '@/components/ProductCardSkeleton';

interface SourcingItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    imageUrl: string;
    status: string;
    vendorName: string;
    vendorUrl: string;
    updatedAt: string;
}


import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useDebounce } from '@/hooks/useDebounce'; // We assume this exists or I'll implement a simple one inside or file

// ... (interface SourcingItem kept same)

function SourcingContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    // Tab State
    const initialTab = searchParams?.get('tab') || 'all';
    const [activeTab, setActiveTab] = useState(initialTab);

    // Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch] = useState(searchQuery); // Placeholder if no hook, let's implement debounce manually or verify hook
    // Actually simplicity: Pass searchQuery directly but with a debounce effect on the params object

    // Defer the search param update to avoid too many API calls
    const [apiSearch, setApiSearch] = useState('');
    const [stats, setStats] = useState<Record<string, number>>({});

    const fetchStats = async () => {
        try {
            const params = new URLSearchParams();
            if (apiSearch) params.set('search', apiSearch);
            const res = await fetch(`/api/sourcing/stats?${params.toString()}`);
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
    }, [apiSearch]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setApiSearch(searchQuery);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Construct API Params
    const apiParams = {
        status: activeTab,
        search: apiSearch
    };

    // Use Hook
    const {
        items,
        loading,
        hasMore,
        lastElementRef,
        refresh
    } = useInfiniteScroll<SourcingItem>({
        apiEndpoint: '/api/sourcing',
        limit: 12,
        additionalParams: apiParams
    });

    // Operation States
    const [listingConfirmId, setListingConfirmId] = useState<string | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Sync URL when tab changes
    const handleTabChange = (tabId: string) => {
        setActiveTab(tabId);
        setSearchQuery(''); // Optional: clear search on tab switch? better UX might be keeping it. Let's clear to avoid confusion.
        const params = new URLSearchParams(searchParams?.toString());
        params.set('tab', tabId);
        router.push(`/admin/sourcing?${params.toString()}`);
    };

    // Update fetchItems references to 'refresh()'
    // Since refresh() is stable, we can pass it or call it after actions.

    const handleUpdateStatus = async (id: string, newStatus: string) => {
        try {
            const res = await fetch(`/api/sourcing/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });

            if (res.ok) {
                // Optimistic update locally to avoid full refresh flicker
                // Actually the hook puts items in state, we CAN update that state if we exposed setItems from hook
                // ideally we just refresh() or update local list.
                // For now, let's call refresh() to be safe and consistent with server state
                // For now, let's call refresh() to be safe and consistent with server state
                refresh();
                fetchStats();
            } else {
                alert('更新失敗');
            }
        } catch (e) {
            alert('更新失敗');
        }
    };

    const handleConvert = (id: string) => {
        setListingConfirmId(id);
    };

    const processListing = async () => {
        if (!listingConfirmId) return;

        setIsConverting(true);
        try {
            console.log('Sending POST request to /api/sourcing/' + listingConfirmId + '/convert');
            const res = await fetch(`/api/sourcing/${listingConfirmId}/convert`, { method: 'POST' });
            console.log('Response status:', res.status);
            if (res.ok) {
                alert('上架成功！已新增至商品管理。');
                setListingConfirmId(null);
                refresh();
                fetchStats();
            } else {
                const err = await res.json();
                console.error('Convert failed:', err);
                alert('轉換失敗: ' + err.error);
                setListingConfirmId(null);
            }
        } catch (e) {
            console.error(e);
            alert('轉換失敗');
            setListingConfirmId(null);
        } finally {
            setIsConverting(false);
        }
    };

    const handleDelete = (id: string) => {
        setDeleteConfirmId(id);
    };

    const processDelete = async () => {
        if (!deleteConfirmId) return;
        setIsDeleting(true);
        try {
            const res = await fetch(`/api/sourcing/${deleteConfirmId}`, { method: 'DELETE' });
            if (res.ok) {
                refresh();
                fetchStats();
                setDeleteConfirmId(null);
            } else {
                alert('刪除失敗');
            }
        } catch (e) {
            alert('刪除失敗');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleDownload = async (url: string, name: string) => {
        if (!url) return;
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const filename = `${name.replace(/\s+/g, '_')}.jpg`;
            const file = new File([blob], filename, { type: blob.type });

            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                try {
                    await navigator.share({
                        files: [file],
                        title: name,
                        text: '商品圖片',
                    });
                    return;
                } catch (shareError) {
                    console.log('Share canceled or failed, falling back to download', shareError);
                }
            }

            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error('Download failed:', error);
            window.open(url, '_blank');
        }
    };

    // Remove client-side filtering logic completely
    // const filteredItems = ... (DELETED)

    // Tabs counts will be inaccurate now unless API returns them.
    // For now, we hide specific counts or show '-' 
    // Or we fetch counts separately.
    // Let's remove counts from tabs UI for this iteration or keep them static/hidden.
    // Proposing: Hide count for now to avoid complexity of multiple count queries.

    const tabs = [
        { id: 'all', label: '全部' },
        { id: 'processing', label: '待處理' },
        { id: 'pending_order', label: '待訂購' },
        { id: 'ordered', label: '已訂購' },
        { id: 'pending_listing', label: '待上架' },
    ];

    // ... (rest of rendering)
    // Replace filteredItems.map with items.map
    // Add ref={lastElementRef} to the last item

    // ...


    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING_ORDER': return { label: '待訂購', color: 'bg-orange-100 text-orange-700' };
            case 'ORDERED': return { label: '已訂購', color: 'bg-blue-100 text-blue-700' };
            case 'PENDING_SHIPMENT': return { label: '待出貨', color: 'bg-purple-100 text-purple-700' };
            case 'ARRIVED': return { label: '已到貨', color: 'bg-indigo-100 text-indigo-700' };
            case 'PENDING_LISTING': return { label: '待上架', color: 'bg-pink-100 text-pink-700' };
            case 'CONVERTED': return { label: '已上架', color: 'bg-green-100 text-green-700' };
            case 'PROCESSING': return { label: '待處理', color: 'bg-yellow-100 text-yellow-700' };
            default: return { label: '新建', color: 'bg-gray-100 text-gray-600' };
        }
    };

    return (
        <div className="min-h-screen bg-[#f6f6f6] font-sans text-[#333]">
            {/* New Full Width Header */}
            <div className="sticky top-0 z-40 bg-white shadow-sm border-b border-gray-200">
                {/* Tabs Container - Scrollable */}
                <div className="flex items-center justify-between px-4 max-w-full overflow-x-auto no-scrollbar">
                    <div className="flex items-stretch h-[60px]">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                className={`relative px-4 md:px-6 flex flex-col justify-center items-center min-w-[80px] md:min-w-[100px] transition-colors ${activeTab === tab.id
                                    ? 'text-[#ee4d2d]'
                                    : 'text-gray-600 hover:text-[#ee4d2d]'
                                    }`}
                            >
                                <span className="text-sm md:text-base font-medium mb-0.5">{tab.label}</span>
                                <span className="text-xs text-gray-500">
                                    {tab.id === 'all'
                                        ? (stats.total || 0)
                                        : (stats[tab.id.toUpperCase()] || 0)}
                                </span>
                                {/* Active Indicator Bar */}
                                {activeTab === tab.id && (
                                    <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#ee4d2d]" />
                                )}
                            </button>
                        ))}
                    </div>

                    <Link
                        href="/admin/sourcing/new"
                        className="ml-4 bg-[#ee4d2d] text-white px-3 py-1.5 md:px-4 md:py-2 rounded shadow-sm hover:bg-[#d73211] text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                        <Plus size={16} />
                        <span className="hidden md:inline">新增選品</span>
                        <span className="md:hidden">新增</span>
                    </Link>
                </div>

                {/* Filter Bar */}
                <div className="p-4 bg-white border-t border-gray-100">
                    <div className="relative max-w-lg mx-auto md:mx-0">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={16} className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="搜尋商品名稱"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:placeholder-gray-300 focus:border-[#ee4d2d] focus:ring-1 focus:ring-[#ee4d2d] sm:text-sm transition duration-150 ease-in-out"
                        />
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-2 md:p-6 pb-20">
                {items.length === 0 && loading ? (
                    <ProductCardSkeletonGrid count={12} />
                ) : items.length === 0 && !loading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded border border-gray-200 border-dashed">
                        <div className="text-gray-300 mb-2"><Search size={48} strokeWidth={1} /></div>
                        <p className="text-gray-500">沒有符合條件的選品</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 md:gap-3">
                        {items.map((item, index) => {
                            const statusArgs = getStatusBadge(item.status);
                            const isLastItem = index === items.length - 1;

                            return (
                                <div
                                    key={item.id}
                                    ref={isLastItem ? lastElementRef : null}
                                    className="bg-white border border-gray-200 rounded-sm hover:border-[#ee4d2d] hover:shadow-md transition-all group flex flex-col relative"
                                >
                                    <div className="aspect-square relative bg-gray-100 overflow-hidden border-b border-gray-100 group-hover:opacity-95 transition-opacity cursor-pointer">
                                        <Link href={`/admin/sourcing/${item.id}?tab=${activeTab}`}>
                                            {item.imageUrl ? (
                                                <ThumbnailImage src={item.imageUrl} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 768px) 100vw, 33vw" />
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-xs text-gray-400">No Image</div>
                                            )}
                                        </Link>

                                        {/* Status Badge */}
                                        <div className={`absolute top-2 right-2 px-1.5 py-0.5 rounded text-[10px] font-bold shadow-sm ${statusArgs.color} pointer-events-none`}>
                                            {statusArgs.label}
                                        </div>
                                    </div>

                                    <div className="p-2.5 flex-1 flex flex-col">
                                        <Link href={`/admin/sourcing/${item.id}?tab=${activeTab}`} className="text-sm text-gray-800 line-clamp-2 min-h-[2.5em] mb-1 hover:text-[#ee4d2d] transition-colors">
                                            {item.name}
                                        </Link>

                                        <div className="mt-auto">
                                            <div className="flex items-baseline gap-1 mb-1">
                                                <span className="text-xs text-[#ee4d2d]">NT$</span>
                                                <span className="text-lg font-medium text-[#ee4d2d]">{item.price.toLocaleString()}</span>
                                            </div>

                                            <div className="flex justify-between items-center text-xs text-gray-500 mt-1 mb-2">
                                                <span>數量: {item.quantity}</span>
                                                {item.vendorUrl ? (
                                                    <a href={item.vendorUrl} target="_blank" className="text-blue-600 hover:underline flex items-center gap-0.5">
                                                        廠商 <ExternalLink size={10} />
                                                    </a>
                                                ) : (
                                                    <span className="truncate max-w-[60px]">{item.vendorName || '-'}</span>
                                                )}
                                            </div>

                                            {/* Workflow Actions */}
                                            <div className="flex gap-1.5 pt-2 border-t border-gray-100">
                                                {item.status === 'CONVERTED' ? (
                                                    <div className="w-full py-1 text-xs text-center border border-green-200 bg-green-50 text-green-700 rounded font-medium">
                                                        已上架
                                                    </div>
                                                ) : (
                                                    <>
                                                        <Link href={`/admin/sourcing/${item.id}?tab=${activeTab}`} className="flex-1 py-1 text-xs text-center border border-gray-200 rounded hover:bg-gray-50 text-gray-600">
                                                            編輯
                                                        </Link>
                                                        {(!item.status || item.status === 'PENDING') && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateStatus(item.id, 'PROCESSING')}
                                                                className="flex-1 py-1 text-xs border border-yellow-200 rounded hover:bg-yellow-50 text-yellow-600 font-medium"
                                                            >
                                                                待處理
                                                            </button>
                                                        )}
                                                        {item.status === 'PROCESSING' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateStatus(item.id, 'PENDING_ORDER')}
                                                                className="flex-1 py-1 text-xs border border-orange-200 rounded hover:bg-orange-50 text-orange-600 font-medium"
                                                            >
                                                                待訂購
                                                            </button>
                                                        )}
                                                        {item.status === 'PENDING_ORDER' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateStatus(item.id, 'ORDERED')}
                                                                className="flex-1 py-1 text-xs border border-blue-200 rounded hover:bg-blue-50 text-blue-600 font-medium"
                                                            >
                                                                已訂購
                                                            </button>
                                                        )}
                                                        {item.status === 'ORDERED' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateStatus(item.id, 'PENDING_LISTING')}
                                                                className="flex-1 py-1 text-xs border border-indigo-200 rounded hover:bg-indigo-50 text-indigo-600 font-medium whitespace-nowrap"
                                                            >
                                                                已到貨
                                                            </button>
                                                        )}
                                                        {item.status === 'PENDING_LISTING' && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleConvert(item.id)}
                                                                className="flex-1 py-1 text-xs border border-green-200 rounded hover:bg-green-50 text-green-600 font-medium"
                                                            >
                                                                上架
                                                            </button>
                                                        )}
                                                    </>
                                                )}

                                                {/* Secondary Actions */}
                                                {item.status !== 'CONVERTED' && (
                                                    <div className="flex gap-1">
                                                        <button type="button" onClick={() => handleDownload(item.imageUrl, item.name)} className="px-1.5 py-1 text-xs border border-gray-200 rounded hover:bg-gray-50 text-gray-400 hover:text-gray-600" title="下載圖片">
                                                            <Download size={12} />
                                                        </button>
                                                        <button type="button" onClick={() => handleDelete(item.id)} className="px-1.5 py-1 text-xs border border-gray-200 rounded hover:bg-red-50 text-gray-400 hover:text-red-500" title="刪除">
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                )}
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

            {/* Listing Confirmation Modal */}
            {listingConfirmId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600">
                                <Check size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">確定上架此商品？</h3>
                            <p className="text-gray-500 text-sm mb-6">
                                將會把此選品轉換為正式商品，並可開始編輯詳細資訊。
                            </p>

                            <div className="flex gap-3 w-full">
                                <button
                                    onClick={() => setListingConfirmId(null)}
                                    disabled={isConverting}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                                >
                                    取消
                                </button>
                                <button
                                    onClick={processListing}
                                    disabled={isConverting}
                                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {isConverting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            <span>上架中...</span>
                                        </>
                                    ) : (
                                        <span>確認上架</span>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-lg shadow-xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                                <Trash2 size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">確定刪除此選品？</h3>
                            <p className="text-gray-500 text-sm mb-6">
                                此操作無法復原，確定要繼續嗎？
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
                                    onClick={processDelete}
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

export default function SourcingPage() {
    return (
        <Suspense fallback={<div className="p-10 text-center text-gray-500">載入中...</div>}>
            <SourcingContent />
        </Suspense>
    );
}
