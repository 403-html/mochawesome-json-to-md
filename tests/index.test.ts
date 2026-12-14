import assert from 'node:assert/strict';

import * as api from '../src/index.ts';
import { singleOutcomeReport } from './fixtures/reports.ts';

describe('public API', () => {
  it('exports the expected names', () => {
    assert.deepEqual(Object.keys(api).sort(), [
      'DEFAULT_TEMPLATE_PATH',
      'DEFAULT_TITLE',
      'ExitCode',
      'InputFileError',
      'ReportFormatError',
      'UsageError',
      'calculatePassRate',
      'convertReport',
      'generateMarkdown',
      'listTestCases',
      'parseCliArgs',
      'parseReport',
      'renderMarkdown',
      'runCli',
      'summarize',
      'toTemplateView',
    ]);
  });

  it('supports the step by step flow', () => {
    const summary = api.summarize(api.parseReport(singleOutcomeReport));
    const markdown = api.renderMarkdown(
      '{{failedTestsCount}} failed',
      api.toTemplateView(summary, 'Title')
    );

    assert.equal(markdown, '1 failed');
  });
});
