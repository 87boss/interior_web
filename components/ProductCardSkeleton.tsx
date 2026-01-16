'use client';

/**
 * 商品卡片骨架屏 - 載入時顯示
 * 帶 pulse 動畫效果
 */
export function ProductCardSkeleton() {
    return (
        <div className="bg-white border border-gray-200 rounded-sm flex flex-col animate-pulse">
            {/* 圖片區域 */}
            <div className="aspect-square bg-gray-200" />

            {/* 內容區域 */}
            <div className="p-2.5 flex-1 flex flex-col">
                {/* 標題佔位 */}
                <div className="space-y-1.5 mb-2">
                    <div className="h-3.5 bg-gray-200 rounded w-full" />
                    <div className="h-3.5 bg-gray-200 rounded w-3/4" />
                </div>

                {/* 價格佔位 */}
                <div className="mt-auto">
                    <div className="h-5 bg-gray-200 rounded w-1/3 mb-2" />

                    {/* 庫存/銷量佔位 */}
                    <div className="flex justify-between mb-2">
                        <div className="h-3 bg-gray-200 rounded w-16" />
                        <div className="h-3 bg-gray-200 rounded w-12" />
                    </div>

                    {/* 按鈕佔位 */}
                    <div className="flex gap-1.5 pt-2 border-t border-gray-100">
                        <div className="h-7 bg-gray-200 rounded flex-1" />
                        <div className="h-7 bg-gray-200 rounded w-8" />
                        <div className="h-7 bg-gray-200 rounded w-8" />
                    </div>
                </div>
            </div>
        </div>
    );
}

/**
 * 骨架屏網格 - 用於初次載入
 */
export function ProductCardSkeletonGrid({ count = 12 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 md:gap-3">
            {Array.from({ length: count }).map((_, i) => (
                <ProductCardSkeleton key={i} />
            ))}
        </div>
    );
}

/**
 * 載入更多骨架屏 - 用於無限滾動時
 */
export function ProductCardSkeletonRow({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2 md:gap-3 mt-3">
            {Array.from({ length: count }).map((_, i) => (
                <ProductCardSkeleton key={i} />
            ))}
        </div>
    );
}
