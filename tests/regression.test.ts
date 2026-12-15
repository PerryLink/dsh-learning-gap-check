import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'learning-gap-check.yaml')

async function loadPack() {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-learning-gap-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadPack()
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: level parsing and missing comparison dates', () => {
  it('reports a non-numeric required level', async () => {
    const material = { rows: [{ 岗位: '设备工程师', 能力项: '故障诊断', 要求等级: '精通', 现有等级: '3' }] }
    const report = await run(material, { onlyRules: ['LG-002'] })
    const issues = report.issues.filter((issue) => issue.ruleId === 'LG-002')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.found).toContain('requiredLevel')
  })

  it('records LG-006 as skipped when the completion deadline has no value', async () => {
    const material = { rows: [{ 岗位: '设备工程师', 能力项: '故障诊断', 完成日期: '2026-02-01', 完成期限: '' }] }
    const report = await run(material, { onlyRules: ['LG-006'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'LG-006')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'LG-006')).toBe(true)
  })

  it('checks a header-only aggregate formula once', async () => {
    const material = {
      rows: [
        { 岗位: '设备工程师', 能力项: '故障诊断' },
        { 岗位: '工艺工程师', 能力项: '工艺控制' },
      ],
      requiredLevel: '4',
      actualLevel: '3',
      gapLevel: '99',
    }
    const report = await run(material, { onlyRules: ['LG-003'] })
    const issues = report.issues.filter((issue) => issue.ruleId === 'LG-003')
    expect(issues).toHaveLength(1)
    expect(issues[0]?.locator.row).toBeUndefined()
  })
})
