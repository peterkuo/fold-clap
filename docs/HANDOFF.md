# 專案交接（fold-clap）

## 目標與使用情境
- 建立原創純靜態離線網頁遊戲 **《FOLD 摺紙 / 對摺拍殺》（`fold-clap`）`v002 · Beta`**。
- 支援手機單指全盤拖曳折紙與按住邊緣方向箭頭預覽（移開取消、放開對摺），提供即時 2.5D 半透明折紙預覽、淡雙色奇偶格紋、重合拍碎金紅鎖定光暈、≥3 對震波目標預覽框、每日一紙終局餘震特效、WebAudio 合成音效、防誤觸二次確認重開、Top Layer Toast、`navigator.share` 原生分享與剪貼簿回退。

## 使用者已確認的偏好、專案例外及原因
- 首發試玩版標記為 `v001 · Beta`（`version.js` 維持 `const RELEASE = 'v001';`，UI 顯示 `v001 · Beta`）。
- 保留 `by TaiOne` 純文字（不可點擊）、MIT License、零外部 CDN／音檔、`site.js` GoatCounter 固定路徑 `/fold-clap/`。
- 遊戲 UI 完整支援 `zh-TW` 與 `en`（其他 16 語系保留範本外殼與說明頁，遊戲內文字自動回退英文）。
- 本輪未更動 `webApps` 公開目錄（依主協調者指示，由主協調者統一收尾）。

## 檔案分工、資料保存、版本與快取機制
- `engine.js`：純邏輯引擎（6×6 盤面、摺線鏡像、重合拍碎、落單移印、壽命 4→0 倒數、≥2 對時間共振 +1 上限 4、≥3 對紙張震波、無盡補點防孤兒死局、每日一紙 Mulberry32 與終局餘震清場、段位、Emoji 戰報）。
- `app.js`：Canvas 2.5D 折紙繪製、和紙程序化紋理、單指全盤拖曳與摺線按鈕控制、粒子與震波動畫、WebAudio 合成音效、對稱圖騰繪製、`localStorage` 紀錄保存。
- `index.html`、`style.css`：無印和紙極簡高對比介面，`touch-action: none` 防手勢捲動，0px 水平溢位。
- `site.js`、`sw.js`、`download.js`、`versions.js`、`locales.js`：沿用 `webapp-kit` 離線快取、版本隔離與 GoatCounter 機制。
- `localStorage` 鍵：`fold-clap.language`、`fold-clap.stats.v1`（最高分、最高單摺、每日最佳摺數、靜音狀態）。

## 單檔離線版產生與驗收、授權和素材來源
- 透過 `node tools/prepare-preview.mjs` 產生 `offline.html`（內嵌 `engine.js`、`app.js`、`locales.js`、`version.js`、`style.css` 與 MIT `LICENSE`）。
- 全部視覺紋理、圖示（`tools/icons.mjs` 產生）與音效皆為純程式生成，無第三方素材或外部 CDN。

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/fold-clap`（public, branch `main`）
- GitHub Pages：`https://peterkuo.github.io/fold-clap/`（source: `main` `/`）

## 已測項目與結果、實機待測項目
- **v002 修繕摘要（依 `docs/REVIEW.md` Top 3 與關鍵 Bug）**：
  1. 邊緣 20 顆摺線鈕改為方向箭頭 SVG + `pointerdown` 按住預覽、滑出取消、`pointerup` 才摺，補齊方向 `aria-label` 與鍵盤焦點預覽；底部 `#restartBtn` 於 0 摺停用、進行中改為 2.8 秒二次確認（R099）。
  2. UI 全面去 Emoji 化（靜音鈕與 5 段位改純線條 SVG，版號去膠囊改純文字）；`<select id="language">` 收進「？」說明視窗；每日模式隱藏段位欄、0 摺隱藏底部 `#shareBtn`、縮小 `--top-gap` 並將 `--board-size` 放寬至 `56dvh`（R100）。
  3. 補齊和紙淡雙色奇偶格紋、`previewFold` ≥3 對震波目標鎖定框、每日一紙 `finalEchoTarget` 光環粒子音效與第 7 條規則說明、`prefers-reduced-motion` 動畫降階、`navigator.share` 優先＋剪貼簿回退、`buildShareReport` 超過 24 摺補 `…(+N)`、以及 `popover="manual"` Top Layer Toast（R098）。
- `node tools/prepare-preview.mjs`：進版至 `v002` 並重建 `offline.html`。
- `node --test tools/verify.mjs`：18/18 全數通過。
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs fold-clap`：PASS（0 error, 0 warn）。
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs fold-clap`：PASS（5/5 gates）。
- 引擎新增邏輯（`shockwaveTarget` 預覽、`…(+N)` 戰報截斷標記）驗證通過。
- 待實機確認：iOS Safari / Android Chrome 加入主畫面後的手指拖曳折紙手感與按住邊緣箭頭取消距離。

## 已知限制與下一步
- 本輪為 `v002 · Beta`；後續可視玩家回饋評估每日一紙目標摺數（Par）與含對稱圖騰 PNG 戰報圖卡匯出。
- `webApps` 公開清單登記維持未動（依指示暫不加入公開目錄）。

## Wave 3 CSS 回補（v003，2026-12-27）
- 補齊全域 `[hidden] { display: none !important; }`（R105），並修正手機 390px 下 `.board-frame` `--board-size`（`calc(100vw - 56px)` -> `calc(100vw - 84px)`）以消除 `section.stage-wrap` 內部水平溢位。
- 升版 `v002 -> v003` 並重建 `offline.html`；`verify.mjs`、`stability-lint` 0 error、`stability-smoke` 8/8 PASS。
