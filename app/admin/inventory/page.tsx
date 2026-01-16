'use client';
import { useEffect, useState } from 'react';
import { Package, AlertTriangle, Search, Filter, ChevronDown, ChevronRight, CornerDownRight } from 'lucide-react';
import Image from 'next/image';

export default function InventoryDashboard() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

    useEffect(() => {
        fetch('/api/products').then(res => res.json()).then(data => {
            setProducts(data);
            setLoading(false);
        });
    }, []);

    // Inventory Logic
    const LOW_STOCK_THRESHOLD = 5;
    const lowStockItems = products.filter(p => p.stock <= LOW_STOCK_THRESHOLD);
    const totalStockValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    const toggleExpand = (id: string) => {
        const newExpanded = new Set(expandedRows);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedRows(newExpanded);
    };

    const parseOptions = (jsonString: string) => {
        try {
            const data = JSON.parse(jsonString || '{}');
            return data.options || [];
        } catch (e) {
            return [];
        }
    };

    return (
        <div className="min-h-screen bg-[#f6f6f6] p-6 text-[#333]">
            <h1 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
                <Package className="text-indigo-500" /> 庫存管理系統
            </h1>

            {/* Insight Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="bg-red-100 p-4 rounded-full text-red-600">
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <div className="text-gray-500 text-sm">低庫存警示 (主商品)</div>
                        <div className="text-2xl font-bold text-red-600">{lowStockItems.length} 項</div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm mb-1">庫存總項目</div>
                    <div className="text-2xl font-bold text-gray-900">{products.length} SKU</div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm mb-1">庫存總市值 (售價)</div>
                    <div className="text-2xl font-bold text-gray-900">NT$ {totalStockValue.toLocaleString()}</div>
                </div>
            </div>

            {/* Main Inventory Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h2 className="font-bold text-gray-800">即時庫存列表</h2>
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="搜尋商品..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-500 font-medium">
                            <tr>
                                <th className="w-10 px-4 py-3"></th>
                                <th className="px-6 py-3">商品名稱</th>
                                <th className="px-6 py-3 text-right">現有庫存 (總量)</th>
                                <th className="px-6 py-3 text-right">售價</th>
                                <th className="px-6 py-3">狀態</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredProducts.map(product => {
                                const isLowStock = product.stock <= LOW_STOCK_THRESHOLD;
                                const options = parseOptions(product.productOptions);
                                const hasOptions = options.length > 0;
                                const isExpanded = expandedRows.has(product.id);

                                return (
                                    <>
                                        {/* Main Row */}
                                        <tr
                                            key={product.id}
                                            className={`hover:bg-gray-50 cursor-pointer ${isExpanded ? 'bg-gray-50' : ''}`}
                                            onClick={() => hasOptions && toggleExpand(product.id)}
                                        >
                                            <td className="px-4 py-4 text-center">
                                                {hasOptions && (
                                                    <button className="text-gray-400 hover:text-indigo-600 transition-colors">
                                                        {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                                    </button>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gray-100 rounded relative overflow-hidden flex-shrink-0 border border-gray-200">
                                                        {product.imageUrl && <Image src={product.imageUrl} fill className="object-cover" alt={product.name} />}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-800">{product.name}</div>
                                                        {hasOptions && <div className="text-xs text-gray-500">{options.length} 種規格</div>}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className={`font-bold ${isLowStock ? 'text-red-600' : 'text-gray-800'}`}>
                                                    {product.stock}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right text-gray-600">NT$ {product.price}</td>
                                            <td className="px-6 py-4">
                                                {isLowStock ? (
                                                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">
                                                        <AlertTriangle size={10} /> 補貨建議
                                                    </span>
                                                ) : (
                                                    <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">
                                                        庫存充足
                                                    </span>
                                                )}
                                            </td>
                                        </tr>

                                        {/* Expanded Options Row */}
                                        {isExpanded && hasOptions && (
                                            <tr className="bg-gray-50/50">
                                                <td colSpan={5} className="p-0 border-b border-gray-200">
                                                    <div className="pl-20 pr-6 py-4 bg-[#fcfcfc] shadow-inner">
                                                        <div className="flex items-center gap-2 mb-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                            <CornerDownRight size={14} />
                                                            規格庫存明細
                                                        </div>
                                                        <div className="border rounded bg-white overflow-hidden">
                                                            <table className="w-full text-xs">
                                                                <thead className="bg-gray-50 text-gray-500 border-b">
                                                                    <tr>
                                                                        <th className="px-4 py-2 text-left">規格名稱</th>
                                                                        <th className="px-4 py-2 text-right">庫存數量</th>
                                                                        <th className="px-4 py-2 text-right">價格變動</th>
                                                                        <th className="px-4 py-2 text-center">狀態</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-gray-100">
                                                                    {options.map((opt: any, idx: number) => {
                                                                        const stock = parseInt(opt.stock || '0');
                                                                        const isOptLow = stock <= LOW_STOCK_THRESHOLD;
                                                                        return (
                                                                            <tr key={idx} className="hover:bg-gray-50">
                                                                                <td className="px-4 py-2 font-medium text-gray-700">{opt.name}</td>
                                                                                <td className="px-4 py-2 text-right font-bold">
                                                                                    {stock}
                                                                                </td>
                                                                                <td className="px-4 py-2 text-right text-gray-500">
                                                                                    {opt.price ? `NT$ ${opt.price}` : '-'}
                                                                                </td>
                                                                                <td className="px-4 py-2 text-center">
                                                                                    {isOptLow ? (
                                                                                        <span className="text-red-500 font-bold">低庫存</span>
                                                                                    ) : (
                                                                                        <span className="text-green-500">正常</span>
                                                                                    )}
                                                                                </td>
                                                                            </tr>
                                                                        );
                                                                    })}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
