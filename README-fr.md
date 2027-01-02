# dsh-learning-gap-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-learning-gap-check` est un plugin DeepSeek Harness (DSH) local hors ligne et en lecture seule destiné aux équipes formation et RH. Il lit un registre JSON ou YAML d'écarts de compétences et de plans de développement (en-tête collaborateur + une ligne par compétence) et évalue les règles `LG-001` à `LG-007` de `rules/learning-gap-check.yaml` pour contrôler la complétude poste/compétence, les niveaux numériques, l'arithmétique des écarts, la présence d'un responsable et d'une échéance pour chaque action, ainsi que l'ordre chronologique des dates.

![Capture carte d'outil dsh-learning-gap-check](docs/assets/dsh-learning-gap-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-learning-gap-check
```

### À essayer juste après l'installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/LG-001-unsafe.json`)*

2. Exécutez l'exemple inclus (`samples/quickstart/input/LG-001-unsafe.json`) dans le chat :

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Pour reproduire la sortie attendue hors ligne depuis le dépôt :

```bash
pnpm run build && node samples/quickstart/run.mjs
```

Résumé attendu : `learning_gap_check: 1 issue(s) — error 0, warn 1, info 0`, `skipped: 2` (sortie complète dans `samples/quickstart/expected/result.json`).

![Capture de démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Normalisation automatique des colonnes** : Reconnaît les alias chinois et anglais pour poste, compétence, niveaux requis/actuel/écart, action de formation, responsable, échéance, date d'achèvement et statut.
- **Arithmétique d'écarts et bouclage (`LG-001`–`LG-003`, `LG-005`–`LG-006`)** : Vérifie la présence de `position` ou `competency`, la validité numérique de `actualLevel`, l'égalité `gapLevel = requiredLevel - actualLevel` (tolérance `0`), la présence de `owner` et `dueAt` pour chaque action, et `dueAt >= completedAt`.
- **Politiques institutionnelles configurables (`LG-004`, `LG-007`)** : Prend en charge un seuil d'écart et un vocabulaire de statuts internes ; non configurés, ils apparaissent dans `skipped` au lieu de réussir silencieusement.
- **Règles YAML avec invariants au chargement** : Les 7 règles vivent en YAML avec plafonds de gravité appliqués (`derived-from-principle` plafonné à `warn`, `institutional-configuration` à `info`).
- **Avertissements d'analyse transparents** : Retourne `warnings` avec `issues` et `skipped` pour les colonnes inconnues ou dates illisibles.

## Fonctionnement

![Diagramme de flux dsh-learning-gap-check](docs/assets/dsh-learning-gap-check-flow-v5-light.svg)

Le plugin enregistre un outil unique, `learning_gap_check`. Il lit un registre JSON/YAML via chemin local (`file`) ou texte (`material`), normalise les colonnes, exécute les 7 règles de `rules/learning-gap-check.yaml` (ou d'un fichier personnalisé) et renvoie `issues`, `skipped` et `warnings`.

## Commandes, outils et interface

| Outil | Rôle | Paramètres clés |
|---|---|---|
| `learning_gap_check` | Exécute les contrôles arithmétiques et de bouclage `LG-001`–`LG-007` sur un registre d'écarts | `file`, `material` |

Consultez [docs/configuration.md](docs/configuration.md) pour toutes les clés, paramètres de règle et exemples. Le plugin utilise les cartes standard DSH sans panneau ni commande dédiée.

## Configuration

Prêt à l'emploi. Les 5 clés de configuration (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) se règlent dans `cordis.yml` / profile patch, et les paramètres par règle (`LG-004`, `LG-007`) dans `rules/learning-gap-check.yaml`. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : Lit uniquement les fichiers locaux indiqués par l'utilisateur (`writes: []`, `network: false`, `external: []`). Aucun appel réseau, modèle externe, écriture disque ou copie.
- **Périmètre de revue** : Signale uniquement les écarts littéraux et arithmétiques ; ne juge ni la compétence du salarié ni l'efficacité de la formation et ne remplace pas la revue RH ou managériale.
- **Référence normative** : Les règles de principe se réfèrent à GB/T 19025—2023 sans clauses littérales (plafond `warn`) et sans revendiquer d'adoption d'ISO 10015:2019.
- **Règles non configurées ignorées par défaut** : `LG-004` (`threshold: 0`) et `LG-007` (`values: []`) passent dans `skipped` ; une liste `issues` vide n'implique jamais leur réussite.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : Entièrement hors ligne en local sur Windows, macOS et Linux

## Extensions et usage avancé

- **Cibler les règles** : Définissez `onlyRules` ou `disabledRules` dans le profile patch et documentez votre référentiel via `skipNotes`.
- **Activer seuils et statuts internes** : Copiez `rules/learning-gap-check.yaml`, définissez `threshold: 1` pour `LG-004` et renseignez `values` pour `LG-007`, puis passez le fichier via `rulesFile`.
- **Flux Excel** : Convertissez vos feuilles Excel en JSON ou YAML avant de les soumettre à `learning_gap_check`.

## FAQ

**Q : Que se passe-t-il si le registre utilise des niveaux textuels (« Maîtrisé ») ou des lettres (A/B/C) ?**
R : `LG-002` exige un `actualLevel` numérique et signalera ces valeurs. Convertissez en échelle numérique ou désactivez `LG-002` et `LG-003` via `disabledRules`.

**Q : `LG-004` et `LG-007` ne signalent rien — sont-elles validées ?**
R : Non. Elles sont non configurées par défaut et inscrites dans `skipped` jusqu'à définition de vos propres paramètres.

**Q : Les données du registre sont-elles envoyées ou stockées sur disque ?**
R : Non. L'exécution reste strictement en mémoire et en lecture seule ; seule la sortie d'outil apparaît dans le journal de session DSH.

## Écosystème et interopérabilité

`dsh-learning-gap-check` appartient à la famille PerryLink pour DeepSeek Harness (99 plugins Apache-2.0) et complète `dsh-essay-rubric-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) et [SECURITY.md](SECURITY.md). Distribué sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
