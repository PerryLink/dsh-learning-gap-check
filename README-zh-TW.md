# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-learning-gap-check` 是一款面向培訓與人力資源管理人員的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的能力差距與培養計畫台帳（員工表頭加每項能力一列），依據隨包規則庫 `rules/learning-gap-check.yaml`（`LG-001`–`LG-007`）逐列核對職位與能力項完備性、現有等級數值可解析性、差距等級算術閉環、培養措施責任人與完成期限及日期先後關係，輸出精確到列與欄的覆核差異清單。

![dsh-learning-gap-check 工具卡片截圖](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### 裝完後第一句試試

> 用自帶樣例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*（內建樣例：`samples/quickstart/input/LG-001-unsafe.json`）*

2. 在對話中使用隨包快速體驗樣例（`samples/quickstart/input/LG-001-unsafe.json`）：

```text
用自帶樣例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。
```

3. 如需在本機專案目錄離線復現預期結果，可執行：

```bash
pnpm run build && node samples/quickstart/run.mjs
```

預期摘要：`learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`，`skipped: 2`（完整結果見 `samples/quickstart/expected/result.json`）。

![快速上手運行截圖](docs/assets/quickstart.png)

## 核心能力

- **欄名自動歸一**：支援職位、能力項、要求等級、現有等級、差距等級、培養措施、責任人、完成期限、完成日期、狀態等中英文別名（忽略大小寫、空白、底線與連字號）。
- **差距算術與閉環核對（`LG-001`–`LG-003`、`LG-005`–`LG-006`）**：核對職位/能力項至少填寫一項、現有等級可解析為數字、差距等級嚴格等於要求等級減現有等級（容差 `0`）、已填培養措施須配齊責任人與完成期限，且完成期限不早於完成日期。
- **機構自訂口徑（`LG-004`、`LG-007`）**：支援在規則庫中配置差距觸發門檻與允許的培養狀態詞表；未配置時自動歸入 `skipped`，絕不靜默放行。
- **規則與程式碼分離**：7 條規則全部聲明於 YAML 中，載入期強制執行依據類型與嚴重級上限校驗（`derived-from-principle` 封頂 `warn`，`institutional-configuration` 封頂 `info`）。
- **解析提示透明上報**：除 `issues` 與 `skipped` 外，工具輸出亦附帶 `warnings` 陣列，集中提示未知欄名、不可解析日期等非致命問題。

## 工作原理

![dsh-learning-gap-check 工作流程圖](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

外掛註冊單一工具 `learning_gap_check`。呼叫時從本機檔案（`file`）或內嵌文字（`material`）載入 JSON/YAML 台帳，完成中英文欄名歸一後，依 `rules/learning-gap-check.yaml`（或透過配置替換的規則檔）依序執行 7 條規則，輸出結構化 `issues`（含列號、欄位名、發現值與預期說明）、`skipped` 清單及 `warnings`。

## 命令、工具與介面

| 工具名 | 作用 | 主要參數 |
|---|---|---|
| `learning_gap_check` | 對能力差距與培養計畫台帳執行 `LG-001`–`LG-007` 算術與閉環核對 | `file`、`material` |

完整外掛配置鍵、規則級參數、7 條規則明細及台帳格式範例見 [docs/configuration.md](docs/configuration.md)。外掛不新增獨立面板或斜線命令，結果透過 DSH 工具卡片渲染。

## 配置

外掛預設開箱即用，全部 5 個外掛配置鍵（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中調整；規則級參數（如 `LG-004` 門檻與 `LG-007` 狀態詞表）在 `rules/learning-gap-check.yaml` 中維護。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限聲明**：僅讀取使用者指定的本機材料檔案（`writes: []`、`network: false`、`external: []`），不連網、不呼叫模型、不寫入磁碟檔案、不保留材料副本。
- **審核邊界**：外掛僅列出台帳與規則之間的字面及算術差異，不判定員工是否勝任、考核是否客觀或培養措施是否奏效，也不替代人力資源與主管覆核；渲染層內建措辭守衛並固定附帶免責聲明。
- **標準口徑說明**：通用原則參考 GB/T 19025—2023（《品質管理 能力管理與人員發展指南》），因未附帶逐字條文，相關規則嚴重級封頂 `warn`；外掛亦不聲稱 GB/T 19025—2023 與 ISO 10015:2019 之間的採標關係。
- **未配置規則預設略過**：`LG-004`（`threshold: 0`）與 `LG-007`（`values: []`）出廠預設進入 `skipped`，空 `issues` 清單不代表未執行規則已通過。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行方式**：純本機離線，支援 Windows / macOS / Linux

## 擴充與進階

- **收窄檢查範圍**：在 profile patch 中設定 `onlyRules` 或 `disabledRules`，並配合 `skipNotes` 標註本機構培訓管理口徑。
- **啟用機構門檻與狀態詞表**：複製 `rules/learning-gap-check.yaml`，為 `LG-004` 設定 `threshold: 1`、為 `LG-007` 填入 `[未開始, 進行中, 已完成, 已驗收]`，再透過 `rulesFile` 指定新檔案。
- **Excel 台帳接入**：可先將 Excel 匯出為 JSON 或 YAML，再交給 `learning_gap_check` 單次核對一份台帳。

## FAQ

**Q：台帳裡的等級寫成「熟練」「掌握」或 A/B/C 會怎麼處理？**
A：`LG-002` 要求 `actualLevel` 可解析為數字，文字或字母等級會被報出。外掛不內建能力刻度對映，請先轉換為可比較的數值刻度，或將 `LG-002` 與 `LG-003` 一併加入 `disabledRules`。

**Q：為什麼 `LG-004` 和 `LG-007` 沒有報錯，是否說明已經通過？**
A：不是。兩者出廠參數留空，預設歸入 `skipped` 並說明未配置原因；只有配置本機構門檻與狀態詞表後才會實際執行。

**Q：台帳資料會被上傳或落盤快取嗎？**
A：不會。核對完全在本機行程內唯讀執行，不連網也不寫盤；報告僅在 DSH 對話紀錄中引用出錯儲存格內容與材料來源路徑。

## 生態與互操作

`dsh-learning-gap-check` 屬於 PerryLink DeepSeek Harness 外掛家族（99 個 Apache-2.0 外掛），可與 `dsh-essay-rubric-check` 等教學與點評核對外掛搭配使用。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。問題排查見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，變更紀錄見 [CHANGELOG.md](CHANGELOG.md)，安全揭露見 [SECURITY.md](SECURITY.md)。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
