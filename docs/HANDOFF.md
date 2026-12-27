# ca-post-box 接手紀錄

> **發布狀態：待 GH 發布員統一建倉發布**
> - 地區分類：**(A) 硬法規／硬格式地區限定**（`data-region="CA"`）
> - Beta 語系設定：`en`（加拿大英文 en-CA）與 `fr`（加拿大法文 fr-CA）；`tools/directory-names.json` 已填妥完整 18 語系名稱（附註 Canada）
> - 目標遠端：`peterkuo/ca-post-box`
> - 目標正式網址：`https://peterkuo.github.io/ca-post-box/`

## 施工前查核與適用條件

- 查核日期：2026-12-26（依 `webapp-kit` `AGENTS.md`、`design.md`、`languages.md`、`publishing.md`、`docs/TASTE.md`）。
- 目標裝置：全裝置（手機 `390×844` 單手操作與桌面 `1280×800` 雙欄並排皆已最佳化）。
- Siri 捷徑／多份主畫面／啟動設定：本工具屬單頁即時試算器，以 URL hash `#l=...&w=...&h=...&kg=...` 支援直達分享；無須多份主畫面隔離與 Siri 捷徑（R035/R038 不適用）。
- 分享按鈕（R053）：屬「帶參數／試算結果型」工具，主頁結果區置有「Share Result」按鈕，輸出可讀摘要＋帶參數網址，不夾帶追蹤參數。
- Beta 語系例外：`v001 · Beta` 依授權僅提供 `en` 與 `fr` 介面（預設 fallback `en`）；未來轉正移除 `Beta` 標記前須補齊 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。

## 預覽編號

- 目前版本：`v001`（介面顯示 `v001 · Beta by TaiOne`，`version.js` 為 `const RELEASE = 'v001';`）。
- 本機 `prepare-preview.mjs`、`offline.html` 與所有檢核皆已同步為 `v001`。

## 歷史版本

- `history/index.json` 為首發空陣列 `[]`，`tools/blocked-versions.json` 為 `[]`。

## 正式站瀏覽統計

- 使用 `taione` 的 GoatCounter，限定 `https://peterkuo.github.io/ca-post-box/`（及其 `index.html`），排除 query/hash 參數與本機／離線檔案。

## 共用測試清單

- 已執行 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add ca-post-box` 登記至本機測試清單（`catalog.local` 不進 Git）。

## GitHub 公開目錄與頂端驗收

- `tools/directory-names.json` 已填妥 18 語系簡短名稱並通過 `validateDirectoryNames(names, 'ca-post-box')` 驗證。
- `webApps` 收錄時須加上 `data-region="CA"` 標記。
- 頂端保留 `calc(env(safe-area-inset-top, 0px) + var(--top-gap))`（`--top-gap: clamp(32px, 5svh, 64px)`）。

## 專案狀態與已測結果

- **實作範圍**：
  - `calc.js`：Canada Post 預付均一價箱（XS `22.5×15.5×7.62 cm`、S `32×24×8 cm`、M `37.9×26×12 cm`、L `40.3×29.8×18.7 cm`，皆限 `5 kg`）自動旋轉適配檢核、`< 0.5 cm` 緊貼提醒、Regular Parcel（`÷ 6,000 cm³/kg`）與 Expedited/Xpresspost/Priority（`÷ 5,000 cm³/kg`）材積重換算、`0.5 kg` 進位計費與超規（`>200 cm` 單邊／`>300 cm` 長加圍／`>30 kg`）警告。
  - `index.html` / `style.css` / `app.js`：無印風格紙張質感介面、3 組常見加拿大包裹範例（馬克杯／冬衣／重書）、等寬防抖動數值、Clear 4 秒 Top-Layer Undo Toast、英吋／磅即時參考換算與結果區＋「？」免責聲明。
  - `tools/icons.mjs`：自製幾何包裹箱極簡雙色圖示（`180`/`192`/`512` PNG）。
- **自動化驗收（全部 PASS）**：
  - `node tools/prepare-preview.mjs`
  - `node --test tools/verify.mjs`
  - `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs ca-post-box`
  - `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs ca-post-box`
- **本機 Git**：已完成 `v001 · Beta` 乾淨本機提交（`main` 分支，尚未建置遠端或推送）。
- **待實機測試與下一步**：待 GH 發布員統一建立 `peterkuo/ca-post-box`、推送 `main`、啟用 Pages 並以 `data-region="CA"` 投遞公開目錄。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T11:37:38.689Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ca-post-box（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ca-post-box/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ca-post-box --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
