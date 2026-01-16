/**
 * Firebase Storage 圖片批次縮放腳本 (Batch Resize Script)
 * 功能：遍歷指定 Bucket，將圖片縮放至 512x512 並轉換為 WebP 格式
 * 依賴套件：npm install firebase-admin sharp p-limit
 */

const admin = require('firebase-admin');
const sharp = require('sharp');
// const pLimit = require('p-limit'); // ESM only package


// 初始化 Firebase Admin (請下載 Service Account Key)
// 注意：如果找不到 key 檔案，請設定環境變數 GOOGLE_APPLICATION_CREDENTIALS
let serviceAccount;
try {
    serviceAccount = require('../service-account-key.json');
} catch (e) {
    console.log('未找到 service-account-key.json，嘗試使用默認憑證或是環境變數...');
}

const config = {
    credential: serviceAccount ? admin.credential.cert(serviceAccount) : admin.credential.applicationDefault(),
    projectId: 'bookstore01-fc513',
    storageBucket: 'bookstore01-fc513.firebasestorage.app'
};

// 如果專案已經初始化過，就不重複初始化
if (!admin.apps.length) {
    admin.initializeApp(config);
}

const bucket = admin.storage().bucket(); // 使用預設 bucket
const TARGET_WIDTH = 512;
const TARGET_HEIGHT = 512;
const CONCURRENCY_LIMIT = 10; // 同時處理的檔案數量，避免頻寬耗盡

async function processBucket() {
    // Dynamic import for p-limit
    const { default: pLimit } = await import('p-limit');
    const limit = pLimit(CONCURRENCY_LIMIT);

    console.log('🚀 開始執行批次圖片縮放作業...');

    const options = {
        prefix: 'products/', // 假設您的圖片存放在 products 資料夾下
        autoPaginate: false, // 關閉自動分頁以手動控制記憶體
        maxResults: 50       // 每次 API 請求獲取 50 個檔案
    };

    let pageToken = null;
    let processedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    do {
        if (pageToken) options.pageToken = pageToken;

        // 1. 獲取檔案列表
        // 檢查 bucket 是否存在
        try {
            const [exists] = await bucket.exists();
            if (!exists) {
                console.error('Bucket 不存在或是無法存取，請檢查權限');
                return;
            }
        } catch (e) {
            console.error('Bucket 存取錯誤:', e.message);
            return;
        }

        const [files, nextQuery] = await bucket.getFiles(options);
        pageToken = nextQuery ? nextQuery.pageToken : null;

        // 2. 過濾需要處理的檔案
        const tasks = files.map(file => limit(async () => {
            // 檢查是否為圖片
            if (!file.name.match(/\.(jpg|jpeg|png|webp)$/i)) return;

            // 檢查是否已經是縮圖 (避免遞迴處理縮圖)
            if (file.name.includes('_512x512')) return;

            // 定義目標檔案名稱 (例如: shoe.jpg -> shoe_512x512.webp)
            const thumbFileName = file.name.replace(/\.[^/.]+$/, "") + `_${TARGET_WIDTH}x${TARGET_HEIGHT}.webp`;
            const thumbFile = bucket.file(thumbFileName);

            try {
                // 檢查目標縮圖是否已存在 (冪等性檢查)
                const [exists] = await thumbFile.exists();
                if (exists) {
                    skippedCount++;
                    // console.log(`⏩ 跳過 (已存在): ${thumbFileName}`);
                    return;
                }

                console.log(`🔄 處理中: ${file.name}`);

                // 下載檔案到記憶體
                const [buffer] = await file.download();

                // 使用 Sharp 進行高效能縮放與轉檔
                const resizedBuffer = await sharp(buffer)
                    .resize(TARGET_WIDTH, TARGET_HEIGHT, {
                        fit: 'cover',      // 裁切模式：填滿 512x512，多餘部分裁切
                        position: 'center' // 從中間裁切
                    })
                    .webp({ quality: 80 }) // 轉換為 WebP 且品質設為 80%
                    .toBuffer();

                // 上傳縮圖
                await thumbFile.save(resizedBuffer, {
                    metadata: {
                        contentType: 'image/webp',
                        // 設定快取標頭，這對效能至關重要
                        cacheControl: 'public, max-age=31536000',
                        metadata: {
                            originalName: file.name
                        }
                    }
                });

                // Make the file public
                await thumbFile.makePublic();

                processedCount++;
                console.log(`✅ 上傳成功: ${thumbFileName}`);

            } catch (err) {
                errorCount++;
                console.error(`❌ 處理失敗 ${file.name}:`, err.message);
            }
        }));

        // 等待當前批次完成
        await Promise.all(tasks);

    } while (pageToken);

    console.log('🎉 作業完成總結:');
    console.log(`- 成功處理: ${processedCount}`);
    console.log(`- 跳過既有: ${skippedCount}`);
    console.log(`- 失敗檔案: ${errorCount}`);
}

processBucket().catch(console.error);
