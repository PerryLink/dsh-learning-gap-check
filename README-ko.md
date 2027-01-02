# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-learning-gap-check`는 교육 및 HR 담당자를 위한 오프라인 로컬 읽기 전용 DeepSeek Harness(DSH) 플러그인입니다. JSON 또는 YAML 형식의 역량 격차 및 육성 계획 대장(직원 헤더 + 역량 항목별 행)을 읽어 `rules/learning-gap-check.yaml`(`LG-001`–`LG-007`) 규칙으로 직무·역량 완비성, 현재 수준 숫자 파싱 여부, 격차 산술 정합성, 육성 조치 담당자 및 기한 완결성, 날짜 선후 관계를 점검하고 행·필드 단위의 검토 목록을 출력합니다.

![dsh-learning-gap-check 도구 카드](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## 빠른 시작

1. DSH에서 플러그인을 설치하고 활성화합니다.

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### 설치 후 첫 질문 예시

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/LG-001-unsafe.json`)*

2. 채팅에서 내장 샘플(`samples/quickstart/input/LG-001-unsafe.json`)을 실행합니다.

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. 로컬 저장소에서 예상 결과를 오프라인으로 재현하려면 다음을 실행합니다.

```bash
pnpm run build && node samples/quickstart/run.mjs
```

예상 요약: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2`(전체 출력은 `samples/quickstart/expected/result.json`).

![빠른 시작 실행 화면](docs/assets/quickstart.png)

## 핵심 기능

- **열 이름 자동 정규화**: 직무, 역량, 요구 수준, 현재 수준, 격차, 육성 조치, 담당자, 완료 기한, 완료일, 상태의 중·영문 별칭을 대소문자와 기호 구분 없이 인식합니다.
- **격차 산술 및 마감 검증(`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: `position`/`competency` 입력, `actualLevel` 숫자 파싱, `gapLevel = requiredLevel - actualLevel`(허용오차 `0`), 조치 입력 시 `owner` 및 `dueAt` 필수, `dueAt >= completedAt`을 확인합니다.
- **기관 맞춤 정책(`LG-004`, `LG-007`)**: 조직별 격차 임계값과 허용 상태 어휘를 YAML에서 설정할 수 있으며, 미설정 시 조용히 통과시키지 않고 `skipped`로 보고합니다.
- **데이터 기반 규칙 세트**: 7개 규칙 모두 YAML에 정의되며 로드 시 심각도 상한(`derived-from-principle`은 `warn`, `institutional-configuration`은 `info`)을 강제합니다.
- **투명한 파싱 경고**: `issues`와 `skipped` 외에 알 수 없는 열이나 잘못된 날짜를 `warnings` 배열로 안내합니다.

## 동작 방식

![dsh-learning-gap-check 워크플로](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

단일 도구 `learning_gap_check`를 등록합니다. 로컬 파일(`file`) 또는 인라인 텍스트(`material`)에서 JSON/YAML 대장을 불러와 열 이름을 정규화한 뒤 `rules/learning-gap-check.yaml`(또는 사용자 지정 파일)의 7개 규칙을 실행해 `issues`, `skipped`, `warnings`를 반환합니다.

## 명령어, 도구 및 UI

| 도구 | 용도 | 주요 매개변수 |
|---|---|---|
| `learning_gap_check` | 역량 격차 및 육성 계획 대장에 `LG-001`–`LG-007` 산술·마감 점검 실행 | `file`, `material` |

전체 설정 키, 규칙 매개변수, 7개 규칙 상세 및 대장 예시는 [docs/configuration.md](docs/configuration.md)를 참고하세요. 별도 UI 패널이나 슬래시 명령 없이 DSH 도구 카드로 렌더링됩니다.

## 설정

기본 설정으로 바로 동작하며 5개 플러그인 설정 키(`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`)는 `cordis.yml` / profile patch에서 조정할 수 있습니다. 규칙별 매개변수(`LG-004` 임계값, `LG-007` 상태 어휘)는 `rules/learning-gap-check.yaml`에서 관리합니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한**: 사용자가 지정한 로컬 파일만 읽습니다(`writes: []`, `network: false`, `external: []`). 네트워크 요청, 외부 모델 호출, 디스크 쓰기, 사본 보관을 수행하지 않습니다.
- **검토 경계**: 문자·산술 차이만 보고하며 직원의 역량 수준, 평가 객관성 또는 교육 효과를 판정하지 않고 HR 및 관리자 검토를 대체하지 않습니다. 출력에는 문구 가드와 면책 문구가 포함됩니다.
- **표준 참조 경계**: 원칙 기반 규칙은 GB/T 19025—2023을 참조하되 원문 조항을 번들하지 않으므로 심각도 상한을 `warn`으로 제한하며 ISO 10015:2019와의 채택 관계도 주장하지 않습니다.
- **미설정 규칙 기본 건너뛰기**: `LG-004`(`threshold: 0`)와 `LG-007`(`values: []`)은 기본 `skipped`로 처리되며 `issues`가 비어 있어도 통과를 의미하지 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: 완전 오프라인 로컬 실행(Windows / macOS / Linux)

## 확장 및 고급 사용법

- **점검 범위 축소**: profile patch에서 `onlyRules` 또는 `disabledRules`를 설정하고 `skipNotes`에 내부 기준을 기록하세요.
- **기관 임계값 및 상태 어휘 활성화**: `rules/learning-gap-check.yaml`을 복사해 `LG-004`에 `threshold: 1`, `LG-007`에 `values`를 설정한 뒤 `rulesFile`로 지정하세요.
- **Excel 연계**: Excel 대장을 JSON 또는 YAML로 변환한 뒤 `learning_gap_check`에 전달하세요.

## FAQ

**Q: 대장에 '숙련'이나 A/B/C 같은 문자 등급을 쓰면 어떻게 되나요?**
A: `LG-002`는 `actualLevel`이 숫자여야 하므로 경고를 띄웁니다. 수치 척도로 변환하거나 `disabledRules`에 `LG-002`와 `LG-003`을 추가하세요.

**Q: `LG-004`와 `LG-007`에서 오류가 없으면 통과한 건가요?**
A: 아닙니다. 초기값이 비어 있어 `skipped`에 기록되며, 기관 기준을 설정해야 실제 점검이 수행됩니다.

**Q: 대장 데이터가 업로드되거나 디스크에 저장되나요?**
A: 아니요. 메모리 내 읽기 전용으로 실행되며 도구 출력만 DSH 세션 기록에 남습니다.

## 생태계 및 상호운용성

`dsh-learning-gap-check`는 PerryLink DeepSeek Harness 플러그인 패밀리(99개 Apache-2.0 플러그인)의 일부이며 `dsh-essay-rubric-check` 등과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 실행합니다. 자세한 내용은 [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md)를 참조하세요. [Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
