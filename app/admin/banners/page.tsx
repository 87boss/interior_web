'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Banner = {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  position: string;
  order: number;
  isActive: boolean;
};

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const fetchBanners = async () => {
    const res = await fetch('/api/banners');
    const data = await res.json();
    setBanners(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const openEditor = (banner: Banner) => {
    setEditing(banner);
    setFile(null);
    setPreview(banner.imageUrl || null);
    setUploading(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setUploading(true);

    try {
      let imageUrl = editing.imageUrl;

      if (file) {
        // Supabase Storage Upload
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const filename = `banners/${uniqueSuffix}-${file.name.replace(/\s/g, '-')}`;
        
        const { data, error } = await supabase.storage
          .from('banners')
          .upload(filename, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('banners')
          .getPublicUrl(filename);
          
        imageUrl = publicUrl;
      }

      const method = editing.id ? 'PUT' : 'POST';
      const url = editing.id ? `/api/banners/${editing.id}` : '/api/banners';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editing, imageUrl }),
      });

      if (res.ok) {
        alert('儲存成功');
        setEditing(null);
        fetchBanners();
      } else {
        alert('儲存失敗');
      }
    } catch (error: any) {
      console.error(error);
      alert('發生錯誤: ' + (error.message || error));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('確定刪除?')) return;
    const res = await fetch(`/api/banners/${id}`, { method: 'DELETE' });
    if (res.ok) fetchBanners();
  };

  const getPositionLabel = (pos: string) => {
    switch (pos) {
      case 'SIDE_TOP': return '右上 (限時特賣)';
      case 'SIDE_BOTTOM': return '右下 (文具展)';
      default: return '首頁輪播';
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">首頁輪播管理</h1>
        <button
          onClick={() => openEditor({ id: '', title: '', subtitle: '', imageUrl: '', position: 'CAROUSEL', order: 0, isActive: true })}
          className="bg-[#004d35] text-white px-4 py-2 rounded hover:bg-[#003826] font-bold"
        >
          新增輪播
        </button>
      </div>

      <div className="bg-white rounded shadow border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="p-4 text-gray-700 font-bold">圖片</th>
              <th className="p-4 text-gray-700 font-bold">位置</th>
              <th className="p-4 text-gray-700 font-bold">標題/副標題</th>
              <th className="p-4 text-gray-700 font-bold">排序</th>
              <th className="p-4 text-gray-700 font-bold">狀態</th>
              <th className="p-4 text-gray-700 font-bold">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {banners.map((banner) => (
              <tr key={banner.id} className="hover:bg-[#004d35]/5 transition-colors">
                <td className="p-4">
                  <div className="relative w-20 h-12 rounded border border-gray-200 overflow-hidden">
                    <Image src={banner.imageUrl} alt={banner.title} fill className="object-cover" sizes="80px" />
                  </div>
                </td>
                <td className="p-4">
                  <span className="text-sm font-bold text-[#004d35] bg-[#004d35]/10 px-2 py-1 rounded">
                    {getPositionLabel(banner.position || 'CAROUSEL')}
                  </span>
                </td>
                <td className="p-4">
                  <div className="font-bold text-gray-800">{banner.title}</div>
                  <div className="text-xs text-gray-500">{banner.subtitle}</div>
                </td>
                <td className="p-4 text-gray-700 font-medium">{banner.order}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${banner.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {banner.isActive ? '啟用' : '停用'}
                  </span>
                </td>
                <td className="p-4 flex gap-2">
                  <button onClick={() => openEditor(banner)} className="text-blue-600 hover:text-blue-800 font-medium hover:underline">編輯</button>
                  <button onClick={() => handleDelete(banner.id)} className="text-red-600 hover:text-red-800 font-medium hover:underline">刪除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-gray-800">{editing.id ? '編輯輪播' : '新增輪播'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">圖片位置</label>
                <select
                  value={editing.position || 'CAROUSEL'}
                  onChange={(e) => setEditing({ ...editing, position: e.target.value })}
                  className="w-full border border-gray-300 rounded p-2 text-gray-900 focus:ring-2 focus:ring-[#004d35] outline-none"
                >
                  <option value="CAROUSEL">首頁輪播區域 (左側大圖)</option>
                  <option value="SIDE_TOP">右上區域 (限時特賣)</option>
                  <option value="SIDE_BOTTOM">右下區域 (文具展)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">圖片</label>
                <div className="mb-2">
                  {preview ? (
                    <div className="relative w-full aspect-video bg-gray-100 rounded overflow-hidden border border-gray-200">
                      <Image src={preview} alt="Preview" fill className="object-cover" sizes="400px" />
                      <button
                        type="button"
                        onClick={() => {
                          setPreview(null);
                          setFile(null);
                          setEditing({ ...editing, imageUrl: '' });
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="w-full aspect-video bg-gray-50 border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center cursor-pointer hover:bg-[#004d35]/5 hover:border-[#004d35] transition-colors">
                      <span className="text-2xl text-gray-400">+</span>
                      <span className="text-sm text-gray-500">上傳圖片</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">標題</label>
                <input
                  type="text"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full border border-gray-300 rounded p-2 text-gray-900 focus:ring-2 focus:ring-[#004d35] focus:border-transparent outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-1 text-gray-700">副標題</label>
                <input
                  type="text"
                  value={editing.subtitle || ''}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                  className="w-full border border-gray-300 rounded p-2 text-gray-900 focus:ring-2 focus:ring-[#004d35] focus:border-transparent outline-none"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold mb-1 text-gray-700">排序</label>
                  <input
                    type="number"
                    value={editing.order}
                    onChange={(e) => setEditing({ ...editing, order: parseInt(e.target.value) })}
                    className="w-full border border-gray-300 rounded p-2 text-gray-900 focus:ring-2 focus:ring-[#004d35] focus:border-transparent outline-none"
                  />
                </div>
                <div className="flex-1 flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editing.isActive}
                      onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                      className="w-5 h-5 text-[#004d35] rounded focus:ring-[#004d35] border-gray-300"
                    />
                    <span className="text-gray-700 font-bold">啟用</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-4 py-2 bg-[#004d35] text-white rounded hover:bg-[#003826] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? '處理中...' : '儲存'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
