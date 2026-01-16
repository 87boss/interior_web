'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, ShoppingCart } from 'lucide-react';

interface Product {
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
    barcode?: string;
    stock: number;
}

interface CartItem {
    product: Product;
    quantity: number;
}

export default function POSPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Focus search input on mount
    useEffect(() => {
        searchInputRef.current?.focus();
    }, []);

    // Search products
    const searchProducts = useCallback(async (query: string) => {
        if (!query.trim()) {
            setProducts([]);
            return;
        }
        setIsLoading(true);
        try {
            const res = await fetch(`/api/products?search=${encodeURIComponent(query)}&limit=20`);
            const data = await res.json();
            setProducts(data.products || []);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            searchProducts(searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, searchProducts]);

    // Handle barcode scan (Enter key)
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            // If exactly one product found, add to cart
            if (products.length === 1) {
                addToCart(products[0]);
                setSearchQuery('');
            }
        }
    };

    // Add to cart
    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.product.id === product.id);
            if (existing) {
                return prev.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [...prev, { product, quantity: 1 }];
        });
    };

    // Update quantity
    const updateQuantity = (productId: string, delta: number) => {
        setCart(prev =>
            prev.map(item => {
                if (item.product.id === productId) {
                    const newQty = item.quantity + delta;
                    return newQty > 0 ? { ...item, quantity: newQty } : item;
                }
                return item;
            }).filter(item => item.quantity > 0)
        );
    };

    // Remove from cart
    const removeFromCart = (productId: string) => {
        setCart(prev => prev.filter(item => item.product.id !== productId));
    };

    // Calculate total
    const total = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

    // Checkout
    const handleCheckout = async (paymentMethod: string) => {
        if (cart.length === 0) return;

        setIsCheckingOut(true);
        try {
            const res = await fetch('/api/pos/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: cart.map(item => ({
                        productId: item.product.id,
                        quantity: item.quantity,
                        price: item.product.price,
                    })),
                    paymentMethod,
                    totalAmount: total,
                }),
            });

            if (res.ok) {
                alert(`結帳成功！總金額：$${total.toLocaleString()}`);
                setCart([]);
                setShowPaymentModal(false);
            } else {
                const error = await res.json();
                alert(`結帳失敗：${error.error || '未知錯誤'}`);
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert('結帳失敗，請重試');
        } finally {
            setIsCheckingOut(false);
        }
    };

    return (
        <div className="h-full flex flex-col md:flex-row gap-4 p-4">
            {/* Left: Products */}
            <div className="flex-1 flex flex-col bg-white rounded-lg shadow-sm overflow-hidden">
                {/* Search */}
                <div className="p-4 border-b">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="掃描條碼或搜尋商品..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="w-full pl-10 pr-4 py-3 border rounded-lg text-lg focus:ring-2 focus:ring-[#004d35] focus:border-transparent"
                        />
                    </div>
                </div>

                {/* Product Grid */}
                <div className="flex-1 overflow-y-auto p-4">
                    {isLoading ? (
                        <div className="text-center text-gray-500 py-8">搜尋中...</div>
                    ) : products.length === 0 ? (
                        <div className="text-center text-gray-500 py-8">
                            {searchQuery ? '找不到商品' : '請掃描條碼或輸入商品名稱'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                            {products.map((product) => (
                                <button
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    className="bg-gray-50 rounded-lg p-3 text-left hover:bg-gray-100 transition-colors border hover:border-[#004d35]"
                                >
                                    <div className="aspect-square relative bg-white rounded mb-2 overflow-hidden">
                                        {product.imageUrl ? (
                                            <Image
                                                src={product.imageUrl}
                                                alt={product.name}
                                                fill
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                <ShoppingCart size={32} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="font-medium text-sm line-clamp-2">{product.name}</div>
                                    <div className="text-[#ee4d2d] font-bold mt-1">${product.price.toLocaleString()}</div>
                                    <div className="text-xs text-gray-500">庫存: {product.stock}</div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Right: Cart */}
            <div className="w-full md:w-96 flex flex-col bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-gray-50">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <ShoppingCart size={20} />
                        購物車 ({cart.reduce((sum, item) => sum + item.quantity, 0)})
                    </h2>
                </div>

                {/* Cart Items */}
                <div className="flex-1 overflow-y-auto">
                    {cart.length === 0 ? (
                        <div className="text-center text-gray-500 py-8">購物車是空的</div>
                    ) : (
                        <div className="divide-y">
                            {cart.map((item) => (
                                <div key={item.product.id} className="p-3 flex items-center gap-3">
                                    <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden shrink-0">
                                        {item.product.imageUrl ? (
                                            <Image
                                                src={item.product.imageUrl}
                                                alt={item.product.name}
                                                width={48}
                                                height={48}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                <ShoppingCart size={16} />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-sm line-clamp-1">{item.product.name}</div>
                                        <div className="text-[#ee4d2d] font-bold text-sm">
                                            ${(item.product.price * item.quantity).toLocaleString()}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => updateQuantity(item.product.id, -1)}
                                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                                        >
                                            <Minus size={16} />
                                        </button>
                                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                                        <button
                                            onClick={() => updateQuantity(item.product.id, 1)}
                                            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
                                        >
                                            <Plus size={16} />
                                        </button>
                                        <button
                                            onClick={() => removeFromCart(item.product.id)}
                                            className="w-8 h-8 rounded-full text-red-500 hover:bg-red-50 flex items-center justify-center ml-1"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Checkout */}
                <div className="p-4 border-t bg-gray-50">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-lg">總計</span>
                        <span className="text-2xl font-bold text-[#ee4d2d]">${total.toLocaleString()}</span>
                    </div>
                    <button
                        onClick={() => setShowPaymentModal(true)}
                        disabled={cart.length === 0}
                        className="w-full py-4 bg-[#ee4d2d] text-white rounded-lg font-bold text-lg hover:bg-[#d73211] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                        結帳
                    </button>
                </div>
            </div>

            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h3 className="text-xl font-bold mb-4">選擇付款方式</h3>
                        <div className="text-center mb-6">
                            <div className="text-gray-500">應收金額</div>
                            <div className="text-4xl font-bold text-[#ee4d2d]">${total.toLocaleString()}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            <button
                                onClick={() => handleCheckout('CASH')}
                                disabled={isCheckingOut}
                                className="flex flex-col items-center gap-2 p-4 border-2 rounded-lg hover:border-[#004d35] hover:bg-gray-50 transition-colors"
                            >
                                <Banknote size={32} className="text-green-600" />
                                <span className="font-medium">現金</span>
                            </button>
                            <button
                                onClick={() => handleCheckout('CARD')}
                                disabled={isCheckingOut}
                                className="flex flex-col items-center gap-2 p-4 border-2 rounded-lg hover:border-[#004d35] hover:bg-gray-50 transition-colors"
                            >
                                <CreditCard size={32} className="text-blue-600" />
                                <span className="font-medium">信用卡</span>
                            </button>
                            <button
                                onClick={() => handleCheckout('LINEPAY')}
                                disabled={isCheckingOut}
                                className="flex flex-col items-center gap-2 p-4 border-2 rounded-lg hover:border-[#004d35] hover:bg-gray-50 transition-colors"
                            >
                                <Smartphone size={32} className="text-green-500" />
                                <span className="font-medium">Line Pay</span>
                            </button>
                        </div>
                        <button
                            onClick={() => setShowPaymentModal(false)}
                            className="w-full py-3 border rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            取消
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
