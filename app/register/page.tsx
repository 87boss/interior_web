'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signIn } from 'next-auth/react';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        alert('註冊成功！請登入');
        router.push('/login');
      } else {
        const data = await res.json();
        setError(data.error || '註冊失敗');
      }
    } catch (err) {
      setError('發生錯誤');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-20 px-4 max-w-md">
      <div className="bg-white p-8 rounded shadow-md border">
        <h1 className="text-2xl font-bold mb-6 text-center text-[#004d35]">會員註冊</h1>

        {error && <div className="bg-red-50 text-red-500 p-3 rounded mb-4 text-sm">{error}</div>}

        {/* Social Login Buttons */}
        <div className="space-y-3 mb-6">
          <button
            type="button"
            onClick={() => signIn('google', { callbackUrl: '/' })}
            className="w-full flex items-center justify-center gap-2 border border-gray-300 rounded py-2 hover:bg-gray-50 transition-colors text-gray-700 font-medium"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            使用 Google 帳號註冊/登入
          </button>

          <button
            type="button"
            onClick={() => signIn('line', { callbackUrl: '/' })}
            className="w-full flex items-center justify-center gap-2 bg-[#06C755] hover:bg-[#05b34c] text-white rounded py-2 transition-colors font-medium"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.3 9.4c-1.4-5.2-6.5-7.8-11.4-6-4.7 1.7-7.2 6.9-5.7 11.6.8 2.5 2.7 4.5 5.1 5.5 1.8.8 3.9.6 5.6-.2 1.4-.6 2.5-1.7 3.3-3 .9-1.3 1.5-2.9 1.5-4.5 0-1.2-.4-2.4-1-3.4h2.6z" opacity="0" />
              <path d="M12 2C6.5 2 2 5.9 2 10.7c0 4.3 3.3 8 7.6 8.6.3.1.7.3.8.7.1.4 0 .9-.1 1.3 0 .1-.2.4-.2.5-.2.8-.9 2 1.6 1 .9-.4 4.8-2.9 6.6-4.9 2.3-2.6 3.7-5.5 2.4-8.8C19.7 4.7 16.1 2 12 2zm-7.6 9.6h-.1v.1zm.1-6.1c0-.1 0 0 0 .1zm14.8.4c.1-.1.1-.1.2-.2zm-8.8 6.4c0 .3-.3.6-.6.6h-2c-.3 0-.6-.3-.6-.6V9.4c0-.3.3-.6.6-.6h2c.3 0 .6.3.6.6v2.3zm-3.6 0H6.3V9.4c0-.3.3-.6.6-.6h2.8c.3 0 .6.3.6.6v.6c0 .3-.3.6-.6.6H7.5v2.3c0 .3-.3.6-.6.6zm7.2 0c0 .3-.3.6-.6.6H11c-.3 0-.6-.3-.6-.6V9.4c0-.3.3-.6.6-.6h.6c.3 0 .6.3.6.6v1.9l1.7-2.3c.1-.1.2-.2.4-.2h.6c.3 0 .6.3.6.6v2.3zm3.1.6h-2.2c-.3 0-.6-.3-.6-.6V9.4c0-.3.3-.6.6-.6h2.2c.3 0 .6.3.6.6v.5c0 .3-.3.6-.6.6h-1.6v.5h1.6c.3 0 .6.3.6.6v.5c0 .3-.3.6-.6.6z" />
            </svg>
            使用 LINE 帳號註冊/登入
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">或使用 Email 註冊</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1 text-gray-800">姓名</label>
            <input
              type="text"
              required
              className="w-full border border-gray-300 rounded p-2 focus:border-[#004d35] focus:ring-1 focus:ring-[#004d35] outline-none transition-colors text-gray-900"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1 text-gray-800">Email</label>
            <input
              type="email"
              required
              className="w-full border border-gray-300 rounded p-2 focus:border-[#004d35] focus:ring-1 focus:ring-[#004d35] outline-none transition-colors text-gray-900"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1 text-gray-800">密碼</label>
            <input
              type="password"
              required
              className="w-full border border-gray-300 rounded p-2 focus:border-[#004d35] focus:ring-1 focus:ring-[#004d35] outline-none transition-colors text-gray-900"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#004d35] text-white py-2 rounded hover:bg-[#003826] font-bold"
          >
            {loading ? '註冊中...' : '註冊'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm">
          已有帳號？ <Link href="/login" className="text-blue-500 underline">立即登入</Link>
        </div>
      </div>
    </div>
  );
}
