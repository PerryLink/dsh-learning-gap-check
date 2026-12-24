# dsh-learning-gap-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,337** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-learning-gap-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-learning-gap-check` es un complemento local, sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a equipos de formación y RR. HH. Lee un registro de brechas de competencia y plan de desarrollo en JSON o YAML (encabezado de empleado más filas por competencia) y evalúa las reglas `LG-001` a `LG-007` de `rules/learning-gap-check.yaml` para verificar integridad de puesto/competencia, análisis de niveles numéricos, aritmética de brechas, cobertura de responsables y plazos de acción, y orden cronológico de fechas, emitiendo hallazgos por fila y campo para revisión humana.

![dsh-learning-gap-check tool card screenshot](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/LG-001-unsafe.json`) en el chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproducir la salida esperada sin conexión desde el directorio del repositorio:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Resumen esperado: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (salida completa en `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Normalización automática de columnas**: Reconoce alias en chino e inglés para puesto, competencia, nivel requerido/actual/brecha, acción de formación, responsable, fecha límite, fecha de finalización y estado (insensible a mayúsculas, espacios, guiones bajos y guiones).
- **Aritmética de brechas y comprobaciones de cierre (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: Verifica que al menos `position` o `competency` estén rellenados, `actualLevel` sea numérico, `gapLevel` sea igual a `requiredLevel - actualLevel` (tolerancia `0`), las acciones tengan `owner` y `dueAt`, y `dueAt` no sea anterior a `completedAt`.
- **Políticas institucionales configurables (`LG-004`, `LG-007`)**: Admite umbrales de brecha y vocabularios de estado propios de la organización; las reglas no configuradas se registran en `skipped` en lugar de aprobarse en silencio.
- **Conjunto de reglas basado en datos con invariantes de carga**: Las 7 reglas viven en YAML con topes de severidad aplicados (`derived-from-principle` limitado a `warn`, `institutional-configuration` limitado a `info`).
- **Advertencias transparentes de análisis**: Devuelve un arreglo `warnings` junto con `issues` y `skipped` para mostrar columnas desconocidas o fechas no analizables.

## Cómo funciona

![dsh-learning-gap-check workflow diagram](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

El complemento registra una única herramienta, `learning_gap_check`. Lee un registro JSON o YAML desde una ruta local (`file`) o cadena en línea (`material`), normaliza encabezados, evalúa las 7 reglas de `rules/learning-gap-check.yaml` (o un reemplazo configurado) y devuelve `issues` estructurados, entradas `skipped` con motivos y `warnings` de análisis.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros clave |
|---|---|---|
| `learning_gap_check` | Ejecutar comprobaciones aritméticas y de cierre `LG-001`–`LG-007` sobre un registro de brechas de aprendizaje | `file`, `material` |

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves del complemento, parámetros de regla, definiciones y ejemplos de formato. El complemento se muestra mediante tarjetas de herramienta estándar de DSH sin paneles UI ni comandos de barra personalizados.

## Configuración

El complemento funciona de fábrica. Las 5 claves de configuración (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) pueden definirse en `cordis.yml` / parches de perfil, mientras que los parámetros por regla (como el umbral de `LG-004` y el vocabulario de estado de `LG-007`) residen en `rules/learning-gap-check.yaml`. Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Lee únicamente archivos locales indicados por el usuario (`writes: []`, `network: false`, `external: []`). No realiza solicitudes de red, no llama a modelos, no escribe en disco y no conserva copias.
- **Límite de revisión**: Informa solo discrepancias literales y aritméticas; no juzga la competencia del empleado, la objetividad de evaluación ni la eficacia formativa, y nunca sustituye la revisión de RR. HH. o responsables. La salida pasa por un filtro de redacción e incluye siempre un aviso legal.
- **Límite de referencia normativa**: Las reglas derivadas de principios citan GB/T 19025—2023 (*Quality management — Guidelines for competence management and people development*); como no se incluye el texto literal, la severidad se limita a `warn` y no se afirma adopción de ISO 10015:2019.
- **Reglas no configuradas omitidas por defecto**: `LG-004` (`threshold: 0`) y `LG-007` (`values: []`) se omiten por defecto; una lista `issues` vacía nunca implica que las reglas omitidas hayan aprobado.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Entorno de ejecución**: Ejecución local completamente sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Ejecuciones selectivas**: Configura `onlyRules` o `disabledRules` en tu parche de perfil y documenta la versión de tu política interna en `skipNotes`.
- **Habilitar umbrales y estados institucionales**: Copia `rules/learning-gap-check.yaml`, define `threshold: 1` para `LG-004` y rellena `values` para `LG-007`, luego apunta `rulesFile` al archivo personalizado.
- **Flujos de Excel**: Convierte primero las hojas de cálculo de Excel a JSON o YAML antes de pasar un registro a `learning_gap_check`.

## Preguntas frecuentes

**P: ¿Qué ocurre si nuestro registro usa calificaciones de texto ("Proficient") o letras (A/B/C)?**
R: `LG-002` exige que `actualLevel` sea numérico y señalará texto no numérico. Convierte primero las calificaciones a una escala numérica o desactiva `LG-002` y `LG-003` con `disabledRules`.

**P: `LG-004` y `LG-007` nunca informan problemas; ¿significa que aprobaron?**
R: No. Ambas vienen sin configurar y se registran explícitamente en `skipped` hasta que tu organización defina un umbral de brecha y vocabulario de estado.

**P: ¿Los datos del registro se suben o guardan en disco?**
R: No. Las comprobaciones se ejecutan estrictamente en memoria y en solo lectura; solo la salida de herramienta (incluyendo ruta y extractos afectados) entra en el registro de sesión del host DSH.

## Ecosistema e interoperabilidad

`dsh-learning-gap-check` forma parte de la familia de complementos DeepSeek Harness de PerryLink (99 complementos Apache-2.0) y complementa herramientas de formación/revisión como [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check). Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md) para más detalles. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
