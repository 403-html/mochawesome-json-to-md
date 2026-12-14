import assert from 'node:assert/strict';

import { ReportFormatError } from '../src/domain/errors.ts';
import { parseReport } from '../src/domain/parse-report.ts';
import { nestedReport, singleOutcomeReport } from './fixtures/reports.ts';

const withStats = (stats: unknown) => ({ ...singleOutcomeReport, stats });

describe('parseReport', () => {
  it('returns the run stats', () => {
    const report = parseReport(singleOutcomeReport);

    assert.deepEqual(report.stats, {
      start: '2024-01-01T00:00:00Z',
      durationMs: 1234,
      total: 4,
      other: 1,
    });
  });

  it('returns the suites with their tests and outcome lists', () => {
    const [suite] = parseReport(singleOutcomeReport).suites;

    assert.ok(suite);
    assert.equal(suite.file, '/tests/suite-a.js');
    assert.deepEqual(suite.passes, ['p-1']);
    assert.deepEqual(suite.failures, ['f-1']);
    assert.deepEqual(suite.pending, ['pd-1']);
    assert.deepEqual(suite.skipped, ['s-1']);
    assert.deepEqual(
      suite.tests.map((test) => test.uuid),
      ['p-1', 'f-1', 'pd-1', 's-1']
    );
  });

  it('keeps the test fields that the templates use', () => {
    const failed = parseReport(singleOutcomeReport).suites[0]?.tests[1];

    assert.deepEqual(failed, {
      uuid: 'f-1',
      title: 'fail test',
      fullTitle: 'suite fail test',
      durationMs: 5,
      timedOut: false,
      code: '// test code',
      error: { message: 'expected <a> to equal <b>', stack: 'stack', diff: 'diff' },
    });
  });

  it('parses nested suites', () => {
    const [root] = parseReport(nestedReport).suites;

    assert.equal(root?.suites[0]?.suites[0]?.file, '/tests/deep.js');
  });

  it('uses empty lists when optional lists are missing', () => {
    const report = parseReport({
      stats: singleOutcomeReport.stats,
      results: [{ file: 'a.js' }],
    });

    assert.deepEqual(report.suites, [
      { file: 'a.js', passes: [], failures: [], pending: [], skipped: [], tests: [], suites: [] },
    ]);
  });

  it('rejects a value that is not an object', () => {
    assert.throws(() => parseReport(null), ReportFormatError);
    assert.throws(() => parseReport('text'), /report must be an object/);
  });

  it('rejects a report without a results array', () => {
    assert.throws(
      () => parseReport({ stats: singleOutcomeReport.stats }),
      /results must be an array/
    );
  });

  it('rejects a report without valid stats', () => {
    assert.throws(() => parseReport(withStats(null)), /stats must be an object/);
    assert.throws(
      () => parseReport(withStats({ start: 'x', duration: 1, tests: 1 })),
      /stats\.other must be a number/
    );
    assert.throws(
      () => parseReport(withStats({ start: 1, duration: 1, tests: 1, other: 0 })),
      /stats\.start must be a string/
    );
  });

  it('rejects a test without a uuid and gives its location', () => {
    const report = {
      stats: singleOutcomeReport.stats,
      results: [{ tests: [{ title: 'no id' }] }],
    };

    assert.throws(() => parseReport(report), /results\[0\]\.tests\[0\]\.uuid must be a string/);
  });

  it('rejects an outcome list that refers to an unknown test', () => {
    const report = {
      stats: singleOutcomeReport.stats,
      results: [{ file: 'a.js', passes: ['missing-uuid'], tests: [] }],
    };

    assert.throws(
      () => parseReport(report),
      /results\[0\]\.passes refers to unknown test "missing-uuid"/
    );
  });
});

describe('parseReport test defaults', () => {
  it('uses defaults for optional test fields', () => {
    const report = parseReport({
      stats: singleOutcomeReport.stats,
      results: [{ tests: [{ uuid: 'a', title: 'only title' }] }],
    });

    assert.deepEqual(report.suites[0]?.tests[0], {
      uuid: 'a',
      title: 'only title',
      fullTitle: 'only title',
      durationMs: 0,
      timedOut: false,
    });
  });
});
