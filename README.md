# SmartUtilBox

免費的個人理財試算工具與專欄，網址 <https://www.smartutilbox.com>。以 Astro + Tailwind CSS 產生純靜態網頁，部署在 Vercel，前面有 Cloudflare。

工具：房貸、買房 vs 租房、複利、定期定額、通膨、FIRE、投資組合、所得稅、匯率。每個工具都有中文版和英文版。

## 開發

需要 Node.js 24。

```sh
npm install
npm run dev               # http://localhost:4321
npm run build             # 輸出到 ./dist
npm run preview           # 預覽 ./dist
npx astro check           # 型別檢查，合併前要是 0 errors
node scripts/charts.mjs   # 重畫文章圖表
```

## 結構

| 位置 | 內容 |
| --- | --- |
| `src/pages/[...lang]/` | 中英文都有的頁面。同一個檔案會產生 `/mortgage/` 和 `/en/mortgage/` |
| `src/pages/blog/[slug].astro` | 文章頁 |
| `src/pages/coaching.astro`、`consulting.astro` | 服務說明頁，不給搜尋引擎收錄，也不放廣告 |
| `src/components/guides/` | 工具頁下方的說明與常見問題，英文版在 `en/` |
| `src/components/pages/` | 關於、隱私權、條款的英文內文 |
| `src/i18n/` | 介面文字。`global.ts` 是全站共用，`meta.ts` 是英文版的標題與描述，其他檔案對應同名的工具頁 |
| `src/lib/i18n.ts` | 有英文版的網址清單 |
| `src/lib/topics.ts` | 文章的主題分類，決定專欄列表的分組、文末的相關文章與相關工具 |
| `src/lib/incomeTax.ts` | 所得稅的額度、級距與計算 |
| `src/middleware.ts` | 建置時把 `data-i18n` 的位置填上該頁語言的文字，並把英文頁的站內連結改成英文版網址 |
| `src/layouts/BaseLayout.astro` | 共用版型、SEO 標籤、廣告與流量統計程式 |
| `src/content/blog/` | 文章（Markdown），英文版檔名以 `en-` 開頭 |
| `scripts/charts.mjs` | 產生 `public/charts/*.svg`，數字都在程式裡計算 |
| `vercel.json` | 安全性標頭、網址結尾斜線、舊網址轉址 |

工具的計算程式在各頁面底部的 `<script is:inline>`（所得稅除外，它使用 `src/lib/incomeTax.ts`）。部分頁面的程式寫在同一行，註解要用 `/* */`；用 `//` 會讓後面的程式全部失效。

圖表使用 Chart.js，只打包目前用到的部分。要用新的圖表類型時，先到 `src/components/ChartLib.astro` 註冊。

## 新增文章

1. 在 `src/content/blog/` 新增 `<slug>.md`。英文版用 `en-<slug>.md`，同名的兩篇會自動互相連結。

   ```yaml
   ---
   title: '文章標題'
   description: "搜尋結果顯示的摘要"
   pubDate: 2026-12-24
   updatedDate: 2026-12-24    # 選填，內容有修改時才加
   sources:                   # 選填，會列在文末的資料來源
     - title: '中央銀行：新聞稿標題'
       url: 'https://example.com/'
   ---
   ```

2. 把中文版的 slug 加到 `src/lib/topics.ts` 的主題裡。
3. 需要圖表時，在 `scripts/charts.mjs` 加一張並重新執行，文章內用 `<figure class="chart">` 放入。

內容原則：數字要有官方來源或可以重算；作者的經驗只寫真實發生過的；不推薦特定商品，也不預測價格。

## 新增有中英文版的頁面

1. 頁面放在 `src/pages/[...lang]/`，並設定 `export const getStaticPaths = langPaths`。
2. 把網址加到 `src/lib/i18n.ts` 的 `bilingualPaths`，英文頁的連結才會指向英文版。
3. 介面文字放在 `src/i18n/`，標題與描述放在 `meta.ts`。
4. 工具頁還要加到首頁（`index.astro` 的 `tools` 與 `global.ts` 的 `home-tool-*`）和 `Sidebar.astro`。

## 每年要更新

- **所得稅**：財政部通常在年底公告下一年度的額度。更新 `src/lib/incomeTax.ts` 的數字，並檢查所得稅頁面的年度與範例。

## 廣告

`BaseLayout` 的 `ads` 控制是否載入 AdSense。聯絡、隱私權、條款、404 和服務說明頁都關閉，因為 AdSense 不允許在沒有實質內容的頁面放廣告。`public/ads.txt` 是 AdSense 的驗證檔，不能刪除。

## 外部服務

| 服務 | 用途 |
| --- | --- |
| Vercel | 部署與流量統計（Web Analytics） |
| Google AdSense | 廣告 |
| Formspree | 聯絡表單與電子報訂閱 |
| open.er-api.com | 匯率換算的每日匯率 |
| Google Fonts | 英文字型 |

改用其他服務，或開始蒐集新的資料時，隱私權政策的中英文版也要一起更新。

## 部署

合併到 GitHub 的預設分支後，Vercel 會自動部署到正式站；其他分支會產生預覽版。

正式網址寫在 `astro.config.mjs` 的 `SITE_URL`，canonical、Open Graph 和 sitemap 都使用它。更換網域時，也要更新 `public/robots.txt` 的 Sitemap 網址。
