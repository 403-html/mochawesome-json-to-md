import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import {
  convertReport,
  DEFAULT_TEMPLATE_PATH,
  DEFAULT_TITLE,
  generateMarkdown,
} from '../src/app/convert.ts';
import { InputFileError } from '../src/app/errors.ts';
import { ReportFormatError } from '../src/domain/errors.ts';
import { memoryFileSystem } from './helpers.ts';
import { allPassedReport, singleOutcomeReport } from './fixtures/reports.ts';

const TEMPLATE = '# {{title}}\nPassed: {{passedTestsCount}}\nFailed: {{failedTestsCount}}\n';

describe('generateMarkdown', () => {
  it('renders the template with the report data', () => {
    const { markdown } = generateMarkdown({
      report: singleOutcomeReport,
      template: TEMPLATE,
      title: 'Nightly',
    });

    assert.equal(markdown, '# Nightly\nPassed: 1\nFailed: 1\n');
  });

  it('uses the default title', () => {
    const { markdown } = generateMarkdown({ report: allPassedReport, template: '{{title}}' });

    assert.equal(markdown, DEFAULT_TITLE);
  });

  it('gives the summary', () => {
    const { summary } = generateMarkdown({ report: singleOutcomeReport, template: '' });

    assert.equal(summary.tests.failed.length, 1);
  });

  it('rejects an invalid report', () => {
    assert.throws(() => generateMarkdown({ report: {}, template: '' }), ReportFormatError);
  });
});

describe('convertReport', () => {
  const input = () =>
    memoryFileSystem({
      'report.json': JSON.stringify(singleOutcomeReport),
      'template.md': TEMPLATE,
    });

  it('reads the report and template and writes the Markdown file', async () => {
    const fileSystem = input();

    const result = await convertReport({
      reportPath: 'report.json',
      templatePath: 'template.md',
      outputPath: 'out/report.md',
      title: 'Nightly',
      fileSystem,
    });

    assert.equal(fileSystem.files.get('out/report.md'), '# Nightly\nPassed: 1\nFailed: 1\n');
    assert.equal(result.markdown, fileSystem.files.get('out/report.md'));
  });

  it('uses the default template of the package', async () => {
    const fileSystem = memoryFileSystem({
      'report.json': JSON.stringify(singleOutcomeReport),
      [DEFAULT_TEMPLATE_PATH]: await readFile(DEFAULT_TEMPLATE_PATH, 'utf8'),
    });

    const { markdown } = await convertReport({
      reportPath: 'report.json',
      outputPath: 'out.md',
      fileSystem,
    });

    assert.match(markdown, /^# Test Report/);
    assert.match(markdown, /pass rate: 25%/);
    assert.match(markdown, /expected <a> to equal <b>/);
  });

  it('rejects with InputFileError when the report file cannot be read', async () => {
    await assert.rejects(
      convertReport({
        reportPath: 'missing.json',
        templatePath: 'template.md',
        outputPath: 'out.md',
        fileSystem: input(),
      }),
      (error: unknown) =>
        error instanceof InputFileError &&
        error.message.includes('cannot read report file: missing.json')
    );
  });

  it('rejects with InputFileError when the template file cannot be read', async () => {
    await assert.rejects(
      convertReport({
        reportPath: 'report.json',
        templatePath: 'missing.md',
        outputPath: 'out.md',
        fileSystem: input(),
      }),
      /cannot read template file: missing\.md/
    );
  });

  it('rejects with ReportFormatError when the report is not JSON', async () => {
    const fileSystem = memoryFileSystem({ 'report.json': '{invalid', 'template.md': '' });

    await assert.rejects(
      convertReport({
        reportPath: 'report.json',
        templatePath: 'template.md',
        outputPath: 'out.md',
        fileSystem,
      }),
      (error: unknown) =>
        error instanceof ReportFormatError &&
        error.message.includes('report.json is not valid JSON')
    );
  });

  it('does not write a file when the report is invalid', async () => {
    const fileSystem = memoryFileSystem({ 'report.json': '{}', 'template.md': '' });

    await assert.rejects(
      convertReport({
        reportPath: 'report.json',
        templatePath: 'template.md',
        outputPath: 'out.md',
        fileSystem,
      })
    );
    assert.equal(fileSystem.files.has('out.md'), false);
  });
});
