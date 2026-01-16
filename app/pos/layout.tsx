'use client';
import { ReactNode } from 'react';
import Link from 'next/link';
import { X, History, Settings } from 'lucide-react';

export default function POSLayout({ children }: { children: ReactNode }) {
    return (
        <div className="h-screen w-screen bg-gray-100 flex flex-col overflow-hidden">
            {/* Top Bar */}
            <header className="bg-[#004d35] text-white px-4 py-3 flex items-center justify-between shrink-0">
                <h1 className="text-xl font-bold">POS 結帳系統</h1>
                <div className="flex items-center gap-2">
                    <Link
                        href="/pos/history"
                        className="flex items-center gap-1 px-3 py-2 rounded hover:bg-white/10 transition-colors"
                    >
                        <History size={20} />
                        <span className="hidden sm:inline">交易紀錄</span>
                    </Link>
                    <Link
                        href="/pos/settings"
                        className="flex items-center gap-1 px-3 py-2 rounded hover:bg-white/10 transition-colors"
                    >
                        <Settings size={20} />
                        <span className="hidden sm:inline">設定</span>
                    </Link>
                    <Link
                        href="/admin"
                        className="flex items-center gap-1 px-3 py-2 rounded hover:bg-white/10 transition-colors"
                    >
                        <X size={20} />
                        <span className="hidden sm:inline">關閉</span>
                    </Link>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-hidden">
                {children}
            </main>
        </div>
    );
}
