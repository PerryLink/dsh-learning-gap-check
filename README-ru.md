# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (адаптировано для режима по умолчанию PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Локальный офлайн-плагин только для чтения
<!-- /automd:compat -->

## Обзор

`dsh-learning-gap-check` — локальный офлайн-плагин DeepSeek Harness (DSH) с доступом только для чтения для подразделений обучения и HR. Он считывает реестр разрывов компетенций и планов развития в формате JSON или YAML (заголовок сотрудника + строки по компетенциям) и выполняет правила `LG-001`–`LG-007` из `rules/learning-gap-check.yaml`, проверяя полноту должности/компетенции, числовой формат текущего уровня, арифметику разрыва, наличие ответственного и срока для мероприятий развития, а также порядок дат.

![Карточка инструмента dsh-learning-gap-check](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## Быстрый старт

1. Установите и включите плагин в DSH:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### Попробуйте сразу после установки

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Встроенный пример: `samples/quickstart/input/LG-001-unsafe.json`)*

2. Запустите встроенный пример (`samples/quickstart/input/LG-001-unsafe.json`) в чате:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Чтобы воспроизвести ожидаемый результат офлайн из каталога репозитория:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Ожидаемая сводка: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (полный вывод в `samples/quickstart/expected/result.json`).

![Скриншот быстрого старта](docs/assets/quickstart.png)

## Основные возможности

- **Автоматическая нормализация столбцов**: Распознаёт китайские и английские псевдонимы для должности, компетенции, требуемого/фактического/разрывного уровней, мероприятия, ответственного, срока, даты завершения и статуса.
- **Арифметика разрыва и замыкание плана (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: Проверяет заполненность `position`/`competency`, числовой формат `actualLevel`, точное равенство `gapLevel = requiredLevel - actualLevel` (допуск `0`), наличие `owner` и `dueAt` у заполненных мероприятий и `dueAt >= completedAt`.
- **Настраиваемые корпоративные политики (`LG-004`, `LG-007`)**: Поддерживает корпоративные пороги разрыва и словарь допустимых статусов; без настройки правила явно попадают в `skipped`.
- **Правила в YAML с инвариантами загрузки**: Все 7 правил описаны в YAML с контролем потолка серьёзности (`derived-from-principle` ограничен `warn`, `institutional-configuration` — `info`).
- **Прозрачные предупреждения разбора**: Возвращает массив `warnings` вместе с `issues` и `skipped` для неизвестных столбцов и некорректных дат.

## Как это работает

![Схема работы dsh-learning-gap-check](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

Плагин регистрирует один инструмент — `learning_gap_check`. Он загружает JSON/YAML реестр из локального пути (`file`) или строки (`material`), нормализует заголовки, выполняет 7 правил из `rules/learning-gap-check.yaml` (или пользовательского файла) и возвращает `issues`, `skipped` и `warnings`.

## Команды, инструменты и интерфейс

| Инструмент | Назначение | Ключевые параметры |
|---|---|---|
| `learning_gap_check` | Выполняет проверки арифметики и замыкания `LG-001`–`LG-007` для реестра разрывов компетенций | `file`, `material` |

Полный перечень ключей, параметров правил и примеров см. в [docs/configuration.md](docs/configuration.md). Плагин отображается через стандартные карточки DSH без отдельных панелей и слэш-команд.

## Конфигурация

Работает сразу из коробки. Все 5 ключей конфигурации (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) задаются в `cordis.yml` / profile patch, а параметры правил (`LG-004`, `LG-007`) — в `rules/learning-gap-check.yaml`. См. [docs/configuration.md](docs/configuration.md).

## Границы безопасности, разрешения и известные ограничения

- **Разрешения**: Читает только указанные пользователем локальные файлы (`writes: []`, `network: false`, `external: []`). Без сети, внешних моделей, записи на диск и копирования.
- **Граница проверки**: Сообщает только о текстовых и арифметических расхождениях; не оценивает компетентность сотрудника или эффективность обучения и не заменяет проверку HR и руководителя.
- **Граница ссылки на стандарт**: Принципиальные правила ссылаются на GB/T 19025—2023 без дословных пунктов (потолок `warn`) и не заявляют о связи с ISO 10015:2019.
- **Ненастроенные правила пропускаются по умолчанию**: `LG-004` (`threshold: 0`) и `LG-007` (`values: []`) попадают в `skipped`; пустой список `issues` не означает их прохождение.

## Совместимость

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (адаптировано для режима по умолчанию PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Менеджер пакетов**: `pnpm@11.28.5`
- **Среда выполнения**: Полностью локальное офлайн-выполнение на Windows, macOS и Linux

## Расширения и продвинутое использование

- **Ограничение набора правил**: Задайте `onlyRules` или `disabledRules` в profile patch и укажите версию внутренней политики в `skipNotes`.
- **Включение корпоративных порогов и статусов**: Скопируйте `rules/learning-gap-check.yaml`, задайте `threshold: 1` для `LG-004` и список `values` для `LG-007`, затем укажите файл в `rulesFile`.
- **Работа с Excel**: Сначала экспортируйте таблицы Excel в JSON или YAML, затем передайте в `learning_gap_check`.

## Частые вопросы

**В: Что произойдёт, если в реестре используются текстовые оценки или буквы (A/B/C)?**
О: `LG-002` требует числовое значение `actualLevel` и отметит нечисловой текст. Переведите оценки в числовую шкалу или отключите `LG-002` и `LG-003` через `disabledRules`.

**В: `LG-004` и `LG-007` не выдали замечаний — значит, они пройдены?**
О: Нет. Обе не настроены по умолчанию и явно фиксируются в `skipped`, пока вы не зададите собственные параметры.

**В: Отправляются ли данные реестра в сеть или сохраняются на диск?**
О: Нет. Проверка идёт исключительно в памяти в режиме только чтения; в журнал сессии DSH попадает только вывод инструмента.

## Экосистема и совместимость

`dsh-learning-gap-check` входит в семейство плагинов PerryLink для DeepSeek Harness (99 плагинов Apache-2.0) и дополняет `dsh-essay-rubric-check`. Полный каталог см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` выполняет `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` и `check:lockfile`. Подробности в [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) и [SECURITY.md](SECURITY.md). Лицензия [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
