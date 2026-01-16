'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function EditShopeeProductPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState<any>({});
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingField, setUploadingField] = useState<string | null>(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const res = await fetch(`/api/shopee/products`);
                if (!res.ok) throw new Error('Failed');
                const data = await res.json();
                const found = data.find((p: any) => p.id === id);
                if (found) {
                    // Apply Defaults for Logistics if missing
                    const defaults = {
                        channel_id_30001: '開啟',
                        channel_id_30005: '開啟',
                        channel_id_30006: '開啟',
                        channel_id_30015: '開啟',
                    };
                    setFormData({ ...defaults, ...found });
                }
                else alert('Product not found');
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        let value: any = e.target.value;
        if (e.target.type === 'number') {
            value = value === '' ? null : parseFloat(value);
        }
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch('/api/shopee/products', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (res.ok) {
                alert('儲存成功');
                router.push('/admin/shopee');
            } else {
                alert(`儲存失敗: ${data.error || '未知錯誤'}`);
            }
        } catch (e) {
            console.error(e);
            alert(`發生錯誤: ${e instanceof Error ? e.message : String(e)}`);
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-center"><span className="animate-spin inline-block mr-2">⏳</span>載入中...</div>;

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
        if (!e.target.files?.[0]) return;

        const file = e.target.files[0];
        setUploadingField(field);

        try {
            const filename = `shopee_drafts/${Date.now()}_${file.name.replace(/\s/g, "_")}`;
            
            const { data, error } = await supabase.storage
                .from('shopee_drafts')
                .upload(filename, file);

            if (error) throw error;

            const { data: { publicUrl } } = supabase.storage
                .from('shopee_drafts')
                .getPublicUrl(filename);
            
            const url = publicUrl;

            setFormData((prev: any) => ({ ...prev, [field]: url }));
        } catch (error) {
            console.error('Upload failed', error);
            alert('圖片上傳失敗');
        } finally {
            setUploadingField(null);
        }
    };

    const renderImageInput = (field: string, label: string) => (
        <div>
            <label className="block text-sm font-bold mb-1 text-gray-700">{label}</label>
            <div className="flex gap-2">
                <input
                    name={field}
                    value={formData[field] || ''}
                    onChange={handleChange}
                    className="w-full p-2 border border-gray-300 rounded text-gray-900 text-sm"
                    placeholder="https://..."
                />
                <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded border border-gray-300 flex items-center justify-center min-w-[40px]">
                    {uploadingField === field ? (
                        <span className="animate-spin">⌛</span>
                    ) : (
                        <span>📷</span>
                    )}
                    <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, field)}
                        disabled={uploadingField === field}
                    />
                </label>
            </div>
            {formData[field] && (
                <img src={formData[field]} alt={label} className="mt-2 h-32 w-full object-cover rounded border bg-gray-50" />
            )}
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto py-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">編輯蝦皮商品資料</h1>
                <Link href="/admin/shopee" className="text-gray-600 hover:text-gray-900 font-bold">
                    返回列表
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold mb-1 text-gray-800">商品名稱 (ps_product_name)</label>
                        <input
                            name="ps_product_name"
                            value={formData.ps_product_name || ''}
                            onChange={handleChange}
                            className="w-full p-2 border border-gray-400 rounded text-gray-900 font-medium"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-1 text-gray-800">分類ID (ps_category)</label>
                        <input
                            name="ps_category"
                            value={formData.ps_category || ''}
                            onChange={handleChange}
                            className="w-full p-2 border border-gray-400 rounded text-gray-900"
                            placeholder="e.g. 123456"
                        />
                        <p className="text-xs text-gray-600 mt-1 font-medium">請填入蝦皮分類代碼，而非文字。</p>
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-1 text-gray-800">價格 (ps_price)</label>
                        <input
                            type="number"
                            name="ps_price"
                            value={formData.ps_price || 0}
                            onChange={handleChange}
                            className="w-full p-2 border border-gray-400 rounded text-gray-900 font-bold"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-1 text-gray-800">庫存 (ps_stock)</label>
                        <input
                            type="number"
                            name="ps_stock"
                            value={formData.ps_stock || 0}
                            onChange={handleChange}
                            className="w-full p-2 border border-gray-400 rounded text-gray-900"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold mb-1 text-gray-800">備貨天數 (ps_product_pre_order_dts)</label>
                        <input
                            type="number"
                            name="ps_product_pre_order_dts"
                            value={formData.ps_product_pre_order_dts || ''}
                            onChange={handleChange}
                            placeholder="現貨留空"
                            className="w-full p-2 border border-gray-400 rounded text-gray-900"
                        />
                    </div>
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm font-bold mb-1 text-gray-800">商品描述 (ps_product_description)</label>
                    <textarea
                        name="ps_product_description"
                        value={formData.ps_product_description || ''}
                        onChange={handleChange}
                        rows={6}
                        className="w-full p-2 border border-gray-400 rounded text-gray-900"
                    />
                </div>

                {/* Extended Info: Images */}
                <div className="border-t pt-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">商品圖片</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Cover Image */}
                        {renderImageInput('ps_item_cover_image', '封面圖片 (ps_item_cover_image)')}

                        {/* Images 1-8 */}
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                            <div key={num}>
                                {renderImageInput(`ps_item_image_${num}`, `圖片 ${num} (ps_item_image_${num})`)}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Extended Info: Variations */}
                <div className="border-t pt-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">商品規格 (Variations)</h2>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-1 text-gray-800">
                                    主商品貨號 (et_title_variation_integration_no)
                                    <span className="text-red-500 ml-1">*有變體時必填</span>
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        name="et_title_variation_integration_no"
                                        value={formData.et_title_variation_integration_no || ''}
                                        onChange={handleChange}
                                        className="w-full p-2 border border-gray-400 rounded text-gray-900"
                                        placeholder="自行定義，例如：TSHIRT-001"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, et_title_variation_integration_no: id })}
                                        className="px-3 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-sm whitespace-nowrap font-bold"
                                        title="使用系統 ID 自動填入"
                                    >
                                        自動產生
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">用於將多個規格 (如紅/藍、S/M) 串連為同一個商品。</p>
                            </div>
                        </div>

                        {/* Tier 1 */}
                        <div className="p-4 bg-gray-50 rounded border border-gray-200">
                            <h3 className="font-bold text-gray-700 mb-2">
                                規格層級 1 (Tier 1)
                                <span className="text-sm font-normal text-gray-500 ml-2">(若無變體請留空)</span>
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-bold mb-1 text-gray-800">規格名稱 1 (如: 顏色)</label>
                                    <input
                                        name="et_title_variation_1"
                                        value={formData.et_title_variation_1 || ''}
                                        onChange={handleChange}
                                        className="w-full p-2 border border-gray-400 rounded text-gray-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-1 text-gray-800">選項名稱</label>
                                    <input
                                        name="et_title_option_for_variation_1"
                                        value={formData.et_title_option_for_variation_1 || ''}
                                        onChange={handleChange}
                                        className="w-full p-2 border border-gray-400 rounded text-gray-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-1 text-gray-800">對應圖片</label>
                                    <div className="flex gap-2">
                                        <input
                                            name="et_title_image_per_variation"
                                            value={formData.et_title_image_per_variation || ''}
                                            onChange={handleChange}
                                            className="w-full p-2 border border-gray-400 rounded text-gray-900 text-sm"
                                            placeholder="https://..."
                                        />
                                        <label className="cursor-pointer bg-white border border-gray-300 px-3 py-2 rounded hover:bg-gray-50">
                                            <span>📷</span>
                                            <input
                                                type="file"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleImageUpload(e, 'et_title_image_per_variation')}
                                            />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tier 2 */}
                        <div className="p-4 bg-gray-50 rounded border border-gray-200">
                            <h3 className="font-bold text-gray-700 mb-2">
                                規格層級 2 (Tier 2)
                                <span className="text-sm font-normal text-gray-500 ml-2">(選填，如: 尺寸)</span>
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-bold mb-1 text-gray-800">規格名稱 2 (如: 尺寸)</label>
                                    <input
                                        name="et_title_variation_2"
                                        value={formData.et_title_variation_2 || ''}
                                        onChange={handleChange}
                                        className="w-full p-2 border border-gray-400 rounded text-gray-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold mb-1 text-gray-800">選項名稱</label>
                                    <input
                                        name="et_title_option_for_variation_2"
                                        value={formData.et_title_option_for_variation_2 || ''}
                                        onChange={handleChange}
                                        className="w-full p-2 border border-gray-400 rounded text-gray-900"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Extended Info: Logistics & Condition */}
                <div className="border-t pt-6">
                    <h2 className="text-xl font-bold mb-4 text-gray-800">物流與規格</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-bold mb-1 text-gray-800">重量 (ps_weight) (kg)</label>
                            <input
                                name="ps_weight"
                                type="number"
                                step="0.01"
                                value={formData.ps_weight || ''}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-400 rounded text-gray-900"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1 text-gray-800">保存狀況 (ps_condition)</label>
                            <select
                                name="ps_condition"
                                value={formData.ps_condition || '全新'}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-400 rounded text-gray-900"
                            >
                                <option value="全新">全新</option>
                                <option value="二手">二手</option>
                            </select>
                        </div>
                    </div>

                    <h3 className="font-bold text-gray-800 mb-3">物流渠道設定 (預設開啟)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { id: 'channel_id_30001', label: '黑貓宅急便 (30001)' },
                            { id: 'channel_id_30005', label: '7-11 (30005)' },
                            { id: 'channel_id_30006', label: '全家 (30006)' },
                            { id: 'channel_id_30015', label: '蝦皮店到店 (30015)' },
                        ].map((channel) => (
                            <div key={channel.id} className="bg-gray-50 p-3 rounded border border-gray-200 flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-700">{channel.label}</span>
                                <select
                                    name={channel.id}
                                    value={formData[channel.id] || '開啟'} // Default to '開啟'
                                    onChange={handleChange}
                                    className={`p-1 rounded text-sm font-bold border ${(formData[channel.id] || '開啟') === '開啟'
                                        ? 'bg-green-100 text-green-800 border-green-300'
                                        : 'bg-red-50 text-red-600 border-red-200'
                                        }`}
                                >
                                    <option value="開啟">開啟</option>
                                    <option value="關閉">關閉</option>
                                </select>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                    <Link href="/admin/shopee" className="px-6 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 font-bold">取消</Link>
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="px-6 py-2 bg-[#ee4d2d] text-white rounded hover:bg-[#d63f21] font-bold disabled:opacity-50"
                    >
                        {isSaving ? '儲存中...' : '儲存變更'}
                    </button>
                </div>
            </form>
        </div>
    );
}
