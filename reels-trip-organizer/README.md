# 旅收 TripShelf — 日本旅遊 Reels 收藏整理

[開啟網站](https://mitsuiwei.github.io/reels-trip-organizer/)

第一版 MVP，使用繁體中文，純前端靜態網頁。放在 `MitsuiWei.github.io` 的獨立 `reels-trip-organizer/` 資料夾，不修改原本網站首頁。

## 已完成（2026-12-05）
- 貼上合法 Instagram Reel / 貼文連結建立收藏。
- 收藏標題、分類（餐廳、景點、購物、住宿、其他）、城市、店名與備註。
- 搜尋、分類篩選、修改、刪除、重複連結檢查。
- 地點總覽，以及以文字查詢打開 Google 地圖。
- 使用 localStorage 保存到目前瀏覽器。
- 匯出、匯入 JSON 備份，適合更換瀏覽器或裝置時手動遷移。
- 依使用者輸入文字進行**關鍵字**分類建議（**不是 LLM**）。

## 目前限制
1. 這不是 Instagram 官方授權的內容讀取工具。純 GitHub Pages 網站無法保證取得任意 Reel 的影片、字幕、旁白或店家名稱。
2. 網站**尚未連接 Gemini 或其他 LLM API**，不能聲稱已經自動理解影片。
3. 資料只存在瀏覽器 localStorage；沒有登入、雲端同步或多人帳號。清理網站資料時可能會失去收藏，請定期匯出 JSON。
4. 地點頁只有列表和外部 Google 地圖搜尋，尚未提供站內地圖。
5. 尚未串接廣告或分析追蹤。
6. GitHub Pages 只能部署靜態網頁，任何 LLM API Key 都**不可以寫進這個公開網頁或 GitHub 儲存庫**。

## 使用方式
1. 開啟 [網頁](https://mitsuiwei.github.io/reels-trip-organizer/)。
2. 點「新增 Reels」，貼上 Instagram 影片連結。
3. 輸入標題，選擇分類；必要時補充城市、店名、備註。
4. 儲存後可在「我的收藏」搜尋、篩選、編輯或刪除。
5. 到「地點總覽」從城市出發查看已收藏的地點。
6. 定期點「備份 JSON」匯出檔案。

## 後續優先順序
- P1：透過安全後端整合 LLM 文字分類（例如 Cloudflare Workers 的 Secret 保存 API Key），再讓前端呼叫；模型 ID / 免費額度視當時官方規定與使用者帳號而定。
- P1：有可合法取得的貼文文字時自動解析，若讀不到就明確顯示待補資料，不憑空產生店名。
- P2：帳號登入、伺服器資料庫及跨裝置同步。
- P2：去重複店家、站內地圖及行程規劃。
- P3：實際使用量驗證、產品隱私政策及廣告導入。

## GitHub Pages
本專案位於主儲存庫 `main/reels-trip-organizer/index.html`。若 Pages 使用 `main / (root)` 發布，路徑即為 https://mitsuiwei.github.io/reels-trip-organizer/ 。[GitHub Pages 官方說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
