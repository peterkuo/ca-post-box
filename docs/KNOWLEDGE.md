# ca-post-box 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `ca-post-box` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 為加拿大寄件者提供 100% 本機離線、零上傳的快速試算工具：輸入長寬高（cm）與重量（kg），立即判斷能否塞進 Canada Post XS/S/M/L Flat Rate Box（5 kg 上限）以及與 Regular Parcel 材積重（÷ 6,000）計費差異。

### 🏛️ 不可動憲法原則
- (A) 類硬地區限定（`data-region="CA"`）：嚴格對齊加拿大郵政 Canada Post 公開規格，結果區與「？」說明頁必附參考免責聲明與依據來源。
- 嚴守 `TASTE.md`：無印良品式極簡實體工具氣質、零廉價 emoji 按鈕、等寬數字防抖動、100% 零外部執行期依賴。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「(A) 類硬地區限定、`data-region="CA"`；介面語系僅提供目標地區英文（en，符合 CA 當地拼字與術語，可選附法文 fr），免硬翻 18 語 UI；公開清單 `tools/directory-names.json` 仍須填齊 18 語系簡短名稱並註明適用地區。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜Flat Rate vs Regular Parcel 材積係數差異｜Canada Post Flat Rate Box（XS/S/M/L）採「裝得下、不超過 5 kg 即全國單一價」，但 Regular Parcel™ 採 `6,000 cm³/kg`、Expedited/Xpresspost™ 採 `5,000 cm³/kg` 且皆無條件進位至 `0.5 kg`。因此重物或蓬鬆輕物跨省寄送常是 Flat Rate 划算，但極輕小包近距離仍可能 Regular Parcel 較省，故介面同時呈現兩者計費重與單價估算（稅前參考價）而不硬代下單。
- `2026-12-26`｜Beta 語系精簡與目錄 18 語分離｜`locales.js` 在 `v001 · Beta` 僅收錄 `en` 與 `fr` 以維持加拿大雙語地道用詞與省 Token，`tools/verify.mjs` 對應調整檢查範圍；`tools/directory-names.json` 仍維持完整 18 語系以便 `webApps` 公開目錄批次收錄。未來若轉正移除 Beta，需補齊 18 語系 UI 並恢復 18 語驗收。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策（為何這樣做）
- `2026-12-26`｜自動正交旋轉適配＋<0.5 cm 緊貼提示｜寄件者測量長寬高順序常與紙箱不同，將輸入與箱規皆由大到小排序比較，消除方向誤判；並於最小餘隙 `< 0.5 cm` 時顯示緊貼提示避免紙箱厚壁或膠帶撐開裝不下。
- `2026-12-26`｜獨立 `calc.js` 純函式模組｜將箱規常數與幾何／材積試算拆入 `calc.js`，同時支援瀏覽器 `<script defer>`、`offline.html` 自動內嵌與 Node `verify.mjs` 單元測試。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
