# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-learning-gap-check` é um plugin local offline e somente leitura para DeepSeek Harness (DSH) voltado a equipes de treinamento e RH. Ele lê um registro JSON ou YAML de lacunas de competência e planos de desenvolvimento (cabeçalho do colaborador mais linhas por competência) e executa as regras `LG-001` a `LG-007` de `rules/learning-gap-check.yaml` para verificar completude de cargo/competência, níveis numéricos, aritmética de lacunas, responsável e prazo das ações de desenvolvimento e ordem de datas.

![Captura do cartão da ferramenta dsh-learning-gap-check](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e habilite o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### Experimente primeiro após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Amostra incluída: `samples/quickstart/input/LG-001-unsafe.json`)*

2. Execute a amostra incluída (`samples/quickstart/input/LG-001-unsafe.json`) no chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproduzir a saída esperada offline a partir do repositório:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Resumo esperado: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (saída completa em `samples/quickstart/expected/result.json`).

![Captura de início rápido](docs/assets/quickstart.png)

## Capacidades principais

- **Normalização automática de colunas**: Reconhece aliases em chinês e inglês para cargo, competência, níveis exigido/atual/lacuna, ação de treinamento, responsável, prazo, data de conclusão e status.
- **Aritmética de lacunas e fechamento (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: Verifica preenchimento de `position` ou `competency`, `actualLevel` numérico, `gapLevel = requiredLevel - actualLevel` (tolerância `0`), `owner` e `dueAt` em ações preenchidas e `dueAt >= completedAt`.
- **Políticas institucionais configuráveis (`LG-004`, `LG-007`)**: Suporta limites de lacuna e vocabulários de status próprios; quando não configurados, reportam em `skipped` em vez de aprovar silenciosamente.
- **Conjunto de regras em YAML com invariantes**: Todas as 7 regras vivem em YAML com tetos de severidade aplicados na carga (`derived-from-principle` até `warn`, `institutional-configuration` até `info`).
- **Avisos transparentes de análise**: Retorna `warnings` junto com `issues` e `skipped` para colunas desconhecidas ou datas inválidas.

## Como funciona

![Fluxo de trabalho dsh-learning-gap-check](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

Registra uma única ferramenta, `learning_gap_check`. Lê um registro JSON ou YAML via caminho local (`file`) ou texto (`material`), normaliza colunas, avalia as 7 regras de `rules/learning-gap-check.yaml` (ou arquivo personalizado) e retorna `issues`, `skipped` e `warnings`.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `learning_gap_check` | Executa as verificações aritméticas e de fechamento `LG-001`–`LG-007` em um registro de lacunas | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves, parâmetros de regra e exemplos de registro. O plugin usa cartões padrão do DSH sem painéis ou comandos adicionais.

## Configuração

Funciona imediatamente. Todas as 5 chaves de configuração (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) podem ser definidas em `cordis.yml` / profile patch, enquanto os parâmetros de regra (`LG-004` e `LG-007`) ficam em `rules/learning-gap-check.yaml`. Veja [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`). Sem rede, modelos externos, gravação em disco ou cópias.
- **Limite de revisão**: Aponta somente divergências literais e aritméticas; não julga competência do colaborador nem eficácia do treinamento e não substitui revisão de RH ou gestores.
- **Limite de referência normativa**: Regras de princípio referenciam a GB/T 19025—2023 sem cláusulas literais (teto `warn`) e sem alegar adoção da ISO 10015:2019.
- **Regras não configuradas ignoradas por padrão**: `LG-004` (`threshold: 0`) e `LG-007` (`values: []`) vão para `skipped`; uma lista `issues` vazia nunca implica aprovação dessas regras.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Ambiente**: Execução local totalmente offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Restringir escopo**: Defina `onlyRules` ou `disabledRules` no profile patch e registre sua política interna via `skipNotes`.
- **Habilitar limites e status institucionais**: Copie `rules/learning-gap-check.yaml`, defina `threshold: 1` em `LG-004` e preencha `values` em `LG-007`, apontando com `rulesFile`.
- **Fluxos com Excel**: Converta planilhas Excel para JSON ou YAML antes de enviá-las a `learning_gap_check`.

## Perguntas frequentes

**P: O que acontece se o registro usar notas textuais ("Proficiente") ou letras (A/B/C)?**
R: `LG-002` exige `actualLevel` numérico e sinalizará textos. Converta para escala numérica ou desative `LG-002` e `LG-003` em `disabledRules`.

**P: `LG-004` e `LG-007` não acusaram problemas — isso significa que passaram?**
R: Não. Ambas vêm sem configuração e aparecem em `skipped` até você definir seu limite e vocabulário de status.

**P: Os dados do registro são enviados ou gravados em disco?**
R: Não. Tudo roda em memória em modo somente leitura; apenas a saída da ferramenta entra no histórico de sessão do DSH.

## Ecossistema e interoperabilidade

`dsh-learning-gap-check` integra a família PerryLink para DeepSeek Harness (99 plugins Apache-2.0) e complementa `dsh-essay-rubric-check`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md). Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
