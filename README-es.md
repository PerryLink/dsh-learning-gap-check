# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión y de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-learning-gap-check` es un complemento local de solo lectura y sin conexión para DeepSeek Harness (DSH) orientado a equipos de formación y RR. HH. Lee un registro JSON o YAML de brechas de competencias y planes de desarrollo (encabezado de empleado más filas por competencia) y evalúa las reglas `LG-001` a `LG-007` de `rules/learning-gap-check.yaml` para comprobar integridad de puesto/competencia, niveles numéricos, aritmética de brechas, responsable y fecha límite de acciones formativas, y orden de fechas.

![Captura de tarjeta de herramienta dsh-learning-gap-check](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### Prueba esto primero tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Muestra incluida: `samples/quickstart/input/LG-001-unsafe.json`)*

2. Ejecuta la muestra incluida (`samples/quickstart/input/LG-001-unsafe.json`) en el chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproducir la salida esperada sin conexión desde el repositorio:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Resumen esperado: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (salida completa en `samples/quickstart/expected/result.json`).

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Normalización automática de columnas**: Reconoce alias en chino e inglés para puesto, competencia, niveles requerido/actual/brecha, acción formativa, responsable, fecha límite, fecha de finalización y estado.
- **Aritmética de brechas y cierre (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: Comprueba que `position` o `competency` estén rellenos, `actualLevel` sea numérico, `gapLevel = requiredLevel - actualLevel` (tolerancia `0`), que toda acción lleve `owner` y `dueAt`, y que `dueAt >= completedAt`.
- **Políticas institucionales configurables (`LG-004`, `LG-007`)**: Admite umbrales de brecha y vocabularios de estado propios; sin configurar se registran en `skipped` en lugar de aprobar silenciosamente.
- **Reglas en YAML con invariantes de carga**: Todas las reglas viven en YAML con topes de severidad aplicados (`derived-from-principle` hasta `warn`, `institutional-configuration` hasta `info`).
- **Avisos de análisis transparentes**: Devuelve `warnings` junto a `issues` y `skipped` para columnas desconocidas o fechas no analizables.

## Cómo funciona

![Diagrama de flujo dsh-learning-gap-check](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

Registra una única herramienta, `learning_gap_check`. Lee un registro JSON o YAML desde ruta local (`file`) o cadena en línea (`material`), normaliza columnas, evalúa las 7 reglas de `rules/learning-gap-check.yaml` (o un archivo personalizado) y devuelve `issues`, `skipped` y `warnings`.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros clave |
|---|---|---|
| `learning_gap_check` | Ejecuta las comprobaciones aritméticas y de cierre `LG-001`–`LG-007` sobre un registro de brechas | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para claves de configuración, parámetros de regla y ejemplos de registro. Se presenta mediante tarjetas estándar de DSH sin paneles ni comandos propios.

## Configuración

Funciona listo para usar. Las 5 claves de configuración (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) pueden ajustarse en `cordis.yml` / profile patch, mientras que los parámetros de regla (`LG-004` y `LG-007`) residen en `rules/learning-gap-check.yaml`. Consulta [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Solo lee archivos locales indicados por el usuario (`writes: []`, `network: false`, `external: []`). Sin red, sin modelos externos, sin escritura ni copias.
- **Límite de revisión**: Informa únicamente discrepancias literales y aritméticas; no evalúa competencia del empleado ni eficacia formativa ni sustituye la revisión de RR. HH. o jefaturas.
- **Límite de referencia normativa**: Las reglas de principio toman como referencia GB/T 19025—2023 sin cláusulas literales (tope `warn`) y sin afirmar adopción de ISO 10015:2019.
- **Reglas sin configurar omitidas por defecto**: `LG-004` (`threshold: 0`) y `LG-007` (`values: []`) pasan a `skipped`; una lista `issues` vacía nunca implica que hayan aprobado.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Entorno**: Ejecución local totalmente sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Acotar reglas**: Configura `onlyRules` o `disabledRules` en tu profile patch y documenta tu política con `skipNotes`.
- **Activar umbrales y estados propios**: Copia `rules/learning-gap-check.yaml`, fija `threshold: 1` en `LG-004` y rellena `values` en `LG-007`, y apúntalo con `rulesFile`.
- **Flujos con Excel**: Exporta primero tus hojas Excel a JSON o YAML antes de pasarlas a `learning_gap_check`.

## Preguntas frecuentes

**P: ¿Qué ocurre si el registro usa calificaciones de texto ("Experto") o letras (A/B/C)?**
R: `LG-002` exige un `actualLevel` numérico y marcará texto no numérico. Convierte a escala numérica o desactiva `LG-002` y `LG-003` en `disabledRules`.

**P: `LG-004` y `LG-007` no reportan incidencias, ¿significa que aprobaron?**
R: No. Ambas vienen sin configurar y aparecen en `skipped` hasta que definas tu umbral y lista de estados.

**P: ¿Se suben o guardan en disco los datos del registro?**
R: No. Todo corre en memoria en modo solo lectura; solo la salida de la herramienta entra en el registro de sesión de DSH.

## Ecosistema e interoperabilidad

`dsh-learning-gap-check` forma parte de la familia de complementos PerryLink para DeepSeek Harness (99 complementos Apache-2.0) y complementa a `dsh-essay-rubric-check`. Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md). Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
