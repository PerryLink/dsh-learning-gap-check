# Screenshot Storyboard — dsh-learning-gap-check

> Target viewport: `1440x900` (DSH Desktop light theme, sanitized sample paths, zero personal/PII data).

## Shot 1 — Tool Card & Capability Overview
- **Existing asset**: `docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png`
- **Focus**: Plugin identity, `learning_gap_check` read-only tool, 7 YAML rules (`LG-001`–`LG-007`), and offline boundary.

## Shot 2 — Quickstart Sample Audit Output
- **Existing asset**: `docs/assets/quickstart.png`
- **Input sample**: `samples/quickstart/input/LG-001-unsafe.json`
- **Prompt**: "用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。"
- **Expected highlights**: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2`, with row/field details and explicit skip explanations for `LG-004` and `LG-007`.

## Shot 3 — Rule Evaluation Workflow Diagram
- **Existing asset**: `docs/assets/dsh-learning-gap-check-flow-v5-light.svg`
- **Focus**: JSON/YAML ledger input (`file`/`material`) → bilingual column normalization → `LG-001`–`LG-007` evaluation → structured `issues`, `skipped`, and `warnings`.
