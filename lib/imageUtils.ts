/**
 * 將圖片 URL 轉換為優化後的 512x512 WebP 縮圖 URL
 * @param url 原始圖片 URL
 * @returns 優化後的縮圖 URL
 */
export const getThumbnailUrl = (url: string | null | undefined): string => {
    if (!url) return '';
    
    // 目前直接回傳原圖，未來若有 Supabase 的 Resize 功能可在此實作
    return url;
};

