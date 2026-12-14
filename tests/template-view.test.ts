import assert from 'node:assert/strict';

import { parseReport } from '../src/domain/parse-report.ts';
import { summarize } from '../src/domain/summary.ts';
import { toTemplateView } from '../src/render/template-view.ts';
import { emptyReport, multiReport, singleOutcomeReport } from './fixtures/reports.ts';

const viewOf = (raw: unknown, title = 'Test Report') =>
  toTemplateView(summarize(parseReport(raw)), title);

describe('toTemplateView', () => {
  it('gives the run data with the version 2 tag names', () => {
    const view = viewOf(singleOutcomeReport, 'My Title');

    assert.equal(view.title, 'My Title');
    assert.equal(view.startDate, '2024-01-01T00:00:00Z');
    assert.equal(view.duration, 1234);
    assert.equal(view.durationSeconds, 1.23);
    assert.equal(view.passRate, 25);
    assert.equal(view.totalTests, 4);
    assert.equal(view.otherTestsCount, 1);
  });

  it('gives the count and a flag for each outcome', () => {
    const view = viewOf(multiReport);

    assert.equal(view.passedTestsCount, 2);
    assert.equal(view.failedTestsCount, 1);
    assert.equal(view.skippedTestsCount, 1);
    assert.equal(view.skippedOtherTestsCount, 1);
    assert.equal(view.passedExists, true);
    assert.equal(view.failedExists, true);
    assert.equal(view.skippedExists, true);
    assert.equal(view.skippedOtherExists, true);
  });

  it('maps pending tests to "skipped" and skipped tests to "skippedOther"', () => {
    const view = viewOf(singleOutcomeReport);

    assert.deepEqual(
      view.skippedTests.map((test) => test.uuid),
      ['pd-1']
    );
    assert.deepEqual(
      view.skippedOtherTests.map((test) => test.uuid),
      ['s-1']
    );
  });

  it('gives each test the path, title and error tags', () => {
    const [failed] = viewOf(singleOutcomeReport).failedTests;

    assert.deepEqual(failed, {
      uuid: 'f-1',
      title: 'fail test',
      fullTitle: 'suite fail test',
      path: '/tests/suite-a.js',
      duration: 5,
      timedOut: false,
      code: '// test code',
      err: { message: 'expected <a> to equal <b>', estack: 'stack', diff: 'diff' },
    });
  });

  it('gives an empty error for a test without error', () => {
    const [passed] = viewOf(singleOutcomeReport).passedTests;

    assert.deepEqual(passed?.err, {});
  });

  it('sets all flags to false for an empty report', () => {
    const view = viewOf(emptyReport);

    assert.equal(view.passedExists, false);
    assert.equal(view.failedExists, false);
    assert.equal(view.skippedExists, false);
    assert.equal(view.skippedOtherExists, false);
  });
});
