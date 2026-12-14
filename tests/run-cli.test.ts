import assert from 'node:assert/strict';

import type { ConvertOptions } from '../src/app/convert.ts';
import { generateMarkdown } from '../src/app/convert.ts';
import { InputFileError } from '../src/app/errors.ts';
import { ExitCode, runCli, type CliDependencies } from '../src/cli/run-cli.ts';
import { allPassedReport, singleOutcomeReport } from './fixtures/reports.ts';

const setup = (report: unknown = singleOutcomeReport, failure?: Error) => {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const calls: ConvertOptions[] = [];
  const dependencies: CliDependencies = {
    version: '9.9.9',
    stdout: (text) => stdout.push(text),
    stderr: (text) => stderr.push(text),
    convert: (options) => {
      calls.push(options);
      return failure === undefined
        ? Promise.resolve(generateMarkdown({ report, template: '' }))
        : Promise.reject(failure);
    },
  };
  return { stdout, stderr, calls, dependencies };
};

describe('runCli', () => {
  it('converts the report with the given options', async () => {
    const { calls, dependencies } = setup();

    const code = await runCli(
      ['-p', 'r.json', '-o', 'o.md', '-t', 't.md', '-T', 'X'],
      dependencies
    );

    assert.equal(code, ExitCode.Success);
    assert.deepEqual(calls, [
      { reportPath: 'r.json', outputPath: 'o.md', templatePath: 't.md', title: 'X' },
    ]);
  });

  it('writes nothing when it is not verbose', async () => {
    const { stdout, stderr, dependencies } = setup();

    await runCli(['-p', 'r.json'], dependencies);

    assert.deepEqual([...stdout, ...stderr], []);
  });

  it('writes the steps and the totals to stderr when it is verbose', async () => {
    const { stdout, stderr, dependencies } = setup();

    await runCli(['-p', 'r.json', '-v'], dependencies);

    assert.deepEqual(stdout, []);
    assert.match(stderr.join(''), /Reading report: r\.json/);
    assert.match(stderr.join(''), /Wrote Markdown: \.\/md-reports\/output\.md/);
    assert.match(stderr.join(''), /1 passed, 1 failed, 1 pending, 1 skipped/);
  });

  it('gives exit code 1 when there are failed tests and --fail-on-failures is set', async () => {
    const { stderr, dependencies } = setup();

    const code = await runCli(['-p', 'r.json', '-f'], dependencies);

    assert.equal(code, ExitCode.TestsFailed);
    assert.match(stderr.join(''), /report has 1 failed test/);
  });

  it('gives exit code 0 when --fail-on-failures is set and all tests passed', async () => {
    const { dependencies } = setup(allPassedReport);

    assert.equal(await runCli(['-p', 'r.json', '-f'], dependencies), ExitCode.Success);
  });

  it('gives exit code 0 for failed tests without --fail-on-failures', async () => {
    const { dependencies } = setup();

    assert.equal(await runCli(['-p', 'r.json'], dependencies), ExitCode.Success);
  });

  it('writes the help to stdout', async () => {
    const { stdout, calls, dependencies } = setup();

    const code = await runCli(['--help'], dependencies);

    assert.equal(code, ExitCode.Success);
    assert.match(stdout.join(''), /^Usage: mochawesome-json-to-md/);
    assert.deepEqual(calls, []);
  });

  it('writes the version to stdout', async () => {
    const { stdout, dependencies } = setup();

    assert.equal(await runCli(['-V'], dependencies), ExitCode.Success);
    assert.deepEqual(stdout, ['9.9.9\n']);
  });

  it('gives exit code 2 and a hint for incorrect arguments', async () => {
    const { stderr, calls, dependencies } = setup();

    const code = await runCli([], dependencies);

    assert.equal(code, ExitCode.Error);
    assert.match(stderr.join(''), /error: --path is required/);
    assert.match(stderr.join(''), /--help/);
    assert.deepEqual(calls, []);
  });

  it('gives exit code 2 when the conversion fails', async () => {
    const { stderr, dependencies } = setup(
      singleOutcomeReport,
      new InputFileError('cannot read report file: r.json')
    );

    const code = await runCli(['-p', 'r.json'], dependencies);

    assert.equal(code, ExitCode.Error);
    assert.deepEqual(stderr, ['error: cannot read report file: r.json\n']);
  });
});
