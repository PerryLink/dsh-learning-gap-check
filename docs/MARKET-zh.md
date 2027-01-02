# 能力差距核对（`dsh-learning-gap-check`）

面向培训与人力资源管理人员的 DeepSeek Harness 纯离线只读核查插件。读取 JSON 或 YAML 格式的能力差距与培养计划台账（员工表头 + 逐项能力行），按 `rules/learning-gap-check.yaml`（`LG-001`–`LG-007`）逐行核对岗位/能力项完备性、现有等级数值可解析性、差距等级算术闭环、培养措施责任人与完成期限及日期先后关系，输出精确到行与栏的复核差异清单。

![dsh-learning-gap-check 工具卡片截图](assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## 适用场景

- **能力等级差与培养闭环核对（`LG-001`–`LG-003`、`LG-005`–`LG-006`）**：核对岗位或能力项非空、`actualLevel` 可解析为数字、`gapLevel = requiredLevel - actualLevel`（容差 `0`）、已填培养措施配齐责任人与完成期限、以及 `dueAt` 不早于 `completedAt`。
- **机构自定义阈值与状态词表（`LG-004`、`LG-007`）**：支持在 YAML 规则库配置差距触发阈值与允许状态词表；出厂留空时自动记入 `skipped`，绝不静默通过。
- **中英文列名自动归一与解析预警**：忽略大小写、空格、下划线与连字符自动匹配中英文别名，并通过 `warnings` 数组透明上报未知列名或不可解析日期。

## 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*（内置样例：`samples/quickstart/input/LG-001-unsafe.json`）*

![快速上手运行截图](assets/quickstart.png)

## 工具清单

| 工具 | 权限等级 | 核心功能 |
| :--- | :--- | :--- |
| `learning_gap_check` | 只读（`fs:read`） | 读取 `file` 或内联 `material` JSON/YAML 台账，执行 `LG-001`–`LG-007` 并返回 `issues`、`skipped` 与 `warnings` |

## 权限与口径边界

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，不联网、不调用外部模型、不写盘、不保留副本。
- **仅提示差异，不作胜任力定性**：不判定员工是否胜任、考核是否客观或培训是否有效；原则类规则参考 GB/T 19025—2023（无逐字条文，严重度封顶 `warn`，且不声称与 ISO 10015:2019 的采标关系）。
- **未配置规则显式跳过**：`LG-004`（`threshold: 0`）与 `LG-007`（`values: []`）默认进入 `skipped`，空 `issues` 不代表未执行规则已通过。
