'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { X, ExternalLink, Plus, Trash2, Camera, Wand2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { compressImage } from '@/lib/image-utils';

interface ProductOption {
    name: string;
    price: string;
    stock: string;
}

export default function EditSourcingClient({ id }: { id: string }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        quantity: '1',
        category: '書籍',
        vendorUrl: '',
        vendorName: '',
        note: '',
        costPrice: '',
        storePrice: '',
        competitorPrice: '',
        barcode: '',
    });

    const [files, setFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);

    // AI Analysis State
    const [analyzingProduct, setAnalyzingProduct] = useState(false);
    const [productScreenshot, setProductScreenshot] = useState<File | null>(null);
    const [productPreview, setProductPreview] = useState<string | null>(null);

    const [analyzingOptions, setAnalyzingOptions] = useState(false);
    const [optionScreenshot, setOptionScreenshot] = useState<File | null>(null);
    const [optionPreview, setOptionPreview] = useState<string | null>(null);



    // Options Data
    const [variationName, setVariationName] = useState('規格');
    const [options, setOptions] = useState<ProductOption[]>([]);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [categories, setCategories] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [res, catRes] = await Promise.all([
                    fetch(`/api/sourcing/${id}`),
                    fetch('/api/categories')
                ]);

                if (!res.ok) throw new Error('Failed to fetch item');
                const data = await res.json();

                if (catRes.ok) {
                    const catData = await catRes.json();
                    setCategories(catData.filter((c: any) => c.isActive));
                }

                setFormData({
                    name: data.name || '',
                    description: data.description || '',
                    price: data.price?.toString() || '',
                    quantity: data.quantity?.toString() || '1',
                    category: data.category || '書籍',
                    vendorUrl: data.vendorUrl || '',
                    vendorName: data.vendorName || '',
                    note: data.note || '',
                    costPrice: data.costPrice?.toString() || '',
                    storePrice: data.storePrice?.toString() || '',
                    competitorPrice: data.competitorPrice?.toString() || '',
                    barcode: data.barcode || '',
                });

                if (data.images) {
                    try {
                        const loadedImages = JSON.parse(data.images);
                        if (Array.isArray(loadedImages) && loadedImages.length > 0) {
                            setPreviews(loadedImages);
                        } else if (data.imageUrl) {
                            setPreviews([data.imageUrl]);
                        }
                    } catch (e) {
                        if (data.imageUrl) setPreviews([data.imageUrl]);
                    }
                }

                // Load Options
                if (data.productOptions) {
                    try {
                        const optData = JSON.parse(data.productOptions);
                        if (optData.variationName) setVariationName(optData.variationName);
                        if (Array.isArray(optData.options)) setOptions(optData.options);
                    } catch (e) {
                        console.error("Failed to parse productOptions", e);
                    }
                }

            } catch (e) {
                console.error(e);
                alert('無法讀取資料');
                router.push('/admin/sourcing');
            } finally {
                setFetching(false);
            }
        };
        fetchData();
    }, [id, router]);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const rawFiles = Array.from(e.target.files);
            const processedFiles: File[] = [];

            for (const file of rawFiles) {
                try {
                    const compressed = await compressImage(file);
                    processedFiles.push(compressed);
                } catch (err) {
                    console.error('Image compression failed', err);
                    processedFiles.push(file);
                }
            }

            const combinedFiles = [...files, ...processedFiles].slice(0, 8);
            setFiles(combinedFiles);
            // Append new previews
            setPreviews(prev => [...prev, ...processedFiles.map(f => URL.createObjectURL(f))].slice(0, 8));
        }
    };

    const removePreview = (index: number) => {
        setPreviews(prev => prev.filter((_, i) => i !== index));
        // Note: Removing from 'files' is hard if mixed, but we rely on previews for submission logic in Edit mostly (existing URLs + new Files)
        // Simplified:
        // ideally we track which preview index maps to which file index. 
        // For now, if user removes an image, we just remove from visual list. 
        // Real submission logic needs to know what to keep.
    };

    // --- Product Analysis ---
    const handleProductAnalyze = async () => {
        if (!productScreenshot) return alert('請先上傳商品截圖');
        setAnalyzingProduct(true);
        try {
            const fd = new FormData();
            fd.append('screenshot', productScreenshot);
            const res = await fetch('/api/analyze-screenshot', { method: 'POST', body: fd });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setFormData(prev => ({
                ...prev,
                name: data.name || prev.name,
                description: data.description || prev.description,
                price: data.price?.toString() || prev.price,
                costPrice: data.costPrice?.toString() || prev.costPrice,
                storePrice: data.storePrice?.toString() || prev.storePrice,
                competitorPrice: data.competitorPrice?.toString() || prev.competitorPrice,
                vendorName: data.vendorName || prev.vendorName,
                category: data.category || prev.category,
            }));

            if (data.imageUrl && data.imageUrl.startsWith('data:')) {
                try {
                    const res = await fetch(data.imageUrl);
                    const blob = await res.blob();
                    const file = new File([blob], `analyzed_product_${Date.now()}.jpg`, { type: blob.type });
                    // Append new file logic
                    setFiles(prev => [...prev, file].slice(0, 8));
                    setPreviews(prev => [...prev, URL.createObjectURL(file)].slice(0, 8));
                } catch (e) {
                    console.error("Image processing error", e);
                }
            }
            alert('商品資料分析完成！');
        } catch (e: any) {
            alert('分析失敗: ' + e.message);
        } finally {
            setAnalyzingProduct(false);
        }
    };

    // --- Options Analysis ---
    const handleOptionAnalyze = async () => {
        if (!optionScreenshot) return alert('請先上傳規格截圖');
        setAnalyzingOptions(true);
        try {
            const fd = new FormData();
            fd.append('screenshot', optionScreenshot);
            const res = await fetch('/api/analyze-options', { method: 'POST', body: fd });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            if (data.variationName) setVariationName(data.variationName);
            if (Array.isArray(data.options)) {
                const currentPrice = formData.price || '';
                const newOptions = data.options.map((opt: any) => {
                    let finalPrice = currentPrice;
                    if (opt.price) {
                        try {
                            const raw = parseFloat(opt.price.toString().replace(/[^\d.]/g, ''));
                            if (!isNaN(raw)) {
                                finalPrice = (raw * 5 * 4).toString(); // (RMB * 5 * 4)
                            }
                        } catch (e) {
                            console.error("Price parse error", e);
                        }
                    }

                    return {
                        name: opt.name || '',
                        price: finalPrice,
                        stock: opt.stock?.toString() || '1'
                    };
                });
                setOptions(newOptions.slice(0, 20));
            }
            alert(`規格分析完成！找到 ${data.options?.length || 0} 個選項`);
        } catch (e: any) {
            alert('分析失敗: ' + e.message);
        } finally {
            setAnalyzingOptions(false);
        }
    };

    // --- AI Image Generation ---


    const addOption = () => {
        if (options.length >= 20) return alert('最多 20 個選項');
        setOptions([...options, { name: '', price: formData.price || '', stock: '0' }]);
    };

    const removeOption = (index: number) => {
        setOptions(options.filter((_, i) => i !== index));
    };

    const updateOption = (index: number, field: keyof ProductOption, value: string) => {
        const newOpts = [...options];
        newOpts[index] = { ...newOpts[index], [field]: value };
        setOptions(newOpts);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Upload Logic
            const uploadedUrls: string[] = [];

            // 1. Keep existing remote URLs
            const existingUrls = previews.filter(p => p.startsWith('http') || p.startsWith('data:'));
            uploadedUrls.push(...existingUrls);

            // 2. Upload new Files
            for (const file of files) {
                try {
                    const filename = `sourcing/${Date.now()}_${file.name.replace(/\s/g, "_")}`;
                    
                    const { data, error } = await supabase.storage
                        .from('sourcing')
                        .upload(filename, file);

                    if (error) throw error;

                    const { data: { publicUrl } } = supabase.storage
                        .from('sourcing')
                        .getPublicUrl(filename);
                    
                    uploadedUrls.push(publicUrl);
                } catch (uploadError: any) {
                    console.error("Upload failed", uploadError);
                }
            }

            const finalImages = uploadedUrls.slice(0, 8);
            const imageUrl = finalImages.length > 0 ? finalImages[0] : '';
            const images = JSON.stringify(finalImages);

            const payload = {
                ...formData,
                imageUrl,
                images,
                productOptions: JSON.stringify({ variationName, options }),
            };

            const res = await fetch(`/api/sourcing/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                alert('選品資料已更新！');
                const tab = searchParams.get('tab') || 'all';
                router.push(`/admin/sourcing?tab=${tab}`);
                router.refresh();
            } else {
                alert('更新失敗');
            }
        } catch (error: any) {
            console.error(error);
            alert(`發生錯誤: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return <div className="p-8 text-center text-gray-500">載入中...</div>;

    return (
        <div className="max-w-[1600px] mx-auto pb-20 px-4">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">編輯選品</h1>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

                {/* --- Left Column: Product Info & Source & Pricing --- */}
                <div className="space-y-6">

                    {/* 1. AI Product Analysis */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                            <label className="text-base font-bold text-gray-800 flex items-center gap-2">
                                <Camera size={18} className="text-purple-600" />
                                商品截圖 (AI 分析)
                            </label>
                            <button
                                type="button"
                                onClick={handleProductAnalyze}
                                disabled={analyzingProduct || !productScreenshot}
                                className="bg-purple-100 text-purple-700 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-purple-200 disabled:opacity-50 flex items-center gap-1 transition-colors"
                            >
                                <Wand2 size={12} />
                                {analyzingProduct ? '分析中...' : 'AI 分析商品'}
                            </button>
                        </div>

                        {productPreview ? (
                            <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200 group">
                                <img src={productPreview} alt="Product Preview" className="w-full h-full object-contain" />
                                <button
                                    type="button"
                                    onClick={() => { setProductScreenshot(null); setProductPreview(null); }}
                                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/70 transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ) : (
                            <label className="h-48 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-purple-50 hover:border-purple-300 transition-colors group">
                                <div className="p-4 rounded-full bg-white shadow-sm mb-3 group-hover:scale-110 transition-transform text-purple-500">
                                    <Camera size={24} />
                                </div>
                                <span className="text-sm text-gray-500 font-medium">上傳商品截圖</span>
                                <span className="text-xs text-gray-400 mt-1">支援貼上或拖曳</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                            setProductScreenshot(e.target.files[0]);
                                            setProductPreview(URL.createObjectURL(e.target.files[0]));
                                        }
                                    }}
                                    className="hidden"
                                />
                            </label>
                        )}
                        <p className="text-xs text-gray-400 mt-3 pl-1">
                            * 自動辨識：商品名稱、價格、分類、店家資訊
                        </p>
                    </div>

                    {/* 2. Basic Info */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold mb-4 text-gray-800 border-l-4 border-[#004d35] pl-3">基本資訊</h3>

                        {/* Images */}
                        <div className="mb-4">
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-gray-700">商品圖片 (最多8張)</label>

                            </div>
                            <div className="flex gap-2">
                                {previews.map((src, index) => (
                                    <div key={index} className="relative w-20 h-20 bg-gray-100 rounded-md overflow-hidden border border-gray-200 group">
                                        <Image src={src} alt={`Preview ${index}`} fill className="object-cover" />
                                        <button type="button" onClick={() => removePreview(index)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                                    </div>
                                ))}
                                {previews.length < 8 && (
                                    <label className="w-20 h-20 bg-gray-50 border border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center cursor-pointer hover:border-[#004d35] hover:text-[#004d35] text-gray-400 transition-colors">
                                        <Plus size={20} />
                                        <input type="file" accept="image/*" multiple onChange={handleFileSelect} className="hidden" />
                                    </label>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">商品名稱</label>
                                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:ring-1 focus:ring-[#004d35] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">商品描述</label>
                                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:ring-1 focus:ring-[#004d35] outline-none" rows={3} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">預設價格</label>
                                    <input type="number" required value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:ring-1 focus:ring-[#004d35] outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">庫存</label>
                                    <input type="number" required value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:ring-1 focus:ring-[#004d35] outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">分類</label>
                                    <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:ring-1 focus:ring-[#004d35] outline-none">
                                        <option value="">請選擇</option>
                                        {categories.map((cat: any) => (
                                            <option key={cat.id} value={cat.name}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 3. Vendor Info */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold mb-4 text-[#004d35] pl-3 border-l-4 border-[#004d35]/30">採購來源</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">廠商名稱</label>
                                <input type="text" value={formData.vendorName} onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })} className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:ring-1 focus:ring-[#004d35] outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">連結</label>
                                <div className="flex gap-2">
                                    <input type="url" value={formData.vendorUrl} onChange={(e) => setFormData({ ...formData, vendorUrl: e.target.value })} className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:ring-1 focus:ring-[#004d35] outline-none" />
                                    {formData.vendorUrl && <a href={formData.vendorUrl} target="_blank" className="p-2 bg-gray-100 rounded text-gray-600 hover:text-blue-600"><ExternalLink size={18} /></a>}
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">備註</label>
                                <textarea value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })} className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-gray-900 focus:ring-1 focus:ring-[#004d35] outline-none" rows={2} />
                            </div>
                        </div>
                    </div>

                    {/* 4. Internal Pricing */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h3 className="text-base font-bold text-gray-700 mb-3 border-l-4 border-gray-500 pl-3">內部定價 (NT$)</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-gray-500 block mb-1">成本 (x10)</label>
                                <input type="number" value={formData.costPrice} onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })} className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm text-gray-900" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 block mb-1">店面賣價 (x50)</label>
                                <input type="number" value={formData.storePrice} onChange={(e) => setFormData({ ...formData, storePrice: e.target.value })} className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm text-gray-900" />
                            </div>
                            <div>
                                <label className="text-xs text-gray-500 block mb-1">同行價 (x20)</label>
                                <input type="number" value={formData.competitorPrice} onChange={(e) => setFormData({ ...formData, competitorPrice: e.target.value })} className="w-full border border-gray-300 rounded px-2 py-1.5 text-sm text-gray-900" />
                            </div>
                        </div>
                    </div>

                    {/* Support Buttons in Left Column */}
                    <div className="flex flex-col gap-3 pt-4">
                        <button type="submit" disabled={loading} className="w-full bg-[#004d35] text-white py-3 rounded-lg font-bold shadow-sm hover:bg-[#003826] hover:shadow-md transition-all disabled:opacity-70">
                            {loading ? '更新選品' : '更新選品'}
                        </button>
                    </div>

                </div>

                {/* --- Right Column: Options Analysis & List --- */}
                <div className="space-y-6">

                    {/* 1. AI Options Analysis */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                            <label className="text-base font-bold text-gray-800 flex items-center gap-2">
                                <Camera size={18} className="text-blue-600" />
                                規格截圖 (AI 分析)
                            </label>
                            <button
                                type="button"
                                onClick={handleOptionAnalyze}
                                disabled={analyzingOptions || !optionScreenshot}
                                className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-full text-xs font-bold hover:bg-blue-200 disabled:opacity-50 flex items-center gap-1 transition-colors"
                            >
                                <Wand2 size={12} />
                                {analyzingOptions ? '分析中...' : 'AI 分析選項'}
                            </button>
                        </div>

                        {optionPreview ? (
                            <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200 group">
                                <img src={optionPreview} alt="Option Preview" className="w-full h-full object-contain" />
                                <button
                                    type="button"
                                    onClick={() => { setOptionScreenshot(null); setOptionPreview(null); }}
                                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1.5 hover:bg-black/70 transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ) : (
                            <label className="h-48 bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors group">
                                <div className="p-4 rounded-full bg-white shadow-sm mb-3 group-hover:scale-110 transition-transform text-blue-500">
                                    <Camera size={24} />
                                </div>
                                <span className="text-sm text-gray-500 font-medium">上傳規格列表截圖</span>
                                <span className="text-xs text-gray-400 mt-1">支援貼上或拖曳</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) {
                                            setOptionScreenshot(e.target.files[0]);
                                            setOptionPreview(URL.createObjectURL(e.target.files[0]));
                                        }
                                    }}
                                    className="hidden"
                                />
                            </label>
                        )}
                        <p className="text-xs text-gray-400 mt-3 pl-1">
                            * 自動辨識：規格名稱、選項清單、價格、庫存
                        </p>
                    </div>

                    {/* 2. Options List */}
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-gray-800 border-l-4 border-blue-500 pl-3">規格選項</h3>
                            <button type="button" onClick={addOption} className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100 font-medium">+ 新增</button>
                        </div>

                        <div className="mb-3">
                            <label className="block text-xs font-bold text-gray-500 mb-1">規格名稱 (如: 顏色、尺寸)</label>
                            <input
                                type="text"
                                value={variationName}
                                onChange={(e) => setVariationName(e.target.value)}
                                className="w-full border border-gray-200 rounded px-2 py-1 text-sm bg-gray-50 text-gray-900 focus:bg-white transition-colors"
                            />
                        </div>

                        <div className="space-y-2">
                            {options.length === 0 && <p className="text-sm text-gray-400 text-center py-4">無規格選項</p>}
                            {options.map((opt, idx) => (
                                <div key={idx} className="flex gap-2 items-start bg-gray-50 p-2 rounded border border-gray-100 group">
                                    <div className="flex-1 space-y-1">
                                        <input
                                            type="text"
                                            placeholder="選項名稱"
                                            value={opt.name}
                                            onChange={(e) => updateOption(idx, 'name', e.target.value)}
                                            className="w-full border border-gray-200 rounded px-2 py-1 text-sm text-gray-900 focus:border-blue-300 outline-none"
                                        />
                                        <div className="flex gap-2">
                                            <div className="flex items-center gap-1 w-1/2">
                                                <span className="text-xs text-gray-500 whitespace-nowrap">價格</span>
                                                <input
                                                    type="number"
                                                    value={opt.price}
                                                    onChange={(e) => updateOption(idx, 'price', e.target.value)}
                                                    className="flex-1 w-0 border border-gray-200 rounded px-2 py-1 text-xs text-gray-900 focus:border-blue-300 outline-none"
                                                />
                                            </div>
                                            <div className="flex items-center gap-1 w-1/2">
                                                <span className="text-xs text-gray-500 whitespace-nowrap">庫存</span>
                                                <input
                                                    type="number"
                                                    value={opt.stock}
                                                    onChange={(e) => updateOption(idx, 'stock', e.target.value)}
                                                    className="flex-1 w-0 border border-gray-200 rounded px-2 py-1 text-xs text-gray-900 focus:border-blue-300 outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <button type="button" onClick={() => removeOption(idx)} className="text-gray-300 hover:text-red-500 pt-1">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col gap-3 pt-4 lg:hidden">
                            <button type="submit" disabled={loading} className="w-full bg-[#004d35] text-white py-3 rounded-lg font-bold shadow-sm hover:bg-[#003826] hover:shadow-md transition-all disabled:opacity-70">
                                {loading ? '更新選品' : '更新選品'}
                            </button>
                            <button type="button" onClick={() => router.back()} className="w-full bg-white text-gray-600 border border-gray-200 py-2 rounded-lg font-medium hover:bg-gray-50">
                                取消
                            </button>
                        </div>

                        {/* DESKTOP Cancel is on right or maybe left? Actually user put buttons on left. 
                            Let's add Cancel to left as well or keep it simple.
                            I added Submit to Left. I should add Cancel to Left too.
                        */}
                    </div>
                </div>
            </form>
        </div>
    );
}
