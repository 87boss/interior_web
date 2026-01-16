'use client';
import Link from 'next/link';
import { ArrowLeft, Printer, DollarSign, Store } from 'lucide-react';

export default function POSSettingsPage() {
    return (
        <div className="h-full flex flex-col p-4">
            {/* Header */}
            <div className="flex items-center gap-4 mb-6">
                <Link
                    href="/pos"
                    className="flex items-center gap-1 text-gray-600 hover:text-[#004d35]"
                >
                    <ArrowLeft size={20} />
                    <span>返回</span>
                </Link>
                <h1 className="text-xl font-bold">POS 設定</h1>
            </div>

            {/* Settings Cards */}
            <div className="grid gap-4 max-w-2xl">
                {/* Store Info */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <Store className="text-[#004d35]" size={24} />
                        <h2 className="text-lg font-bold">門市資訊</h2>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-gray-600 mb-1">門市名稱</label>
                            <input
                                type="text"
                                defaultValue="墊腳石書局 總店"
                                className="w-full border rounded-lg px-3 py-2"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-600 mb-1">收銀員</label>
                            <input
                                type="text"
                                placeholder="輸入收銀員名稱"
                                className="w-full border rounded-lg px-3 py-2"
                            />
                        </div>
                    </div>
                </div>

                {/* Printer */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <Printer className="text-[#004d35]" size={24} />
                        <h2 className="text-lg font-bold">收據印表機</h2>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm text-gray-600 mb-1">印表機 IP</label>
                            <input
                                type="text"
                                placeholder="例如: 192.168.1.100"
                                className="w-full border rounded-lg px-3 py-2"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <input type="checkbox" id="autoPrint" className="rounded" />
                            <label htmlFor="autoPrint" className="text-sm">結帳後自動列印收據</label>
                        </div>
                    </div>
                </div>

                {/* Cash Drawer */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <DollarSign className="text-[#004d35]" size={24} />
                        <h2 className="text-lg font-bold">錢箱設定</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <input type="checkbox" id="autoOpen" className="rounded" defaultChecked />
                            <label htmlFor="autoOpen" className="text-sm">結帳後自動開啟錢箱</label>
                        </div>
                        <button className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors">
                            測試開啟錢箱
                        </button>
                    </div>
                </div>

                {/* Save Button */}
                <button className="w-full py-3 bg-[#004d35] text-white rounded-lg font-bold hover:bg-[#003d2a] transition-colors">
                    儲存設定
                </button>
            </div>
        </div>
    );
}
