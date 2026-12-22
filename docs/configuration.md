# dsh-learning-gap-check 配置与规则参考

本文档汇总 `dsh-learning-gap-check` 的全部插件配置键、规则级参数、7 条内置规则明细、依据标准与台账格式契约。

## 插件配置键（`src/config.ts`）

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/learning-gap-check.yaml` | 规则库文件路径（相对插件包根目录）；替换文件即可切换规则集版本 |
| `disabledRules` | `string[]` | `[]` | 要停用的规则 ID 列表；停用规则会列入报告 `skipped` |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注（如本机构实施细则版本） |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-learning-gap-check
      name: dsh-learning-gap-check
      config:
        onlyRules: [LG-001, LG-002, LG-003, LG-005, LG-006]
        skipNotes: 依据本机构 2026 版培训与发展管理口径
```

## 内置规则清单（`rules/learning-gap-check.yaml`）

加载期强制不变量：`derived-from-principle` 严重级封顶 `warn`，`institutional-configuration` 封顶 `info`。

| 规则 ID | 核对内容 | 严重级 | 依据类型 |
|---|---|---|---|
| `LG-001` | 岗位（`position`）与能力项（`competency`）至少填写一项 | `warn` | `derived-from-principle` |
| `LG-002` | 现有等级（`actualLevel`）可解析为数字 | `warn` | `derived-from-principle` |
| `LG-003` | 差距等级 = 要求等级 − 现有等级（容差 `0`） | `warn` | `derived-from-principle` |
| `LG-004` | 差距达到阈值时填写培养措施（出厂 `threshold: 0`，默认进 `skipped`） | `info` | `institutional-configuration` |
| `LG-005` | 填了培养措施（`action`）就须写明责任人（`owner`）与完成期限（`dueAt`） | `warn` | `derived-from-principle` |
| `LG-006` | 完成期限（`dueAt`）不早于完成日期（`completedAt`） | `warn` | `derived-from-principle` |
| `LG-007` | 培养状态取自本机构词表（出厂 `values` 为空，默认进 `skipped`） | `info` | `institutional-configuration` |

### 常用规则级参数

- **`LG-003` (`resultField` / `expression` / `tolerance`)**：默认 `requiredLevel − actualLevel`、容差 `0`，负值按原样报出。
- **`LG-004` (`triggerField` / `threshold` / `requiredField`)**：`threshold: 0` 表示不执行；设为 `1` 表示差距达到 1 级及以上须填写培养措施。
- **`LG-005` (`conditionField` / `requiredFields`)**：触发“必须写明责任人与完成期限”的条件字段与必填字段集合。
- **`LG-007` (`values`)**：本机构允许的培养状态词表（如 `[未开始, 进行中, 已完成, 已验收]`）；为空时不核对。

## 依据标准

| 文件 | 文号 / 说明 | 引用规则 |
|---|---|---|
| 《质量管理 能力管理和人员发展指南》 | GB/T 19025—2023（2023-03-17 发布实施；本次未取得逐字条号） | `LG-001`, `LG-002`, `LG-003`, `LG-005`, `LG-006` |
| 本机构培训与发展管理口径 | 无统一标准（按本机构差距阈值与状态词表配置） | `LG-004`, `LG-007` |

## 台账格式（JSON / YAML）

支持中英文别名归一（忽略大小写、空格、下划线与连字符），行列表支持 `rows`、`items`、`gaps` 或 `差距`，表头支持 `employee`、`department`、`plan`、`cycle`、`checkedAt`。

```yaml
employee: 张工
department: 设备部
plan: 2026 年度能力提升计划
cycle: 2026 上半年
rows:
  - { 序号: '1', 岗位: 设备工程师, 能力项: 设备故障诊断, 要求等级: '4',
      现有等级: '2', 差距等级: '2', 评估方法: 实操考核 + 主管评价,
      评估日期: 2026-03-01, 培养措施: 安排为期三个月的现场带教与故障复盘,
      责任人: 李主管, 完成期限: 2026-06-30, 完成日期: 2026-06-20,
      状态: 进行中, 评估人: 王经理 }
```
