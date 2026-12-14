import assert from 'node:assert/strict';

import { parseCliArgs, UsageError } from '../src/cli/args.ts';

describe('parseCliArgs', () => {
  it('gives the defaults when only the report path is given', () => {
    assert.deepEqual(parseCliArgs(['-p', 'report.json']), {
      kind: 'convert',
      reportPath: 'report.json',
      outputPath: './md-reports/output.md',
      title: 'Test Report',
      failOnFailures: false,
      verbose: false,
    });
  });

  it('reads all long options', () => {
    assert.deepEqual(
      parseCliArgs([
        '--path=r.json',
        '--output',
        'o.md',
        '--template',
        't.md',
        '--title',
        'Nightly',
        '--fail-on-failures',
        '--verbose',
      ]),
      {
        kind: 'convert',
        reportPath: 'r.json',
        outputPath: 'o.md',
        templatePath: 't.md',
        title: 'Nightly',
        failOnFailures: true,
        verbose: true,
      }
    );
  });

  it('reads all short options', () => {
    assert.deepEqual(
      parseCliArgs(['-p', 'r.json', '-o', 'o.md', '-t', 't.md', '-T', 'Nightly', '-f', '-v']),
      {
        kind: 'convert',
        reportPath: 'r.json',
        outputPath: 'o.md',
        templatePath: 't.md',
        title: 'Nightly',
        failOnFailures: true,
        verbose: true,
      }
    );
  });

  it('gives the help command', () => {
    assert.deepEqual(parseCliArgs(['--help']), { kind: 'help' });
    assert.deepEqual(parseCliArgs(['-p', 'r.json', '-h']), { kind: 'help' });
  });

  it('gives the version command', () => {
    assert.deepEqual(parseCliArgs(['--version']), { kind: 'version' });
    assert.deepEqual(parseCliArgs(['-V']), { kind: 'version' });
  });

  it('rejects a missing report path', () => {
    assert.throws(() => parseCliArgs([]), UsageError);
    assert.throws(() => parseCliArgs(['-o', 'o.md']), /--path is required/);
  });

  it('rejects an empty option value', () => {
    assert.throws(() => parseCliArgs(['-p', ' ']), /--path must not be empty/);
    assert.throws(() => parseCliArgs(['-p', 'r.json', '-o', '']), /--output must not be empty/);
  });

  it('rejects an unknown option', () => {
    assert.throws(() => parseCliArgs(['-p', 'r.json', '--color']), UsageError);
  });

  it('rejects a positional argument', () => {
    assert.throws(() => parseCliArgs(['-p', 'r.json', 'extra']), UsageError);
  });
});
