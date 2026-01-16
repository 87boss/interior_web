'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { X, ExternalLink, Plus, Trash2, Camera, Wand2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

import { compressImage } from '@/lib/image-utils';

interface ProductOption {
    name: string;
    price: string;
    stock: string;
}

export default function NewSourcingPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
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

    // File Upload State
    const [files, setFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);

    // AI Analysis State (Left - Product)
    const [analyzingProduct, setAnalyzingProduct] = useState(false);
    const [productScreenshot, setProductScreenshot] = useState<File | null>(null);
    const [productPreview, setProductPreview] = useState<string | null>(null);

    // AI Analysis State (Right - Options)
    const [analyzingOptions, setAnalyzingOptions] = useState(false);
    const [optionScreenshot, setOptionScreenshot] = useState<File | null>(null);
    const [optionPreview, setOptionPreview] = useState<string | null>(null);

    // Options Data
    const [variationName, setVariationName] = useState('規格');
    const [options, setOptions] = useState<ProductOption[]>([]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            const combinedFiles = [...files, ...newFiles].slice(0, 8);
            setFiles(combinedFiles);
            const newPreviews = combinedFiles.map(file => URL.createObjectURL(file));
            setPreviews(newPreviews);
        }
    };

    const removeFile = (index: number) => {
        const newFiles = files.filter((_, i) => i !== index);
        const newPreviews = previews.filter((_, i) => i !== index);
        setFiles(newFiles);
        setPreviews(newPreviews);
    };

    // --- Product Analysis ---
    const handleProductAnalyze = async () => {
        if (!productScreenshot) return alert('請先上傳商品截圖');
        setAnalyzingProduct(true);
        try {
            // Compress Image
            const compressedFile = await compressImage(productScreenshot);

            const fd = new FormData();
            fd.append('screenshot', compressedFile);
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
                    setFiles(prev => [...prev, file].slice(0, 8));
                    setPreviews(prev => [...prev, URL.createObjectURL(file)].slice(0, 8));
                } catch (e) {
                    console.error("Image processing error", e);
                }
            }
            alert('商品資料分析完成！');
        } catch (e: any) {
            console.error(e);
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
            // Compress Image
            const compressedFile = await compressImage(optionScreenshot);

            const fd = new FormData();
            fd.append('screenshot', compressedFile);
            const res = await fetch('/api/analyze-options', { method: 'POST', body: fd });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            if (data.variationName) setVariationName(data.variationName);
            if (Array.isArray(data.options)) {
                // Map AI result using formData.price as fallback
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
                // Replacing based on AI analysis
                setOptions(newOptions.slice(0, 20)); // Limit 20
            }
            alert(`規格分析完成！找到 ${data.options?.length || 0} 個選項`);
        } catch (e: any) {
            console.error(e);
            alert('分析失敗: ' + e.message);
        } finally {
            setAnalyzingOptions(false);
        }
    };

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

    // --- Submit ---
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const uploadedUrls: string[] = [];
            for (const file of files) {
                const filename = `sourcing/${Date.now()}_${file.name.replace(/\s/g, "_")}`;
                
                const { data, error } = await supabase.storage
                    .from('sourcing')
                    .upload(filename, file);

                if (error) throw error;

                const { data: { publicUrl } } = supabase.storage
                    .from('sourcing')
                    .getPublicUrl(filename);
                
                uploadedUrls.push(publicUrl);
            }

            const payload = {
                ...formData,
                imageUrl: uploadedUrls[0] || '',
                images: JSON.stringify(uploadedUrls),
                productOptions: JSON.stringify({ variationName, options }), // Save options Structure
            };

            const res = await fetch('/api/sourcing', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                alert('選品儲存成功！');
                router.push('/admin/sourcing');
                router.refresh();
            } else {
                throw new Error('API Error');
            }
        } catch (e: any) {
            alert('儲存失敗: ' + e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-[1600px] mx-auto pb-20 px-4">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">新增選品 (待訂商品)</h1>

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
                                <Image src={productPreview} alt="Product Preview" fill className="object-contain" />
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
                            <label className="block text-sm font-medium text-gray-700 mb-2">商品圖片 (最多8張)</label>
                            <div className="flex gap-2">
                                {previews.map((src, index) => (
                                    <div key={index} className="relative w-20 h-20 bg-gray-100 rounded-md overflow-hidden border border-gray-200 group">
                                        <Image src={src} alt={`Preview ${index}`} fill className="object-cover" />
                                        <button type="button" onClick={() => removeFile(index)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                                    </div>
                                ))}
                                {files.length < 8 && (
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
                                        <option value="書籍">書籍</option>
                                        <option value="文具">文具</option>
                                        <option value="3C">3C</option>
                                        <option value="生活">生活</option>
                                        <option value="漫畫">漫畫</option>
                                        <option value="雜誌">雜誌</option>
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

                    {/* Save Button (Left Column Bottom) */}
                    <div className="flex flex-col gap-3 pt-4">
                        <button type="submit" disabled={loading} className="w-full bg-[#004d35] text-white py-3 rounded-lg font-bold shadow-sm hover:bg-[#003826] hover:shadow-md transition-all disabled:opacity-70">
                            {loading ? '儲存中...' : '確認新增'}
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
                                <Image src={optionPreview} alt="Option Preview" fill className="object-contain" />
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
                    </div>
                </div>

            </form>
        </div>
    );
}

