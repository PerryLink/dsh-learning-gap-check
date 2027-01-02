# Learning gap check (`dsh-learning-gap-check`)

An offline, local read-only DeepSeek Harness plugin for training and HR teams. It reads a JSON or YAML competency-gap and development-plan ledger (employee header plus per-competency rows) and runs `LG-001` through `LG-007` in `rules/learning-gap-check.yaml` to verify position/competency completeness, numeric level parseability, gap arithmetic, action owner and deadline coverage, and date ordering.

![dsh-learning-gap-check tool card screenshot](assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## When to Use

- **Gap arithmetic & closure checks (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: Verifies `position`/`competency` presence, numeric `actualLevel`, exact `gapLevel = requiredLevel - actualLevel` (tolerance `0`), `owner` + `dueAt` pairing on filled actions, and `dueAt >= completedAt`.
- **Configurable institutional policies (`LG-004`, `LG-007`)**: Supports organization-specific gap thresholds and allowed status vocabularies; unconfigured defaults report explicitly under `skipped`.
- **Bilingual column normalization & parse warnings**: Matches Chinese/English aliases case- and punctuation-insensitively and reports unknown columns or unparseable dates in `warnings`.

## Try This First After Install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/LG-001-unsafe.json`)*

![Quickstart screenshot](assets/quickstart.png)

## Tools Included

| Tool | Permission Level | Purpose |
| :--- | :--- | :--- |
| `learning_gap_check` | Read-only (`fs:read`) | Reads a JSON/YAML competency-gap ledger via `file` or `material` and returns structured `issues`, `skipped`, and `warnings` |

## Permissions & Scope Boundaries

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`; makes no network calls, invokes no external models, writes no files, and keeps no copies.
- **Differences only, no verdicts**: Does not evaluate employee competence, assessment objectivity, or training effectiveness. Principle-derived rules reference GB/T 19025—2023 without bundled verbatim clauses (capped at `warn`, with no claimed adoption relationship to ISO 10015:2019).
- **Explicit skips**: `LG-004` (`threshold: 0`) and `LG-007` (`values: []`) default to `skipped`; an empty `issues` list never implies skipped rules passed.
