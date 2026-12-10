# PaperCraft｜英文學術論文精讀互動指南

🌐 **線上公開網址（點此直接開啟）**：<https://zyiczy.github.io/Paper-read/>

專為專題生與研究生設計的純靜態互動式論文閱讀學習網頁，採用**深藍與純白（Deep Navy & Crisp White）**學術期刊配色，無需建置步驟即可直接部署於 GitHub Pages。

## 核心功能

1. **快速痛點診斷入口**：針對「看到英文就想睡」、「長難句看不懂」、「不確定有沒有真懂」、「組會不知道報什麼」四種常見情境一鍵導向。
2. **三遍閱讀法（Three-Pass Approach）**：拆解 Pass 1（5–10 分鐘篩選）、Pass 2（1 小時掌握脈絡）、Pass 3（3–5 小時重現與批判），附帶可儲存進度的實戰檢核清單。
3. **IMRaD 論文結構解剖與黃金閱讀順序**：解析各章節目的、必問問題與常見英文訊號詞。
4. **互動式英文論文精讀實驗室**：
   - 內建 2 篇不同領域的模擬英文論文（AI/CS 與 環境工程/生醫材料）。
   - **導師逐步導讀模式**、**中文對照開關**、**長難句 S/V/O/M 結構拆解**、**專業詞彙點擊語用解析**、**段落語意標籤（痛點／方法／結果／限制）**。
5. **三層次精熟度測驗**：涵蓋 Pass 1 基礎理解、Pass 2 實驗與消融剖析、Pass 3 批判思考，每題皆附詳解與一鍵跳回原文高亮證據句，並產出分項閱讀能力診斷。
6. **5C 論文筆記 & 組會 3 分鐘腳本產生器**：自動儲存於瀏覽器 `localStorage`，支援一鍵複製 Markdown（貼入 Notion / Obsidian）或下載 `.md` 檔。
7. **英文論文訊號詞速查表 & 精讀限時器**：內建可搜尋篩選的高頻學術訊號詞庫，以及 Pass 1/2/3 計時器。

## 如何部署至 GitHub Pages

1. 將程式碼推送至 GitHub Repository 的 `main` 分支。
2. 前往 GitHub Repository 頁面的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 選擇 **Deploy from a branch**。
4. Branch 選擇 `main`、資料夾選擇 `/ (root)`，點擊 **Save**。
5. 等待約 1–2 分鐘，即可透過 `https://<你的帳號>.github.io/Paper-read/` 開啟網頁。
