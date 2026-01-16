'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useCart } from '@/lib/store';
import { ChevronLeft, ChevronRight, ShoppingCart, Minus, Plus } from 'lucide-react';

export default function ProductDetail({ product }: { product: any }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCart((state) => state.addItem);

  // Parse images
  let images: string[] = [];
  try {
    images = JSON.parse(product.images || '[]');
    if (images.length === 0 && product.imageUrl) {
      images = [product.imageUrl];
    }
  } catch {
    images = product.imageUrl ? [product.imageUrl] : [];
  }

  // Parse Options
  let productOptions: { variationName: string, options: any[] } | null = null;
  try {
    if (product.productOptions) {
      productOptions = JSON.parse(product.productOptions);
    }
  } catch (e) {
    console.error("Failed to parse options", e);
  }

  const [selectedOption, setSelectedOption] = useState<any | null>(null);

  // Determine Display Price & Stock
  const displayPrice = selectedOption ? parseInt(selectedOption.price) : product.price;
  const displayStock = selectedOption ? parseInt(selectedOption.stock) : product.stock;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => {
      const newQty = prev + delta;
      if (newQty < 1) return 1;
      if (newQty > displayStock) return displayStock;
      return newQty;
    });
  };

  const handleAddToCart = () => {
    if (productOptions && productOptions.options && productOptions.options.length > 0 && !selectedOption) {
      alert(`請選擇${productOptions.variationName || '規格'}`);
      return;
    }

    // Create item payload with option info
    const cartItem = {
      ...product,
      productId: product.id, // Explicitly save original product ID
      id: selectedOption ? `${product.id}-${selectedOption.name}` : product.id, // Unique ID for cart
      name: selectedOption ? `${product.name} (${selectedOption.name})` : product.name,
      price: displayPrice,
      stock: displayStock,
      selectedOption: selectedOption ? selectedOption.name : undefined
    };

    addItem(cartItem, quantity);
    alert('已加入購物車');
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      {/* Image Gallery */}
      <div className="space-y-4">
        <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
          {images.length > 0 ? (
            <>
              <Image
                src={images[currentImageIndex]}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-colors"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-colors"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
          )}
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImageIndex(idx)}
                className={`relative w-20 h-20 flex-shrink-0 rounded border-2 overflow-hidden ${idx === currentImageIndex ? 'border-[#004d35]' : 'border-transparent'
                  }`}
              >
                <Image src={img} alt={`Thumbnail ${idx}`} fill className="object-cover" sizes="80px" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-800">{product.name}</h1>

        <div className="flex items-baseline gap-4">
          <span className="text-3xl font-bold text-[#004d35]">
            <span className="text-base mr-1">NT$</span>
            {displayPrice}
          </span>
          <span className="text-gray-500 text-sm">
            庫存: {displayStock}
          </span>
        </div>

        {/* Product Options */}
        {productOptions && productOptions.options && productOptions.options.length > 0 && (
          <div className="space-y-3 py-4 border-t border-gray-100">
            <h3 className="text-sm font-bold text-gray-700">{productOptions.variationName || '規格'}</h3>
            <div className="flex flex-wrap gap-2">
              {productOptions.options.map((opt: any, idx: number) => {
                const isSelected = selectedOption?.name === opt.name;
                const outOfStock = parseInt(opt.stock) <= 0;

                return (
                  <button
                    key={idx}
                    onClick={() => !outOfStock && setSelectedOption(opt)}
                    disabled={outOfStock}
                    className={`px-4 py-2 rounded border text-sm transition-all ${isSelected
                      ? 'border-[#004d35] bg-[#004d35]/5 text-[#004d35] font-bold'
                      : outOfStock
                        ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed decoration-slice'
                        : 'border-gray-300 hover:border-[#004d35] text-gray-700'
                      }`}
                  >
                    {opt.name}
                  </button>
                );
              })}
            </div>
            {selectedOption && (
              <div className="text-sm text-gray-500">
                已選擇: <span className="text-gray-800 font-medium">{selectedOption.name}</span>
              </div>
            )}
          </div>
        )}

        <div className="prose prose-sm text-gray-600 max-w-none whitespace-pre-wrap">
          {product.description || '暫無描述'}
        </div>

        <div className="border-t border-b border-gray-100 py-6 space-y-4">
          <div className="flex items-center gap-4">
            <span className="text-gray-700 font-medium">數量</span>
            <div className="flex items-center border border-gray-400 rounded">
              <button
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
                className="p-2 hover:bg-gray-100 disabled:opacity-50 border-r border-gray-400 text-gray-800"
              >
                <Minus size={16} />
              </button>
              <span className="w-12 text-center font-bold text-gray-900">{quantity}</span>
              <button
                onClick={() => handleQuantityChange(1)}
                disabled={quantity >= displayStock}
                className="p-2 hover:bg-gray-100 disabled:opacity-50 border-l border-gray-400 text-gray-800"
              >
                <Plus size={16} />
              </button>
            </div>
            <span className="text-sm text-gray-500">
              還剩 {displayStock} 件
            </span>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleAddToCart}
            disabled={displayStock === 0}
            className="flex-1 bg-[#004d35] text-white py-3 rounded-lg font-bold hover:bg-[#003826] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
          >
            <ShoppingCart size={20} />
            {displayStock === 0 ? '已售完' : '加入購物車'}
          </button>
        </div>
      </div>
    </div>
  );
}
