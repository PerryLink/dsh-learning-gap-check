# dsh-learning-gap-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,337** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-learning-gap-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-learning-gap-check` is an offline, local read-only DeepSeek Harness (DSH) plugin for training and HR teams. It reads a JSON or YAML competency-gap and development-plan ledger (employee header plus per-competency rows) and evaluates rules `LG-001` through `LG-007` in `rules/learning-gap-check.yaml` to verify position/competency completeness, numeric level parseability, gap arithmetic, action owner and deadline coverage, and date ordering, outputting row- and field-level findings for human review.

![dsh-learning-gap-check tool card screenshot](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/LG-001-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/LG-001-unsafe.json`) in chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. To reproduce the expected output offline from the repository directory:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Expected summary: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (full output in `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Automatic column normalization**: Recognizes Chinese and English aliases for position, competency, required/actual/gap levels, training action, owner, due date, completion date, and status (case-, space-, underscore-, and hyphen-insensitive).
- **Gap arithmetic & closure checks (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: Verifies at least one of `position` or `competency` is filled, `actualLevel` parses as a number, `gapLevel` equals `requiredLevel - actualLevel` (tolerance `0`), filled actions include both `owner` and `dueAt`, and `dueAt` is not earlier than `completedAt`.
- **Configurable institutional policies (`LG-004`, `LG-007`)**: Supports organization-specific gap thresholds and allowed status vocabularies; unconfigured rules report under `skipped` rather than passing silently.
- **Data-driven ruleset with load-time invariants**: All 7 rules live in YAML with enforced severity caps (`derived-from-principle` capped at `warn`, `institutional-configuration` capped at `info`).
- **Transparent parse warnings**: Returns a `warnings` array alongside `issues` and `skipped` to surface unknown columns or unparseable dates.

## How It Works

![dsh-learning-gap-check workflow diagram](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

The plugin registers a single tool, `learning_gap_check`. It reads a JSON or YAML ledger from a local path (`file`) or inline string (`material`), normalizes column headers, evaluates the 7 rules in `rules/learning-gap-check.yaml` (or a configured replacement), and returns structured `issues`, `skipped` entries with reasons, and parse `warnings`.

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `learning_gap_check` | Run `LG-001`–`LG-007` arithmetic and closure checks on a learning-gap ledger | `file`, `material` |

See [docs/configuration.md](docs/configuration.md) for all plugin keys, rule parameters, rule definitions, and ledger format examples. The plugin renders through standard DSH tool cards without adding custom UI panels or slash commands.

## Configuration

The plugin works out of the box. All 5 plugin configuration keys (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) can be set in `cordis.yml` / profile patches, while rule-level parameters (such as `LG-004` threshold and `LG-007` status vocabulary) reside in `rules/learning-gap-check.yaml`. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local files (`writes: []`, `network: false`, `external: []`). Makes no network requests, calls no models, writes no files to disk, and retains no copies.
- **Review boundary**: Reports literal and arithmetic discrepancies only; it does not judge employee competence, assessment objectivity, or training effectiveness, and never replaces HR or manager review. Output passes through a phrasing guard and always includes a disclaimer.
- **Standard reference boundary**: Principle-derived rules reference GB/T 19025—2023 (*Quality management — Guidelines for competence management and people development*); because verbatim clause text is not bundled, severities are capped at `warn` and no adoption relationship with ISO 10015:2019 is claimed.
- **Unconfigured rules skipped by default**: `LG-004` (`threshold: 0`) and `LG-007` (`values: []`) default to `skipped`; an empty `issues` list never implies skipped rules passed.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Scoped rule runs**: Set `onlyRules` or `disabledRules` in your profile patch and document your internal policy version via `skipNotes`.
- **Enable institutional thresholds & statuses**: Copy `rules/learning-gap-check.yaml`, set `threshold: 1` for `LG-004` and populate `values` for `LG-007`, then point `rulesFile` to the customized file.
- **Excel workflows**: Convert Excel spreadsheets to JSON or YAML first before passing a single ledger to `learning_gap_check`.

## FAQ

**Q: What happens if our ledger uses text ratings ("Proficient") or letter grades (A/B/C)?**
A: `LG-002` requires `actualLevel` to be numeric and will flag non-numeric text. Convert ratings to a numeric scale first, or disable both `LG-002` and `LG-003` via `disabledRules`.

**Q: `LG-004` and `LG-007` never report issues—does that mean they passed?**
A: No. Both ship unconfigured and explicitly report under `skipped` until your organization defines a gap threshold and status vocabulary.

**Q: Is ledger data uploaded or stored on disk?**
A: No. Checks run strictly in-memory and read-only; only the tool output (including material path and offending cell excerpts) enters the DSH host session log.

## Ecosystem & Interoperability

`dsh-learning-gap-check` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins) and complements training/review plugins such as [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check). See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
