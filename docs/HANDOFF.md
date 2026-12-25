# 專案交接（fold-clap）

## 目標與使用情境
- 建立全新原創純靜態離線網頁遊戲 **《FOLD 摺紙 / 對摺拍殺》（`fold-clap`）`v001 · Beta`**。
- 支援手機單指全盤拖曳折紙與桌機滑鼠拖曳／點擊邊緣摺線點，提供即時 2.5D 半透明折紙預覽、重合拍碎金紅鎖定光暈、落單移印虛線落點預告、WebAudio 合成音效、無盡模式與每日一紙（Mulberry32 確定性種子）及一鍵複製 Emoji 摺痕戰報。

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
- `node --test tools/verify.mjs`：全數通過（含 18 語系 `directory-names.json`）。
- 核心演算法單元測試（重合、移印、奇偶、壽命上限 4、時間共振、紙張震波、無盡防孤兒、每日種子確定性）：全數通過。
- 待實機確認：iOS Safari / Android Chrome 加入主畫面後的手指拖曳折紙手感與音效音量平衡。

## 已知限制與下一步
- 本輪為 `v001 · Beta` 試玩版；後續可視玩家回饋調整難度曲線、加入更多每日謎題變化或連擊視覺回饋。
- `webApps` 公開清單登記待主協調者統一收尾。
