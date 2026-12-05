# TripShelf Gemini Worker 部署與安全設定

> 狀態（2026-12-05）：**Worker 程式碼與網站介面已提交，沒有部署至 Cloudflare，也未取得正式 API Key。** 本文件是將來完成帳號授權後的設定指南，不代表 Gemini 已連通。

## 架構

- 靜態前端：GitHub Pages 的 `https://mitsuiwei.github.io/reels-trip-organizer/`
- 獨立後端：Cloudflare Worker `tripshelf-gemini-api`，預期 `https://<worker-name>.<account>.workers.dev`
- 模型：Google Gemini；預設 `gemini-3.5-flash-lite`（可用性以 AI Studio 專案為準）
- 防濫用：Cloudflare Turnstile 驗證與固定網站 Origin 檢查。正式公開營運前還應增加 Cloudflare 防火牆／頻率限制。
- **無法讀取 Instagram Reels 本身。** 所有分類只根據使用者貼上的標題、描述、字幕或備註，不得把網址視為影片的解析結果。

## 尚需的外部資源

1. Cloudflare 帳號的 Worker 部署權限；目前沒有與這段對話連通的 Cloudflare 部署工具或授權。
2. Google AI Studio 建立的 Gemini API Key，確認免費額度與可用模型（不同專案／地區可能不同）。
3. Cloudflare Turnstile Widget，允許網域 `mitsuiwei.github.io`，取得 **公開 site key** 與 **私密 secret key**。

不要把 API Key 或 Turnstile Secret 貼進聊天、GitHub 或前端 `config.js`；只應儲存在 Cloudflare Worker Secrets。

## 部署操作（授權具備後）

```bash
cd reels-trip-organizer/worker
npx wrangler deploy
npx wrangler secret put GEMINI_API_KEY
npx wrangler secret put TURNSTILE_SECRET
```

執行 `wrangler deploy` 的環境必須已授權登入 Cloudflare，或由安全的 CI 取得部署權限。兩個 `secret put` 指令會在終端安全讀取密鑰，不應將值放進 shell 指令或 repo。

部署成功後，調整前端公開設定 `reels-trip-organizer/config.js`：

```js
window.TRIPSHELF_AI = Object.freeze({
  apiBase: "https://your-worker.your-account.workers.dev",
  turnstileSiteKey: "your-public-turnstile-site-key"
});
```

注意 **兩個前端欄位都是公開值**；`GEMINI_API_KEY` 與 `TURNSTILE_SECRET` 永遠不能出現在前端。

打開 `https://<worker-url>/health` 只會回傳設定狀態（需由允許的 GitHub Pages Origin 發出請求）。完整請求需取得有效 Turnstile token，Worker 會校驗來源主機與 action。

## 資料與個資

- 貼到 Gemini 的文字會由 Google 處理。免費方案的資料使用、保存和服務條款，應以發布當下 Google 的官方條款為準。避免上傳私人資訊。
- Worker 使用 `Cache-Control: no-store`，不持久保存使用者輸入；但上游供應商仍可能依其政策處理內容。
- 目前收藏只存瀏覽器 localStorage，不與 Worker 同步。
- 沒有從 Instagram 抓取字幕、影片、評論或帳號資料的功能。

## 驗證狀態

目前在隔離的模擬測試環境驗證過後端主要處理分支：
- 非允許 Origin：403
- 使用者文字不足：422
- Worker secrets 未設定：503
- 假 Turnstile 與假 Gemini 成功回覆：200、分類為 restaurant、`videoAnalyzed: false`

以上**不是真實 Gemini API 串接成功**，也不是已上線的 Cloudflare Worker；要等部署權限和密鑰具備後才能端對端驗收。

## 後續需要真正驗收

- Worker Secrets 存在、部署正常、官方模型可用，且 API 回應成功。
- 真實 Turnstile challenge 與重播／過期驗證測試。
- 網站在手機與桌機的操作，以及 API 429、5xx、逾時狀況。
- 依流量與商業用途補上速率限制、隱私說明、模型供應商條款檢查。
