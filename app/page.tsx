import prisma from '@/lib/prisma';
import Image from 'next/image';
import BannerCarousel from '@/components/BannerCarousel';
import ProductInfiniteList from '@/components/ProductInfiniteList';
import Link from 'next/link';

export const revalidate = 60; // ISR: 每 60 秒重新驗證

export default async function Home() {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const [products, allBanners, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isDeleted: false, stock: { gt: 0 } },
      orderBy: { createdAt: 'desc' },
      take: 12
    }),
    prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' }
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' }
    }),
  ]);

  const carouselBanners = allBanners.filter((b: any) => !b.position || b.position === 'CAROUSEL');
  const sideTop = allBanners.find((b: any) => b.position === 'SIDE_TOP');
  const sideBottom = allBanners.find((b: any) => b.position === 'SIDE_BOTTOM');

  return (
    <div className="container mx-auto py-6 px-4">
      {/* Banner Mockup */}
      <div className="grid grid-cols-3 gap-2 mb-6 h-60 md:h-96">
        <div className="col-span-2 rounded-sm overflow-hidden relative group cursor-pointer">
          <BannerCarousel banners={carouselBanners} />
        </div>
        <div className="flex flex-col gap-2">
          {/* Top Side Banner */}
          <div className="flex-1 rounded-sm overflow-hidden relative cursor-pointer group">
            <Image
              src={sideTop?.imageUrl || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600"}
              alt={sideTop?.title || "Limit Time Sale"}
              fill
              priority
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className={`absolute top-2 left-2 ${sideTop ? 'bg-[#171717]/90' : 'bg-[#171717]'} text-white text-xs px-2 py-1 rounded z-10`}>
              {sideTop?.title || '限時特賣'}
            </div>
          </div>

          {/* Bottom Side Banner */}
          <div className="flex-1 rounded-sm overflow-hidden relative cursor-pointer group">
            <Image
              src={sideBottom?.imageUrl || "https://images.unsplash.com/photo-1452421822248-d4c2b47f0c81?auto=format&fit=crop&q=80&w=600"}
              alt={sideBottom?.title || "Exhibit"}
              fill
              priority
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className={`absolute bottom-2 right-2 ${sideBottom ? 'bg-white/90 text-[#171717]' : 'bg-white/90 text-[#171717]'} text-xs px-2 py-1 rounded font-bold z-10`}>
              {sideBottom?.title || '新品展示 >'}
            </div>
          </div>
        </div>
      </div>

      {/* Categories Mockup */}
      <div className="bg-white mb-6 shadow-sm sticky top-[64px] z-30">
        <div className="flex overflow-x-auto whitespace-nowrap p-4 gap-4 no-scrollbar">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {categories.map((cat: any) => (
            <Link key={cat.id} href={`/search?category=${encodeURIComponent(cat.name)}`} className="flex flex-col items-center min-w-[64px] gap-2 group cursor-pointer transition">
              <div className="w-12 h-12 relative rounded-full overflow-hidden border border-gray-100 group-hover:border-[#D4AF37]">
                {cat.imageUrl ? (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center text-xs">📚</div>
                )}
              </div>
              <div className="text-xs text-gray-700 group-hover:text-[#D4AF37] font-medium">{cat.name}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="bg-white p-4 shadow-sm border-t-4 border-[#171717]">
        <h2 className="text-[#171717] uppercase text-lg font-bold mb-4 sticky top-[110px] bg-white z-40 py-2">每日新發現</h2>
        <ProductInfiniteList initialProducts={products} additionalApiParams="min_stock=1" />
        {products.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            目前沒有商品，請至 <a href="/admin" className="text-blue-500 underline">賣家中心</a> 上架
          </div>
        )}
      </div>
    </div>
  );
}
