# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-learning-gap-check` ist ein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für Personalentwicklungs- und HR-Teams. Es liest ein Kompetenzlücken- und Entwicklungsplan-Register im JSON- oder YAML-Format (Mitarbeiterkopf plus Zeilen je Kompetenz) und prüft mit den Regeln `LG-001` bis `LG-007` aus `rules/learning-gap-check.yaml` Vollständigkeit von Position/Kompetenz, numerische Niveauwerte, Lückenarithmetik, Verantwortliche und Fristen für Maßnahmen sowie die Datumsreihenfolge.

![dsh-learning-gap-check Werkzeugkarte](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### Nach der Installation zuerst testen

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/LG-001-unsafe.json`)*

2. Das mitgelieferte Beispiel (`samples/quickstart/input/LG-001-unsafe.json`) im Chat ausführen:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Erwartete Ausgabe offline im Repository-Verzeichnis reproduzieren:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Erwartete Zusammenfassung: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (vollständige Ausgabe in `samples/quickstart/expected/result.json`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Automatische Spaltennormalisierung**: Erkennt chinesische und englische Aliase für Position, Kompetenz, Soll-/Ist-/Differenzniveau, Maßnahme, Verantwortlichen, Frist, Abschlussdatum und Status.
- **Lückenarithmetik & Abschlussprüfung (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: Prüft `position`/`competency`, numerisches `actualLevel`, exaktes `gapLevel = requiredLevel - actualLevel` (Toleranz `0`), `owner` und `dueAt` bei eingetragenen Maßnahmen sowie `dueAt >= completedAt`.
- **Konfigurierbare Unternehmensregeln (`LG-004`, `LG-007`)**: Unterstützt eigene Lückenschwellen und Status-Vokabulare; unkonfigurierte Regeln werden explizit in `skipped` gemeldet.
- **Datengetriebenes Regelwerk**: Alle 7 Regeln liegen in YAML mit erzwungenen Schweregradgrenzen beim Laden (`derived-from-principle` max. `warn`, `institutional-configuration` max. `info`).
- **Transparente Parse-Warnungen**: Meldet unbekannte Spalten oder unlesbare Daten im `warnings`-Array zusätzlich zu `issues` und `skipped`.

## Funktionsweise

![dsh-learning-gap-check Ablaufdiagramm](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

Das Plugin registriert ein einziges Werkzeug, `learning_gap_check`. Es lädt ein JSON-/YAML-Register über `file` oder `material`, normalisiert Spaltenköpfe, wertet die 7 Regeln aus `rules/learning-gap-check.yaml` (oder einer eigenen Datei) aus und liefert `issues`, `skipped` und `warnings`.

## Befehle, Werkzeuge & Oberfläche

| Werkzeug | Zweck | Wichtige Parameter |
|---|---|---|
| `learning_gap_check` | Führt die Rechen- und Abschlussprüfungen `LG-001`–`LG-007` auf einem Kompetenzlücken-Register aus | `file`, `material` |

Alle Konfigurationsschlüssel, Regelparameter und Beispiele stehen in [docs/configuration.md](docs/configuration.md). Die Ausgabe erfolgt über Standard-DSH-Werkzeugkarten ohne eigene Panels oder Slash-Befehle.

## Konfiguration

Sofort einsatzbereit. Alle 5 Konfigurationsschlüssel (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) lassen sich in `cordis.yml` / Profile-Patches anpassen; Regelparameter (`LG-004`, `LG-007`) stehen in `rules/learning-gap-check.yaml`. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Berechtigungen**: Liest nur benutzerdefinierte lokale Dateien (`writes: []`, `network: false`, `external: []`). Kein Netzwerk, keine externen Modelle, kein Schreiben oder Kopieren.
- **Prüfgrenze**: Meldet nur textliche und rechnerische Abweichungen; bewertet weder Mitarbeiterkompetenz noch Trainingserfolg und ersetzt keine HR- oder Führungskräfteprüfung.
- **Normbezug**: Prinzipienregeln verweisen auf GB/T 19025—2023 ohne wörtliche Klauseln (Deckel `warn`) und ohne Behauptung einer Übernahme von ISO 10015:2019.
- **Unkonfigurierte Regeln standardmäßig übersprungen**: `LG-004` (`threshold: 0`) und `LG-007` (`values: []`) landen in `skipped`; eine leere `issues`-Liste bedeutet nicht, dass sie bestanden wurden.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: Vollständig offline und lokal unter Windows, macOS und Linux

## Erweiterungen & fortgeschrittene Nutzung

- **Prüfumfang eingrenzen**: `onlyRules` oder `disabledRules` im Profile-Patch setzen und die interne Richtlinie in `skipNotes` dokumentieren.
- **Unternehmensschwellen & Status aktivieren**: `rules/learning-gap-check.yaml` kopieren, `threshold: 1` für `LG-004` und `values` für `LG-007` setzen und per `rulesFile` übergeben.
- **Excel-Workflows**: Excel-Tabellen zunächst nach JSON oder YAML exportieren und dann an `learning_gap_check` übergeben.

## FAQ

**F: Was passiert bei Textbewertungen („Fortgeschritten“) oder Buchstabennoten (A/B/C)?**
A: `LG-002` verlangt ein numerisches `actualLevel` und meldet nicht-numerische Werte. Wandeln Sie diese in eine Zahlenskala um oder deaktivieren Sie `LG-002` und `LG-003` per `disabledRules`.

**F: `LG-004` und `LG-007` melden keine Fehler — sind sie bestanden?**
A: Nein. Beide sind ab Werk unkonfiguriert und werden unter `skipped` aufgeführt, bis Sie eigene Vorgaben definieren.

**F: Werden Registerdaten hochgeladen oder gespeichert?**
A: Nein. Alles läuft rein lesend im Arbeitsspeicher; nur die Werkzeugausgabe erscheint im DSH-Sitzungsprotokoll.

## Ökosystem & Interoperabilität

`dsh-learning-gap-check` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness (99 Apache-2.0-Plugins) und ergänzt `dsh-essay-rubric-check`. Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Details in [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) und [SECURITY.md](SECURITY.md). Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
