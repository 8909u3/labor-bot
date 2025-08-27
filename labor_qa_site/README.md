# 勞資問答機器人（前端免金鑰、後端代叫 OpenAI）

本版本修正：
1. **移除前端金鑰欄位**，避免公開金鑰風險。
2. **修正「無回應」**：改由後端 `/api/ask` 轉呼叫 OpenAI，前端只跟自家後端溝通。
3. **新增「快速提問」**：點擊即回傳你定義的**標準答案**（不經過模型）。

---

## 如何佈署（Vercel 範例）
1. 建立專案（將此資料夾整包上傳）。
2. 設定環境變數：`OPENAI_API_KEY=你的金鑰`。
3. 佈署後，前端會呼叫 `https://你的網域/api/ask`。

> 其他環境（Netlify / Cloudflare / 自架 Node）亦可，重點是提供一個 POST `/api/ask` 並在伺服器端帶上 `OPENAI_API_KEY` 轉呼叫 OpenAI。

---

## 修改「快速提問」清單
開啟 `index.html`，搜尋 `QUICK_QA` 陣列，按下列格式新增或修改：

```js
const QUICK_QA = [
  { label: "按鈕顯示文字", question: "點擊時會貼上的提問", answer: "直接回覆給使用者的標準答案" }
];
```

- `label`：側邊欄按鈕文字
- `question`：貼到對話區的「使用者訊息」
- `answer`：直接回覆的「標準答案」（支援換行）

---

## 常見錯誤排查
- 前端顯示「伺服器回應錯誤：404/500」：確認後端是否已上線、路徑為 `/api/ask`。
- 後端提示「後端尚未設定 OPENAI_API_KEY」：請在主機環境變數設定金鑰（**只放後端**）。
- 有跨域問題（CORS）：本範例已開啟 `Access-Control-Allow-Origin: *`。若你要限制網域，請修改 `api/ask.js`。

---

## 法規聲明
頁面文案僅供資訊參考，非法律意見；涉及重大權益，請洽地方勞工局或律師。


---

## Cloudflare Pages 佈署說明（本包已內建 Pages Functions）
1. 將整個資料夾上傳到 Cloudflare Pages（或連動 Git）。
2. 在 **Settings → Environment variables** 新增：`OPENAI_API_KEY`。
3. 重新 Deploy。前端會呼叫同網域的 **POST `/api/ask`**，由 `functions/api/ask.js` 代叫 OpenAI。
4. 「快速提問」請在 `index.html` 搜尋 `QUICK_QA` 陣列修改即可。

> 如果你過去使用的是 Vercel/Netlify 的 `/api/ask.js`，那個檔案已由 **Pages Functions** 版本取代，避免 405 錯誤。
