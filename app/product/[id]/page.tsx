import prisma from '@/lib/prisma';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import Link from 'next/link';

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Product Image Gallery (Simple for now) */}
        <div className="w-full md:w-1/2 relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              No Image
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="w-full md:w-1/2 flex flex-col gap-4">
          <nav className="text-sm text-gray-500 mb-2">
            <Link href="/" className="hover:text-[#D4AF37]">Home</Link>
            {' > '}
            <Link href={`/search?category=${product.category || 'All'}`} className="hover:text-[#D4AF37]">
              {product.category || 'Uncategorized'}
            </Link>
            {' > '}
            <span className="text-gray-900">{product.name}</span>
          </nav>

          <h1 className="text-3xl font-bold text-[#171717] font-heading">{product.name}</h1>
          
          <div className="text-2xl font-semibold text-[#D4AF37]">
            ${product.price.toLocaleString()}
          </div>

          <div className="prose prose-sm text-gray-600 my-4">
            <p>{product.description || "No description available."}</p>
          </div>

          <div className="flex gap-4 mt-auto">
            <button className="flex-1 bg-[#171717] text-white py-4 px-6 rounded hover:bg-[#D4AF37] transition font-bold uppercase tracking-wider">
              Add to Cart
            </button>
            <button className="w-14 h-14 border border-gray-300 rounded flex items-center justify-center hover:border-[#D4AF37] text-gray-400 hover:text-[#D4AF37] transition">
              ♥
            </button>
          </div>

          <div className="border-t border-gray-100 pt-4 mt-4 text-xs text-gray-400">
            <p>SKU: {product.id}</p>
            <p>Category: {product.category}</p>
            <p>Stock: {product.stock > 0 ? `${product.stock} available` : 'Out of Stock'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
