import { useState, useEffect, useCallback, useRef } from 'react';

interface PaginationResult<T> {
    data: T[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

interface UseInfiniteScrollOptions {
    apiEndpoint: string;
    limit?: number;
    additionalParams?: Record<string, string>;
}

export function useInfiniteScroll<T>({ apiEndpoint, limit = 12, additionalParams = {} }: UseInfiniteScrollOptions) {
    const [items, setItems] = useState<T[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [total, setTotal] = useState(0);

    // Ref to store observer
    const observer = useRef<IntersectionObserver | null>(null);

    // Keeps track of the last element in the list
    const lastElementRef = useCallback((node: HTMLElement | null) => {
        if (loading) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                setPage(prevPage => prevPage + 1);
            }
        }, { threshold: 0.5 }); // Trigger when 50% visible

        if (node) observer.current.observe(node);
    }, [loading, hasMore]);

    // Fetch data
    const fetchData = useCallback(async (pageNum: number, isReset: boolean = false) => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({
                page: pageNum.toString(),
                limit: limit.toString(),
                ...additionalParams
            });

            console.log(`📡 Fetching ${apiEndpoint}?${params.toString()}`);

            const res = await fetch(`${apiEndpoint}?${params.toString()}`);
            if (!res.ok) throw new Error('Failed to fetch data');

            const data: PaginationResult<T> = await res.json();

            setItems(prev => {
                // If reset (e.g. search changed), just return new data
                if (isReset) return data.data;

                // Filter out duplicates just in case
                const newItemIds = new Set(data.data.map((item: any) => item.id));
                const filteredPrev = prev.filter((item: any) => !newItemIds.has(item.id));
                return [...filteredPrev, ...data.data];
            });

            setTotal(data.pagination.total);
            setHasMore(pageNum < data.pagination.totalPages);

        } catch (err: any) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [apiEndpoint, limit, JSON.stringify(additionalParams)]);

    // Initial fetch and Reset when params change
    useEffect(() => {
        // Reset state
        setPage(1);
        setHasMore(true);
        fetchData(1, true); // True = Reset
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(additionalParams)]); // Deep compare params to avoid loops

    // Fetch when page increments (triggered by observer)
    useEffect(() => {
        if (page > 1) {
            fetchData(page, false);
        }
    }, [page, fetchData]);

    // Manual refresh helper
    const refresh = () => {
        setPage(1);
        fetchData(1, true);
    };

    return {
        items,
        loading,
        error,
        hasMore,
        lastElementRef,
        total,
        refresh
    };
}
