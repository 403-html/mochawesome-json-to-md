import assert from 'node:assert/strict';

import { parseReport } from '../src/domain/parse-report.ts';
import { calculatePassRate, summarize } from '../src/domain/summary.ts';
import { emptyReport, multiReport, singleOutcomeReport } from './fixtures/reports.ts';

const uuids = (tests: readonly { uuid: string }[]) => tests.map((test) => test.uuid);

describe('calculatePassRate', () => {
  it('gives the percentage with two decimals', () => {
    assert.equal(calculatePassRate(1, 3), 33.33);
    assert.equal(calculatePassRate(2, 3), 66.67);
    assert.equal(calculatePassRate(4, 4), 100);
  });

  it('gives 0 when there are no tests', () => {
    assert.equal(calculatePassRate(0, 0), 0);
  });
});

describe('summarize', () => {
  it('copies the run stats', () => {
    const summary = summarize(parseReport(singleOutcomeReport));

    assert.equal(summary.start, '2024-01-01T00:00:00Z');
    assert.equal(summary.durationMs, 1234);
    assert.equal(summary.total, 4);
    assert.equal(summary.other, 1);
  });

  it('groups the tests by outcome', () => {
    const { tests } = summarize(parseReport(multiReport));

    assert.deepEqual(uuids(tests.passed), ['p-2', 'p-3']);
    assert.deepEqual(uuids(tests.failed), ['f-3']);
    assert.deepEqual(uuids(tests.pending), ['pd-3']);
    assert.deepEqual(uuids(tests.skipped), ['s-2']);
  });

  it('calculates the pass rate from the total in the stats', () => {
    assert.equal(summarize(parseReport(singleOutcomeReport)).passRate, 25);
    assert.equal(summarize(parseReport(multiReport)).passRate, 33.33);
  });

  it('gives empty groups for an empty report', () => {
    const summary = summarize(parseReport(emptyReport));

    assert.equal(summary.passRate, 0);
    assert.deepEqual(summary.tests, { passed: [], failed: [], pending: [], skipped: [] });
  });
});
