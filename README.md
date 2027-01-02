# dsh-learning-gap-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,337**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-learning-gap-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-learning-gap-check` 是一款面向培训与人力资源管理人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的能力差距与培养计划台账（员工表头加每项能力一行），依据随包规则库 `rules/learning-gap-check.yaml`（`LG-001`–`LG-007`）逐行核对岗位与能力项完备性、现有等级数值可解析性、差距等级算术闭环、培养措施责任人与完成期限及日期先后关系，输出精确到行与栏的复核差异清单。

![dsh-learning-gap-check 工具卡片截图](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/LG-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
pnpm run build && node samples/quickstart/run.mjs
```

预期摘要：`learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`，`skipped: 2`（完整结果见 `samples/quickstart/expected/result.json`）。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **列名自动归一**：支持岗位、能力项、要求等级、现有等级、差距等级、培养措施、责任人、完成期限、完成日期、状态等中英文别名（忽略大小写、空格、下划线与连字符）。
- **差距算术与闭环核对（`LG-001`–`LG-003`、`LG-005`–`LG-006`）**：核对岗位/能力项至少填写一项、现有等级可解析为数字、差距等级严格等于要求等级减现有等级（容差 `0`）、已填培养措施须配齐责任人与完成期限、且完成期限不早于完成日期。
- **机构自定义口径（`LG-004`、`LG-007`）**：支持在规则库中配置差距触发阈值与允许的培养状态词表；未配置时自动归入 `skipped`，绝不静默放行。
- **规则与代码分离**：7 条规则全部声明在 YAML 中，加载期强制执行依据类型与严重级上限校验（`derived-from-principle` 封顶 `warn`，`institutional-configuration` 封顶 `info`）。
- **解析提示透明上报**：除 `issues` 与 `skipped` 外，工具输出还附带 `warnings` 数组，集中提示未知列名、不可解析日期等非致命问题。

## 工作原理

![dsh-learning-gap-check 工作流程图](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

插件注册单个工具 `learning_gap_check`。调用时从本地文件（`file`）或内联文本（`material`）加载 JSON/YAML 台账，完成中英文列名归一后，按 `rules/learning-gap-check.yaml`（或通过配置替换的规则文件）依次执行 7 条规则，输出结构化 `issues`（含行号、字段名、发现值与预期说明）、`skipped` 列表及 `warnings`。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `learning_gap_check` | 对能力差距与培养计划台账执行 `LG-001`–`LG-007` 算术与闭环核对 | `file`、`material` |

完整插件配置键、规则级参数、7 条规则明细及台账格式示例见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片渲染。

## 配置

插件默认开箱即用，全部 5 个插件配置键（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）均可在 `cordis.yml` / profile patch 中调整；规则级参数（如 `LG-004` 阈值与 `LG-007` 状态词表）在 `rules/learning-gap-check.yaml` 中维护。详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户指定的本地材料文件（`writes: []`、`network: false`、`external: []`），不联网、不调用模型、不写入磁盘文件、不保留材料副本。
- **审核边界**：插件仅列出台账与规则之间的字面及算术差异，不判定员工是否胜任、考核是否客观或培养措施是否奏效，也不替代人力资源与主管复核；渲染层内置措辞守卫并固定附带免责声明。
- **标准口径说明**：通用原则参考 GB/T 19025—2023（《质量管理 能力管理和人员发展指南》），因未附带逐字条文，相关规则严重级封顶 `warn`；插件亦不声称 GB/T 19025—2023 与 ISO 10015:2019 之间的采标关系。
- **未配置规则默认跳过**：`LG-004`（`threshold: 0`）与 `LG-007`（`values: []`）出厂默认进入 `skipped`，空 `issues` 列表不代表未执行规则已通过。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **收窄检查范围**：在 profile patch 中设置 `onlyRules` 或 `disabledRules`，并配合 `skipNotes` 标注本机构 2026 版培训管理口径。
- **启用机构阈值与状态词表**：复制 `rules/learning-gap-check.yaml`，为 `LG-004` 设置 `threshold: 1`、为 `LG-007` 填入 `[未开始, 进行中, 已完成, 已验收]`，再通过 `rulesFile` 指定新文件。
- **Excel 台账接入**：可先将 Excel 导出为 JSON 或 YAML，再交给 `learning_gap_check` 单次核对一份台账。

## FAQ

**Q：台账里的等级写成「熟练」「掌握」或 A/B/C 会怎么处理？**
A：`LG-002` 要求 `actualLevel` 可解析为数字，文字或字母等级会被报出。插件不内置能力刻度映射，请先转换为可比较的数值刻度，或将 `LG-002` 与 `LG-003` 一并加入 `disabledRules`。

**Q：为什么 `LG-004` 和 `LG-007` 没有报错，是否说明已经通过？**
A：不是。两者出厂参数留空，默认归入 `skipped` 并说明未配置原因；只有配置本机构阈值与状态词表后才会实际执行。

**Q：台账数据会被上传或落盘吗？**
A：不会。核对完全在本地进程内只读执行，不联网也不写盘；报告仅在 DSH 会话记录中引用出错单元格内容与材料来源路径。

## 生态与互操作

`dsh-learning-gap-check` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），可与 [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check) 等教学与点评核对插件配合使用。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
