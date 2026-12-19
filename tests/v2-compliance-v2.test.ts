import { describe, it, expect } from 'vitest';
import { runLearningGapCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-learning-gap-check v2 compliance', () => {
  it('flags mastery below 60% and enforces student offlineOnly guard', () => {
    const res = runLearningGapCheckV2(
      { docId: 'STU-1', text: 'Math quiz', fields: { coreMasteryPct: 48 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.deterministicFindings[0]?.severity).toBe('warning');
  });
});
