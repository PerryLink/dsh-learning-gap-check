# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-learning-gap-check` は、研修・人事担当者向けのオフライン読み取り専用 DeepSeek Harness（DSH）プラグインです。JSON または YAML 形式のスキルギャップ・育成計画台帳（従業員ヘッダー＋能力項目ごとの行）を読み込み、`rules/learning-gap-check.yaml`（`LG-001`–`LG-007`）に基づき職位・能力項目の網羅性、現在レベルの数値解析可否、ギャップ算術整合性、育成施策の担当者・期限の完備性および日付順序を検証し、行・項目単位の差異リストを出力します。

![dsh-learning-gap-check ツールカード](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## クイックスタート

1. DSH にプラグインをインストールして有効化します。

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### インストール後の最初のプロンプト例

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*（同梱サンプル：`samples/quickstart/input/LG-001-unsafe.json`）*

2. チャットで同梱サンプル（`samples/quickstart/input/LG-001-unsafe.json`）を実行します。

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. リポジトリディレクトリからオフラインで期待出力を再現するには次を実行します。

```bash
pnpm run build && node samples/quickstart/run.mjs
```

期待サマリー：`learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`、`skipped: 2`（全文は `samples/quickstart/expected/result.json`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

## 主な機能

- **列名の自動正規化**: 職位、能力項目、要求レベル、現在レベル、ギャップ、育成施策、担当者、期限、完了日、状態の中英エイリアス（大小文字・空白・記号無視）に対応します。
- **ギャップ算術とクローズ確認（`LG-001`–`LG-003`、`LG-005`–`LG-006`）**: `position`/`competency` の記入、`actualLevel` の数値解析、`gapLevel = requiredLevel - actualLevel`（許容差 `0`）、施策記入時の `owner`・`dueAt` 必須、`dueAt >= completedAt` を検証します。
- **組織固有ポリシー対応（`LG-004`、`LG-007`）**: ギャップしきい値や許可ステータス語彙を YAML で設定可能。未設定時は無言通過せず明示的に `skipped` に記録します。
- **ルール分離と読み込み時検証**: 7 ルールすべてを YAML 管理し、`derived-from-principle` は `warn`、`institutional-configuration` は `info` に重要度上限を強制します。
- **透明な解析警告**: `issues` と `skipped` に加え、未知列名や不正日付を `warnings` 配列で通知します。

## 動作の仕組み

![dsh-learning-gap-check ワークフロー](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

単一ツール `learning_gap_check` を登録します。ローカルファイル（`file`）またはインラインテキスト（`material`）から JSON/YAML 台帳を読み込み、列名を正規化したうえで `rules/learning-gap-check.yaml`（またはカスタムファイル）の 7 ルールを実行し、`issues`、`skipped`、`warnings` を返します。

## コマンド・ツール・UI

| ツール | 用途 | 主なパラメータ |
|---|---|---|
| `learning_gap_check` | 能力ギャップ・育成計画台帳に `LG-001`–`LG-007` の算術・閉ループ点検を実行 | `file`、`material` |

全設定キー、ルールパラメータ、7 ルール詳細と台帳例は [docs/configuration.md](docs/configuration.md) を参照してください。独自パネルやスラッシュコマンドは追加せず、DSH ツールカードで表示されます。

## 設定

そのまま利用でき、5 つのプラグイン設定キー（`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`）は `cordis.yml` / profile patch で調整可能です。ルール固有パラメータ（`LG-004` しきい値、`LG-007` ステータス語彙）は `rules/learning-gap-check.yaml` で管理します。詳細は [docs/configuration.md](docs/configuration.md) をご覧ください。

## セキュリティ境界・権限・既知の制限

- **権限**: ユーザー指定のローカルファイルのみ読み取り（`writes: []`、`network: false`、`external: []`）。通信、外部モデル呼び出し、ファイル書き込み、コピー保持を行いません。
- **審査境界**: 文字・算術の差異のみを報告し、従業員の適格性や研修効果は判定せず、人事・上長の確認を代替しません。出力には文言ガードと免責文が付与されます。
- **参照規格の境界**: 原則ルールは GB/T 19025—2023 を参照しますが条文原文を含まないため重要度上限を `warn` とし、ISO 10015:2019 との採用関係も主張しません。
- **未設定ルールは既定スキップ**: `LG-004`（`threshold: 0`）と `LG-007`（`values: []`）は初期状態で `skipped` となり、`issues` が空でも合格を意味しません。

## 互換性

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**: `^24.22.3 || >=26.13.1`
- **パッケージマネージャ**: `pnpm@11.28.5`
- **実行環境**: 完全オフライン・ローカル実行（Windows / macOS / Linux）

## 拡張と高度な使い方

- **対象ルールの絞り込み**: profile patch で `onlyRules` / `disabledRules` を指定し、`skipNotes` に社内基準版を記載します。
- **組織しきい値とステータス語彙の有効化**: `rules/learning-gap-check.yaml` を複製して `LG-004` に `threshold: 1`、`LG-007` に `values` を設定し、`rulesFile` で指定します。
- **Excel からの連携**: Excel 台帳を JSON または YAML に変換してから `learning_gap_check` に渡します。

## FAQ

**Q: 「熟練」や A/B/C などの文字評価を使っている場合はどうなりますか？**
A: `LG-002` は `actualLevel` に数値を要求するため警告されます。数値尺度に変換するか、`disabledRules` で `LG-002` と `LG-003` を無効化してください。

**Q: `LG-004` と `LG-007` で問題が出ないのは合格という意味ですか？**
A: いいえ。初期設定が空のため `skipped` に入ります。自社基準を設定して初めて検査が実行されます。

**Q: 台帳データは外部送信やディスク保存されますか？**
A: いいえ。メモリ上で読み取り専用に処理され、ツール出力のみが DSH セッション履歴に記録されます。

## エコシステムと相互運用性

`dsh-learning-gap-check` は PerryLink DeepSeek Harness プラグイン群（99 個の Apache-2.0 プラグイン）の一員であり、`dsh-essay-rubric-check` などと組み合わせて利用できます。全体一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。詳細は [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md) を参照してください。[Apache-2.0](LICENSE) ライセンスで提供されます。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
