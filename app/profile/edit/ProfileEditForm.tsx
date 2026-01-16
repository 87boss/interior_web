'use client';

import { useActionState } from "react";
import { updateProfile } from "../actions";
import { User } from "@prisma/client";

// Shim for React 18 if useActionState is not available yet (Next.js 14/15 transition)
// But user said Next.js 16, so useActionState (from react) or useFormState (from react-dom)
// Next.js 15+ uses useActionState from react.
// Let's assume standard useActionState from react is available in React 19.

const initialState = {
    message: "",
    success: false,
};

interface ExtendedUser {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    emailVerified?: Date | null;
    givenName?: string | null;
    familyName?: string | null;
    phoneNumber?: string | null;
    address?: string | null;
    lineId?: string | null;
}

export default function ProfileEditForm({ user: rawUser }: { user: User }) {
    const user = rawUser as ExtendedUser;
    const [state, formAction, isPending] = useActionState(updateProfile, initialState);

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-sm border border-gray-100 mt-10">
            <h1 className="text-2xl font-bold mb-6 text-[#004d35] border-b pb-4">修改個人資訊</h1>

            <form action={formAction} className="space-y-6">
                {/* Basic Info (Read-only / System) */}
                <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-lg">
                    <div className="shrink-0">
                        {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.image}
                                alt="Profile"
                                className="h-20 w-20 rounded-full object-cover border-2 border-[#004d35]"
                            />
                        ) : (
                            <div className="h-20 w-20 rounded-full bg-[#004d35] text-white flex items-center justify-center text-2xl font-bold">
                                {user.name?.charAt(0) || 'U'}
                            </div>
                        )}
                    </div>
                    <div className="flex-1 space-y-1">
                        <div>
                            <label className="text-sm font-medium text-gray-500">Email</label>
                            <div className="font-medium text-gray-900">{user.email}</div>
                        </div>
                        <div>
                            <label className="text-sm font-medium text-gray-500">驗證狀態</label>
                            <div className="flex items-center gap-2">
                                {user.emailVerified ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                        已驗證
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                                        未驗證
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Names */}
                    <div className="md:col-span-2">
                        <label htmlFor="name" className="block text-sm font-bold text-gray-900 mb-1">
                            完整名稱 <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            defaultValue={user.name || ''}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#004d35] text-gray-900 font-medium"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="givenName" className="block text-sm font-bold text-gray-900 mb-1">
                            名字 (Given Name)
                        </label>
                        <input
                            id="givenName"
                            name="givenName"
                            type="text"
                            defaultValue={user.givenName || ''}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#004d35] text-gray-900 font-medium"
                        />
                    </div>

                    <div>
                        <label htmlFor="familyName" className="block text-sm font-bold text-gray-900 mb-1">
                            姓氏 (Family Name)
                        </label>
                        <input
                            id="familyName"
                            name="familyName"
                            type="text"
                            defaultValue={user.familyName || ''}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#004d35] text-gray-900 font-medium"
                        />
                    </div>

                    {/* Contact Info */}
                    <div className="md:col-span-2">
                        <label htmlFor="phoneNumber" className="block text-sm font-bold text-gray-900 mb-1">
                            連絡電話
                        </label>
                        <input
                            id="phoneNumber"
                            name="phoneNumber"
                            type="tel"
                            defaultValue={user.phoneNumber || ''}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#004d35] text-gray-900 font-medium"
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label htmlFor="address" className="block text-sm font-bold text-gray-900 mb-1">
                            收貨地址
                        </label>
                        <input
                            id="address"
                            name="address"
                            type="text"
                            defaultValue={user.address || ''}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#004d35] text-gray-900 font-medium"
                        />
                    </div>

                    <div className="md:col-span-2">
                        <label htmlFor="lineId" className="block text-sm font-bold text-gray-900 mb-1">
                            LINE ID
                        </label>
                        <input
                            id="lineId"
                            name="lineId"
                            type="text"
                            defaultValue={user.lineId || ''}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#004d35] text-gray-900 font-medium"
                        />
                    </div>
                </div>

                {state?.message && (
                    <div className={`p-3 rounded-md text-sm ${state.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        {state.message}
                    </div>
                )}

                <div className="pt-4">
                    <button
                        type="submit"
                        disabled={isPending}
                        className="w-full bg-[#004d35] text-white py-3 px-4 rounded-md hover:bg-[#003826] transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg"
                    >
                        {isPending ? '更新中...' : '儲存變更'}
                    </button>
                </div>
            </form>
        </div>
    );
}
