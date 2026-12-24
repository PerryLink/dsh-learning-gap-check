# dsh-learning-gap-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,337** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-learning-gap-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-learning-gap-check` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH) voltado a equipes de treinamento e RH. Ele lê um registro de lacunas de competência e plano de desenvolvimento em JSON ou YAML (cabeçalho do colaborador mais linhas por competência) e avalia as regras `LG-001` a `LG-007` em `rules/learning-gap-check.yaml` para verificar completude de cargo/competência, análise de níveis numéricos, aritmética de lacunas, cobertura de responsável e prazo da ação, e ordenação de datas, retornando achados por linha e campo para revisão humana.

![dsh-learning-gap-check tool card screenshot](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e habilite o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

2. Execute o exemplo incluído (`samples/quickstart/input/LG-001-unsafe.json`) no chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproduzir a saída esperada offline a partir do diretório do repositório:

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Resumo esperado: `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (saída completa em `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Normalização automática de colunas**: Reconhece aliases em chinês e inglês para cargo, competência, nível requerido/atual/lacuna, ação de treinamento, responsável, prazo, conclusão e status (insensível a maiúsculas, espaços, sublinhados e hífens).
- **Aritmética de lacunas e verificações de fechamento (`LG-001`–`LG-003`, `LG-005`–`LG-006`)**: Verifica se ao menos `position` ou `competency` estão preenchidos, `actualLevel` é numérico, `gapLevel` equivale a `requiredLevel - actualLevel` (tolerância `0`), ações preenchidas têm `owner` e `dueAt`, e `dueAt` não é anterior a `completedAt`.
- **Políticas institucionais configuráveis (`LG-004`, `LG-007`)**: Suporta limites de lacuna e vocabulários de status específicos da organização; regras não configuradas aparecem em `skipped` em vez de passar silenciosamente.
- **Conjunto de regras orientado a dados com invariantes de carga**: Todas as 7 regras vivem em YAML com tetos de severidade aplicados (`derived-from-principle` limitado a `warn`, `institutional-configuration` limitado a `info`).
- **Avisos transparentes de análise**: Retorna um array `warnings` junto de `issues` e `skipped` para destacar colunas desconhecidas ou datas não analisáveis.

## Como funciona

![dsh-learning-gap-check workflow diagram](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

O plugin registra uma única ferramenta, `learning_gap_check`. Ela lê um registro JSON ou YAML de um caminho local (`file`) ou string inline (`material`), normaliza cabeçalhos, avalia as 7 regras em `rules/learning-gap-check.yaml` (ou substituição configurada) e retorna `issues` estruturados, entradas `skipped` com motivos e `warnings` de análise.

## Comandos, ferramentas e UI

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `learning_gap_check` | Executar verificações aritméticas e de fechamento `LG-001`–`LG-007` em um registro de lacunas de aprendizagem | `file`, `material` |

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves do plugin, parâmetros de regra, definições e exemplos de formato. O plugin renderiza pelos cartões de ferramenta padrão do DSH sem adicionar painéis UI ou comandos slash personalizados.

## Configuração

O plugin funciona imediatamente. Todas as 5 chaves de configuração (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) podem ser definidas em `cordis.yml` / patches de perfil, enquanto parâmetros de regra (como o limite de `LG-004` e o vocabulário de status de `LG-007`) ficam em `rules/learning-gap-check.yaml`. Veja [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais especificados pelo usuário (`writes: []`, `network: false`, `external: []`). Não faz requisições de rede, não chama modelos, não grava em disco e não retém cópias.
- **Limite de revisão**: Reporta apenas divergências literais e aritméticas; não julga competência do colaborador, objetividade de avaliação ou eficácia do treinamento, e nunca substitui revisão de RH ou gestão. A saída passa por guarda de redação e sempre inclui aviso.
- **Limite de referência normativa**: Regras derivadas de princípios referenciam GB/T 19025—2023 (*Quality management — Guidelines for competence management and people development*); como o texto literal não é incluído, as severidades ficam limitadas a `warn` e não se declara adoção da ISO 10015:2019.
- **Regras não configuradas omitidas por padrão**: `LG-004` (`threshold: 0`) e `LG-007` (`values: []`) iniciam em `skipped`; uma lista `issues` vazia nunca implica que regras omitidas passaram.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Runtime**: Execução local totalmente offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Execuções direcionadas**: Defina `onlyRules` ou `disabledRules` no patch do seu perfil e documente sua versão de política interna em `skipNotes`.
- **Ativar limites e status institucionais**: Copie `rules/learning-gap-check.yaml`, defina `threshold: 1` para `LG-004` e preencha `values` para `LG-007`, depois aponte `rulesFile` para o arquivo personalizado.
- **Fluxos Excel**: Converta planilhas Excel para JSON ou YAML antes de passar um registro único para `learning_gap_check`.

## Perguntas frequentes

**P: O que acontece se nosso registro usar avaliações textuais ("Proficient") ou conceitos (A/B/C)?**
R: `LG-002` exige que `actualLevel` seja numérico e sinalizará texto não numérico. Converta primeiro para uma escala numérica ou desative `LG-002` e `LG-003` via `disabledRules`.

**P: `LG-004` e `LG-007` nunca reportam problemas — isso significa que passaram?**
R: Não. Ambas vêm não configuradas e se reportam explicitamente em `skipped` até que sua organização defina limite de lacuna e vocabulário de status.

**P: Os dados do registro são enviados ou salvos em disco?**
R: Não. As verificações rodam estritamente em memória e somente leitura; apenas a saída da ferramenta (incluindo caminho e trechos afetados) entra no log de sessão do host DSH.

## Ecossistema e interoperabilidade

`dsh-learning-gap-check` faz parte da família de plugins DeepSeek Harness de PerryLink (99 plugins Apache-2.0) e complementa ferramentas de treinamento/revisão como [dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check). Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md) para mais detalhes. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
