'use client';
import { useCart } from '@/lib/store';
import Image from 'next/image';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { getThumbnailUrl } from '@/lib/imageUtils';

export default function ProductCard({ product }: { product: any }) {
  const addItem = useCart((state) => state.addItem);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Parse images
  let images: string[] = [];
  try {
    images = JSON.parse(product.images || '[]').map((url: string) => getThumbnailUrl(url));
    if (images.length === 0 && product.imageUrl) {
      images = [getThumbnailUrl(product.imageUrl)];
    }
  } catch {
    images = product.imageUrl ? [getThumbnailUrl(product.imageUrl)] : [];
  }

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity(prev => {
      const newQty = prev + delta;
      if (newQty < 1) return 1;
      if (newQty > product.stock) return product.stock;
      return newQty;
    });
  };

  return (
    <Link
      href={`/products/${product.id}`}
      className="bg-white border hover:border-[#004d35] transition-colors duration-200 cursor-pointer shadow-sm hover:shadow-md flex flex-col group h-full block"
    >
      <div className="relative aspect-square bg-gray-100 overflow-hidden">
        {images.length > 0 ? (
          <>
            <Image
              src={images[currentImageIndex]}
              alt={product.name}
              fill
              className="object-cover transition-opacity duration-300"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            />
            {images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  className="absolute left-0 top-1/2 -translate-y-1/2 bg-black/30 text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/50 z-10"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={nextImage}
                  className="absolute right-0 top-1/2 -translate-y-1/2 bg-black/30 text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/50 z-10"
                >
                  <ChevronRight size={16} />
                </button>
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                  {images.map((_, idx) => (
                    <div
                      key={idx}
                      className={`w-1.5 h-1.5 rounded-full ${idx === currentImageIndex ? 'bg-[#004d35]' : 'bg-white/50'}`}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
        )}
        {/* Discount Badge Mockup */}
        <div className="absolute top-0 right-0 bg-yellow-400 text-red-600 text-xs font-bold px-1 py-0.5 z-10">
          熱銷
        </div>
      </div>

      <div className="p-2 flex flex-col flex-1">
        <h3 className="text-sm line-clamp-2 min-h-[40px] mb-2 text-gray-800">{product.name}</h3>

        <div className="mt-auto space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[#004d35] text-lg font-medium">
              <span className="text-xs">NT$</span>
              {product.price}
            </span>
            <span className="text-xs text-gray-500">已售出 {product.stock * 3}</span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500">剩餘: {product.stock}</span>
            <div className="flex items-center border border-gray-300 rounded overflow-hidden">
              <button
                onClick={(e) => { e.stopPropagation(); handleQuantityChange(-1); }}
                className="px-2 py-0.5 hover:bg-gray-100 border-r border-gray-300 disabled:opacity-50"
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="px-2 py-0.5 min-w-[30px] text-center font-medium">{quantity}</span>
              <button
                onClick={(e) => { e.stopPropagation(); handleQuantityChange(1); }}
                className="px-2 py-0.5 hover:bg-gray-100 border-l border-gray-300 disabled:opacity-50"
                disabled={quantity >= product.stock}
              >
                +
              </button>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault(); // Prevent navigation
              addItem(product, quantity);
              alert('已加入購物車');
            }}
            className="w-full border border-[#171717] text-white bg-[#171717] hover:bg-[#D4AF37] hover:border-[#D4AF37] text-xs py-1.5 rounded-sm flex items-center justify-center gap-1 font-bold transition-colors"
          >
            加入購物車
          </button>
        </div>
      </div>
    </Link>
  );
}
