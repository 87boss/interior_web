'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X, Search, Plus, Trash2, Edit } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Category = {
  id: string;
  name: string;
  imageUrl: string;
  order: number;
  isActive: boolean;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Category | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const fetchCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    setCategories(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openEditor = (category: Category) => {
    setEditing(category);
    setFile(null);
    setPreview(category.imageUrl || null);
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
        const filename = `categories/${uniqueSuffix}-${file.name.replace(/\s/g, '-')}`;
        
        const { data, error } = await supabase.storage
          .from('categories')
          .upload(filename, file);

        if (error) throw error;

        const { data: { publicUrl } } = supabase.storage
          .from('categories')
          .getPublicUrl(filename);
          
        imageUrl = publicUrl;
      }

      const method = editing.id ? 'PUT' : 'POST';
      const url = editing.id ? `/api/categories/${editing.id}` : '/api/categories';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editing, imageUrl }),
      });

      const data = await res.json();

      if (res.ok) {
        alert('儲存成功');
        setEditing(null);
        fetchCategories();
      } else {
        alert('儲存失敗: ' + (data.error || '未知錯誤'));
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
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    if (res.ok) fetchCategories();
  };

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tabs = [
    { id: 'all', label: '全部', count: categories.length }
  ];

  return (
    <div className="min-h-screen bg-[#f6f6f6] font-sans text-[#333]">
      {/* New Full Width Header */}
      <div className="sticky top-0 z-40 bg-white shadow-sm border-b border-gray-200">
        <div className="flex items-center justify-between px-4 max-w-full overflow-x-auto no-scrollbar">
          {/* Tabs Container - Full Height items */}
          <div className="flex items-stretch h-[60px]">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 md:px-6 flex flex-col justify-center items-center min-w-[80px] md:min-w-[100px] transition-colors ${activeTab === tab.id
                  ? 'text-[#004d35]'
                  : 'text-gray-600 hover:text-[#004d35]'
                  }`}
              >
                <span className="text-sm md:text-base font-medium mb-0.5">{tab.label}</span>
                <span className={`text-xs ${activeTab === tab.id ? 'text-[#004d35]' : 'text-gray-400'
                  }`}>
                  {tab.count}
                </span>
                {/* Active Indicator Bar */}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#004d35]" />
                )}
              </button>
            ))}
          </div>

          {/* New Category Button - Right Aligned */}
          <button
            onClick={() => openEditor({ id: '', name: '', imageUrl: '', order: 0, isActive: true })}
            className="ml-4 bg-[#004d35] text-white px-3 py-1.5 md:px-4 md:py-2 rounded shadow-sm hover:bg-[#003826] text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus size={16} />
            <span className="hidden md:inline">新增分類</span>
            <span className="md:hidden">新增</span>
          </button>
        </div>
      </div>

      {/* Filter / Search Bar (Optional but good for consistency) */}
      <div className="p-4 bg-white border-b border-gray-100">
        <div className="relative max-w-lg mx-auto md:mx-0">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={16} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="搜尋分類名稱"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-400 focus:outline-none focus:placeholder-gray-300 focus:border-[#004d35] focus:ring-1 focus:ring-[#004d35] sm:text-sm transition duration-150 ease-in-out"
          />
        </div>
      </div>

      <div className="p-2 md:p-6">
        {loading ? (
          <div className="p-10 text-center text-gray-500">載入中...</div>
        ) : (
          <div className="bg-white rounded shadow overflow-x-auto border border-gray-100">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-700">
                <tr>
                  <th className="px-6 py-3 font-bold">圖片</th>
                  <th className="px-6 py-3 font-bold">名稱</th>
                  <th className="px-6 py-3 font-bold">排序</th>
                  <th className="px-6 py-3 font-bold">狀態</th>
                  <th className="px-6 py-3 font-bold">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredCategories.map((category) => (
                  <tr key={category.id} className="hover:bg-[#004d35]/5 transition-colors">
                    <td className="px-6 py-4">
                      <div className="relative w-10 h-10 rounded-full border border-gray-200 overflow-hidden bg-gray-50">
                        {category.imageUrl && !category.imageUrl.includes('\n') && (category.imageUrl.startsWith('http') || category.imageUrl.startsWith('/')) ? (
                          <Image
                            src={category.imageUrl}
                            alt={category.name}
                            fill
                            className="object-cover"
                            sizes="40px"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">No Img</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800">{category.name}</td>
                    <td className="px-6 py-4 text-gray-700 font-medium">{category.order}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${category.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {category.isActive ? '啟用' : '停用'}
                      </span>
                    </td>
                    <td className="px-6 py-4 flex gap-2">
                      <button onClick={() => openEditor(category)} className="p-1.5 border border-gray-200 rounded hover:bg-blue-50 text-gray-600 hover:text-blue-600 transition-colors">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => handleDelete(category.id)} className="p-1.5 border border-gray-200 rounded hover:bg-red-50 text-gray-600 hover:text-red-600 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredCategories.length === 0 && (
              <div className="text-center py-10 text-gray-500 text-sm">沒有符合條件的分類</div>
            )}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white p-6 rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto shadow-2xl">
            <h2 className="text-xl font-bold mb-6 text-gray-800 border-b pb-2">{editing.id ? '編輯分類' : '新增分類'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-1.5 text-gray-700">分類圖片</label>
                <div className="mb-2">
                  {preview ? (
                    <div className="relative w-32 h-32 bg-gray-100 rounded-full overflow-hidden border border-gray-200 mx-auto group">
                      <Image src={preview} alt="Preview" fill className="object-cover" sizes="128px" />
                      <button
                        type="button"
                        onClick={() => {
                          setPreview(null);
                          setFile(null);
                          setEditing({ ...editing, imageUrl: '' });
                        }}
                        className="absolute inset-0 bg-black/30 flex items-center justify-center text-white opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                      >
                        <div className="bg-red-600 p-2 rounded-full"><Trash2 size={16} /></div>
                      </button>
                    </div>
                  ) : (
                    <label className="w-32 h-32 bg-gray-50 border-2 border-dashed border-gray-300 rounded-full flex flex-col items-center justify-center cursor-pointer hover:bg-[#004d35]/5 hover:border-[#004d35] transition-colors mx-auto">
                      <Plus size={24} className="text-gray-400 mb-1" />
                      <span className="text-xs text-gray-500">上傳圖片</span>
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
                <label className="block text-sm font-bold mb-1.5 text-gray-700">分類名稱</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full border border-gray-300 rounded p-2 text-gray-900 focus:ring-2 focus:ring-[#004d35] focus:border-transparent outline-none transition-shadow"
                  placeholder="輸入分類名稱..."
                  required
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold mb-1.5 text-gray-700">此分類排序</label>
                  <input
                    type="number"
                    value={editing.order}
                    onChange={(e) => setEditing({ ...editing, order: parseInt(e.target.value) })}
                    className="w-full border border-gray-300 rounded p-2 text-gray-900 focus:ring-2 focus:ring-[#004d35] focus:border-transparent outline-none transition-shadow"
                  />
                </div>
                <div className="flex-1 flex items-end mb-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={editing.isActive}
                      onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })}
                      className="w-5 h-5 text-[#004d35] rounded focus:ring-[#004d35] border-gray-300"
                    />
                    <span className="text-gray-700 font-bold">啟用此分類</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 border border-gray-300 rounded text-gray-600 hover:bg-gray-50 font-medium transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-2 bg-[#004d35] text-white rounded hover:bg-[#003826] disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-sm transition-colors"
                >
                  {uploading ? '處理中...' : '儲存變更'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
