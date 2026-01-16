import ProductCard from '@/components/ProductCard';
import prisma from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function SearchPage(props: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const searchParams = await props.searchParams;
  const query = searchParams.q || '';
  const category = searchParams.category;

  /* eslint-disable @typescript-eslint/no-explicit-any */
  const whereClause: any = {
    isDeleted: false,
  };

  if (category) {
    whereClause.category = category;
  } else if (query) {
    whereClause.OR = [
      { name: { contains: query } },
      { description: { contains: query } },
      { category: { contains: query } },
    ];
  }

  const products = await prisma.product.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
  });

  const title = category
    ? `分類: ${category}`
    : `"${query}" 的搜尋結果`;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/" className="hover:text-[#004d35]">首頁</Link>
        <span>&gt;</span>
        <span>{category ? '分類瀏覽' : '搜尋結果'}</span>
      </div>

      <h1 className="text-xl font-bold mb-6 text-gray-900">
        {title} ({products.length})
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        {products.map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {products.length === 0 && (
        <div className="text-center py-20 text-gray-500 bg-white shadow-sm rounded border border-gray-200">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-lg font-medium">找不到與 "{query}" 相關的商品</p>
          <Link href="/" className="text-[#004d35] mt-4 inline-block hover:underline font-bold">
            回到首頁逛逛
          </Link>
        </div>
      )}
    </div>
  );
}
