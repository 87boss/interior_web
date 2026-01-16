'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Search, Plus, Trash2, Edit, FileSpreadsheet, Download, Filter, AlertCircle } from 'lucide-react';

type ShopeeProduct = {
    id: string;
    ps_product_name: string;
    ps_price: number;
    ps_stock: number;
    ps_category: string;
    status: string;
    ps_item_cover_image?: string | null;
};

export default function ShopeeDataPage() {
    const [products, setProducts] = useState<ShopeeProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('all');

    const fetchProducts = async () => {
        try {
            const res = await fetch('/api/shopee/products');
            const data = await res.json();
            setProducts(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleGenerate = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;

        setIsGenerating(true);
        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/shopee/generate', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Generate failed');
            }

            // Trigger Download
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `shopee_upload_filled_${new Date().toISOString().split('T')[0]}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            alert('匯出成功！');
        } catch (error) {
            console.error(error);
            alert(`匯出失敗: ${error instanceof Error ? error.message : String(error)}`);
        } finally {
            setIsGenerating(false);
            e.target.value = '';
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('確定要移除此商品？')) return;
        try {
            const res = await fetch(`/api/shopee/products?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchProducts();
            } else {
                alert('刪除失敗');
            }
        } catch {
            alert('發生錯誤');
        }
    };

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.ps_product_name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTab =
            activeTab === 'all' ? true :
                activeTab === 'draft' ? product.status === 'DRAFT' :
                    activeTab === 'ready' ? product.status === 'READY' : true;

        return matchesSearch && matchesTab;
    });

    const tabs = [
        { id: 'all', label: '全部', count: products.length },
        { id: 'draft', label: '待檢查', count: products.filter(p => p.status === 'DRAFT').length },
        // { id: 'ready', label: '可匯出', count: products.filter(p => p.status === 'READY').length },
    ];

    return (
        <div className="min-h-screen bg-[#f6f6f6] p-4 md:p-6 font-sans text-[#333]">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-xl font-medium text-gray-800">蝦皮批量上架</h1>
                    <p className="text-xs text-gray-500 mt-1">管理與匯出蝦皮格式表格</p>
                </div>
                <div className="flex gap-2">
                    <label className={`bg-[#2673dd] text-white px-4 py-2 rounded shadow-sm hover:bg-[#1f60b8] text-sm flex items-center gap-2 cursor-pointer transition-colors ${isGenerating ? 'opacity-70 pointer-events-none' : ''}`}>
                        {isGenerating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <FileSpreadsheet size={16} />}
                        {isGenerating ? '處理中...' : '匯出 Excel'}
                        <input
                            type="file"
                            accept=".xlsx"
                            className="hidden"
                            onChange={handleGenerate}
                            disabled={isGenerating}
                        />
                    </label>
                </div>
            </div>

            {/* Main Content */}
            <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">

                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors flex gap-2 items-center ${activeTab === tab.id
                                ? 'border-[#ee4d2d] text-[#ee4d2d]'
                                : 'border-transparent text-gray-600 hover:text-[#ee4d2d]'
                                }`}
                        >
                            {tab.label}
                            <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-500">
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Filter Bar */}
                <div className="p-4 bg-white border-b border-gray-100 flex items-center gap-4">
                    <div className="relative flex-1 max-w-lg">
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

                {/* Content */}
                {loading ? (
                    <div className="p-10 text-center text-gray-500">載入中...</div>
                ) : (
                    <div className="p-4 bg-[#f6f6f6]">
                        {filteredProducts.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 bg-white rounded border border-gray-200 border-dashed">
                                <div className="text-gray-300 mb-2"><Search size={48} strokeWidth={1} /></div>
                                <p className="text-gray-500">沒有符合條件的商品</p>
                                <p className="text-xs text-gray-400 mt-1">可從「商品管理」頁面將商品同步至此</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3">
                                {filteredProducts.map(product => (
                                    <div
                                        key={product.id}
                                        className="bg-white border border-gray-200 rounded-sm hover:border-[#ee4d2d] hover:shadow-md transition-all group flex flex-col relative"
                                    >
                                        <div className="aspect-square relative bg-gray-100 overflow-hidden border-b border-gray-100">
                                            {product.ps_item_cover_image ? (
                                                <Image src={product.ps_item_cover_image} alt={product.ps_product_name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" sizes="(max-width: 768px) 100vw, 33vw" />
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-xs text-gray-400">No Image</div>
                                            )}
                                        </div>

                                        <div className="p-2.5 flex-1 flex flex-col">
                                            <Link href={`/admin/shopee/${product.id}`} className="text-sm text-gray-800 line-clamp-2 min-h-[2.5em] mb-1 hover:text-[#ee4d2d] transition-colors">
                                                {product.ps_product_name}
                                            </Link>

                                            <div className="mt-auto">
                                                <div className="flex items-baseline gap-1 mb-1">
                                                    <span className="text-xs text-[#ee4d2d]">NT$</span>
                                                    <span className="text-lg font-medium text-[#ee4d2d]">{product.ps_price.toLocaleString()}</span>
                                                </div>

                                                <div className="flex justify-between items-center text-xs text-gray-500 mt-1 mb-2">
                                                    <div className="flex items-center gap-1">
                                                        <span>ID: {product.ps_category || <span className="text-red-500 font-bold">未設定</span>}</span>
                                                        {!product.ps_category && <AlertCircle size={10} className="text-red-500" />}
                                                    </div>
                                                    <span>庫存: {product.ps_stock}</span>
                                                </div>

                                                {/* Persistent Actions */}
                                                <div className="flex gap-2 pt-2 border-t border-gray-100">
                                                    <Link href={`/admin/shopee/${product.id}`} className="flex-1 py-1 text-xs text-center border border-gray-200 rounded hover:bg-gray-50 text-gray-600">
                                                        編輯
                                                    </Link>
                                                    <button onClick={() => handleDelete(product.id)} className="px-3 py-1 text-xs border border-gray-200 rounded hover:bg-red-50 text-gray-600 hover:text-red-500 flex items-center gap-1">
                                                        <Trash2 size={12} /> 刪除
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800 flex items-start gap-2">
                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                <div>
                    <strong>匯出說明：</strong> 點擊上方「匯出 Excel」按鈕並選擇蝦皮原始模板 (`shopee_mass_upload.xlsx`)，系統將會把列表中的商品資料填入並產生新的 Excel 檔案，您可直接將該檔案上傳至蝦皮賣家中心。
                </div>
            </div>
        </div>
    );
}
