'use client';

import { useState } from 'react';
import Image, { ImageProps } from 'next/image';
import { getThumbnailUrl } from '@/lib/imageUtils';

interface ThumbnailImageProps extends Omit<ImageProps, 'src' | 'onError'> {
    src: string;
    alt: string;
}

/**
 * 優先載入縮圖，失敗時自動 fallback 到原圖
 * 適用於 Firebase Storage Resize Images 擴充（非同步生成縮圖）
 */
export function ThumbnailImage({ src, alt, ...props }: ThumbnailImageProps) {
    const thumbnailUrl = getThumbnailUrl(src);
    const [currentSrc, setCurrentSrc] = useState(thumbnailUrl);
    const [useFallback, setUseFallback] = useState(false);

    const handleError = () => {
        if (!useFallback && currentSrc !== src) {
            // 縮圖載入失敗，fallback 到原圖
            setCurrentSrc(src);
            setUseFallback(true);
        }
    };

    return (
        <Image
            src={currentSrc}
            alt={alt}
            onError={handleError}
            unoptimized={useFallback} // fallback 時使用 unoptimized 避免重複優化問題
            {...props}
        />
    );
}
