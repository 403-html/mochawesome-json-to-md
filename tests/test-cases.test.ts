import assert from 'node:assert/strict';

import { parseReport } from '../src/domain/parse-report.ts';
import { listTestCases } from '../src/domain/test-cases.ts';
import { multiReport, nestedReport, singleOutcomeReport } from './fixtures/reports.ts';

const summarizeCases = (raw: unknown) =>
  listTestCases(parseReport(raw)).map(({ uuid, outcome, file }) => ({ uuid, outcome, file }));

describe('listTestCases', () => {
  it('gives each listed test its outcome and file', () => {
    assert.deepEqual(summarizeCases(singleOutcomeReport), [
      { uuid: 'p-1', outcome: 'passed', file: '/tests/suite-a.js' },
      { uuid: 'f-1', outcome: 'failed', file: '/tests/suite-a.js' },
      { uuid: 'pd-1', outcome: 'pending', file: '/tests/suite-a.js' },
      { uuid: 's-1', outcome: 'skipped', file: '/tests/suite-a.js' },
    ]);
  });

  it('keeps the order of the suites', () => {
    assert.deepEqual(
      summarizeCases(multiReport).map((testCase) => testCase.uuid),
      ['p-2', 's-2', 'p-3', 'f-3', 'pd-3']
    );
  });

  it('uses the parent file when a nested suite has no file', () => {
    assert.deepEqual(summarizeCases(nestedReport), [
      { uuid: 'root-pass', outcome: 'passed', file: '/tests/root.js' },
      { uuid: 'child-fail', outcome: 'failed', file: '/tests/root.js' },
      { uuid: 'deep-pending', outcome: 'pending', file: '/tests/deep.js' },
      { uuid: 'deep-skipped', outcome: 'skipped', file: '/tests/deep.js' },
    ]);
  });

  it('keeps the test data', () => {
    const failed = listTestCases(parseReport(singleOutcomeReport))[1];

    assert.deepEqual(failed, {
      uuid: 'f-1',
      title: 'fail test',
      fullTitle: 'suite fail test',
      durationMs: 5,
      timedOut: false,
      code: '// test code',
      error: { message: 'expected <a> to equal <b>', stack: 'stack', diff: 'diff' },
      outcome: 'failed',
      file: '/tests/suite-a.js',
    });
  });

  it('ignores tests that are in no outcome list', () => {
    const report = parseReport({
      stats: singleOutcomeReport.stats,
      results: [{ file: 'a.js', tests: [{ uuid: 'hook', title: 'before all' }] }],
    });

    assert.deepEqual(listTestCases(report), []);
  });
});
