# Vercel Environment Variables Setup Guide

您的 Vercel 部署出現錯誤 (`net::ERR_ABORTED` 和 `CLIENT_FETCH_ERROR`)，這是因為 Vercel 尚未設定必要的環境變數。請按照以下步驟操作：

1.  進入 [Vercel Dashboard](https://vercel.com/dashboard)
2.  選擇您的專案 **`interior-web`**
3.  點擊上方選單的 **Settings** -> **Environment Variables**
4.  逐一新增以下變數 (請直接複製貼上)：

| Key | Value | 說明 |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://postgres.qjqicmkxyedwwnmutpkr:Web-75031229@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?pgbouncer=true` | 資料庫連線 (Pooler) |
| `DIRECT_URL` | `postgresql://postgres.qjqicmkxyedwwnmutpkr:Web-75031229@aws-1-ap-northeast-1.pooler.supabase.com:5432/postgres` | 資料庫連線 (Direct) |
| `NEXTAUTH_URL` | `https://interior-web-tau.vercel.app` | **重要**：您的部署網址 (移除 localhost) |
| `NEXTAUTH_SECRET` | `nZq5jWynYzbvlLA3O00Ea4m9Wkipqg4S5spLe9PqTHM=` | Auth 加密金鑰 |
| `SUPABASE_URL` | `https://qjqicmkxyedwwnmutpkr.supabase.co` | Supabase API 網址 |
| `SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqcWljbWt4eWVkd3dubXV0cGtyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1NDE2NTgsImV4cCI6MjA4NDExNzY1OH0.fNiZTUnGqCeuCavOj0Oomg8bytCQ7ElUVbPG2ssm7Oc` | Supabase 公開金鑰 |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFqcWljbWt4eWVkd3dubXV0cGtyIiwicm9sZSI6ImNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODU0MTY1OCwiZXhwIjoyMDg0MTE3NjU4fQ.N7cB6rSCWV_p2kN9CoBpx08QTDI9ajNtOC-DAOzWXno` | Supabase 管理金鑰 |

5.  **重要**：新增完畢後，請到 **Deployments** 頁面，點擊最新的部署右側的 **...** -> **Redeploy**，讓新的環境變數生效。

## 為什麼會發生錯誤？
- **圖片無法顯示**: 因為 Vercel 缺少 `SUPABASE_URL` 設定，導致無法生成正確的圖片連結。
- **登入錯誤**: 因為 `NEXTAUTH_URL` 預設為 localhost，與 Vercel 的網域不符。
- **頁面崩潰**: 因為 `DATABASE_URL` 可能未設定，導致無法連線到資料庫抓取商品。
