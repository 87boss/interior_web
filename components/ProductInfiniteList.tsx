'use client';

import { Product } from '@prisma/client';
import ProductCard from './ProductCard';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useEffect, useState, useRef, useCallback } from 'react';

interface ProductInfiniteListProps {
    initialProducts: Product[];
    additionalApiParams?: string;
}

export default function ProductInfiniteList({ initialProducts, additionalApiParams }: ProductInfiniteListProps) {
    // We use the hook, but we need to seed it with initialProducts.
    // The hook's `items` state starts empty usually. 
    // We can modify the hook to accept initialData or handle it here.
    // Actually, the simplest way is to let the hook handle fetching from page 2 onwards,
    // and we manually merge initial data or Initialize hook state.
    // Given my hook implementation: `const [items, setItems] = useState<T[]>([]);`
    // I will make a small adjustment to local state here to manage the "merged" list if I can't easily change the hook,
    // OR I can use the hook's `items` but prevent it from fetching page 1 if I already have it?
    // My hook has `useEffect(() => fetchData(1, true), ...)` which triggers on mount.
    // If I want to use SSR data for SEO, I should render SSR data initially.
    // Strategy: 
    // 1. Render `initialProducts`.
    // 2. Init hook with `page: 2` and `items: initialProducts`?
    // My hook is designed for pure client side refetch mostly.
    // Let's modify the usage pattern: 
    //   - Pass initial data to the Hook? 
    //   - Or Just use the Hook for "more" items and maintain a combined list?
    // Let's wrapping it:
    //   - We show `allProducts` which starts as `initialProducts`.
    //   - The hook fetches page 2, 3...
    //   - Actually, if I just start the hook at page 2, it might complicate search/sort state logic if I owned that in hook.
    //   - But Homepage is simple: just "Daily Discoveries". No filtering exposed to user here (except category links which are new pages).
    //   - So, I can just use a separate state `moreItems` from hook starting at page 2.

    // Revised Strategy:
    // - Render initial items.
    // - Use hook starting at page 2? The hook I wrote starts at page 1 on mount.
    // - I will just use the hook as is for simplicity, BUT strict SEO prefers initial content.
    // - If I use the hook as is, it re-fetches Page 1 on mount => Wasteful double fetch.
    // - I'll update the component to manually handle the list state to incorporate initial data + infinite scroll.
    // - Actually, I can just use a modified version of logic here without the generic hook, OR update the hook.
    // - Let's use the generic hook but separate the "Initial" view.
    // - Wait, if I replace the list with Client Component, the HTML source STILL contains the initial data if I pass it as prop and render it initialy.
    // - So:
    //   const [displayedProducts, setDisplayedProducts] = useState(initialProducts);
    //   ... useInfiniteScroll starting from page 2 ...

    // Let's try to pass `initialItems` to `useInfiniteScroll` to make it clean.
    // But I can't change the hook file easily without another round of edits. 
    // I will implement the logic locally in this component using the same pattern, 
    // ensuring seamless appending.

    const [items, setItems] = useState<Product[]>(initialProducts);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [loading, setLoading] = useState(false);
    const fetchingPageRef = useRef<number | null>(null); // Prevent duplicate fetches

    // Intersection Observer
    const { lastElementRef } = useCustomObserver({ loading, hasMore, setPage });

    useEffect(() => {
        if (page > 1) {
            fetchMoreItems(page);
        }
    }, [page]);

    const fetchMoreItems = async (pageNum: number) => {
        // Prevent duplicate fetches for same page
        if (fetchingPageRef.current === pageNum) return;
        fetchingPageRef.current = pageNum;

        setLoading(true);
        try {
            const query = `page=${pageNum}&limit=12${additionalApiParams ? `&${additionalApiParams}` : ''}`;
            const res = await fetch(`/api/products?${query}`);
            const data = await res.json();
            if (data.data) {
                setItems(prev => [...prev, ...data.data]);
                setHasMore(pageNum < data.pagination.totalPages);
            } else {
                setHasMore(false);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
            fetchingPageRef.current = null;
        }
    };

    return (
        <>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {items.map((product, index) => {
                    const isLast = index === items.length - 1;
                    return (
                        <div key={product.id} ref={isLast ? lastElementRef : null}>
                            <ProductCard product={product} />
                        </div>
                    );
                })}
            </div>
            {loading && (
                <div className="flex justify-center items-center py-4 mt-4">
                    <div className="w-6 h-6 border-2 border-[#004d35] border-t-transparent rounded-full animate-spin"></div>
                </div>
            )}
            {!hasMore && items.length > 0 && (
                <div className="text-center py-8 text-gray-400 text-sm">
                    已經到底了
                </div>
            )}
        </>
    );
}

// Minimal Observer Hook Helper since I can't import the internal one from useInfiniteScroll if it's not exported well or if logic differs for "Initial Page 2" start.
// I'll just inline a simple one or duplicate the small helper.

function useCustomObserver({ loading, hasMore, setPage }: any) {
    const observer = useRef<IntersectionObserver | null>(null);
    const lastElementRef = useCallback((node: HTMLElement | null) => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage((prev: number) => prev + 1);
            }
        });
        if (node) observer.current.observe(node);
    }, [loading, hasMore, setPage]);
    return { lastElementRef };
}
