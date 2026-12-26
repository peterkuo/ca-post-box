# ca-post-box 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

## 本專案特有需求與分類標記

- **地區色彩分類**：**(A) 硬法規／硬格式地區限定**（`data-region="CA"`，綁定加拿大郵政 Canada Post 國內均一價箱尺寸、5 kg 上限與 Regular Parcel 6,000 / Expedited 5,000 材積係數）。
- **語系例外（Beta 期）**：依 `languages.md` 與專案開發指示，**Beta 期介面語系僅提供加拿大英文 `en`（en-CA 拼字與術語）與加拿大法文 `fr`（fr-CA）**，免於 Beta 期硬翻 18 語系 UI；**轉正（移除 Beta）前再補齊 18 語系介面**。`tools/directory-names.json` 則維持完整 18 語系簡短名稱並註明適用地區（Canada）。
- **免責聲明**：凡試算結果區與「？」說明頁須明示「僅供本機試算參考，非正式報價或法律／稅務意見」及依據之 2025/2026 Canada Post 公開規格來源（`canadapost-postescanada.ca`）。
- **目標遠端**：`peterkuo/ca-post-box`（本對話禁止自行建倉或推送，交由 GH 發布員統一發布）。

## 共用流程

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes ca-post-box`，核對收件匣和適用範圍。
- App 交付內容修改後執行 `node tools/prepare-preview.mjs` 建置單檔，再跑 `node --test tools/verify.mjs`、共用庫 `stability-lint.mjs ca-post-box` 與 `stability-smoke.mjs ca-post-box`。
- 保留「？」歷史版本與 `v001 · Beta` + `by TaiOne` 純文字署名格式。
