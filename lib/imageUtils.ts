/**
 * 將圖片 URL 轉換為優化後的 512x512 WebP 縮圖 URL
 * @param url 原始圖片 URL
 * @returns 優化後的縮圖 URL
 */
export const getThumbnailUrl = (url: string | null | undefined): string => {
    if (!url) return '';

    // 如果不是 Firebase Storage 的 URL，直接返回原圖
    // (您可以根據需求放寬這個限制，但目前假設只處理 Firebase 的圖)
    if (!url.includes('firebasestorage')) {
        return url;
    }

    // 檢查是否已經是優化過的 URL，避免重複處理
    if (url.includes('_512x512.webp')) {
        return url;
    }

    try {
        const urlObj = new URL(url);
        const pathname = urlObj.pathname;

        // 處理副檔名： .jpg, .jpeg, .png, etc. → _512x512.webp
        const newPathname = pathname.replace(/(\.[a-zA-Z0-9]+)$/, '_512x512.webp');

        if (newPathname === pathname) {
            // 替換失敗 (可能沒有副檔名?)，直接回傳原圖
            return url;
        }

        urlObj.pathname = newPathname;

        // 移除 token，縮圖應設為 public access
        urlObj.search = '?alt=media';

        return urlObj.toString();
    } catch (e) {
        console.error('Error parsing URL:', e);
        return url;
    }
};

