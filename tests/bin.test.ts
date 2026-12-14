import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { useTempDir } from './helpers.ts';
import { singleOutcomeReport } from './fixtures/reports.ts';

const BIN = fileURLToPath(new URL('../src/bin.ts', import.meta.url));

const runBin = (args: readonly string[], cwd: string) =>
  spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8' });

describe('bin', () => {
  const tempDir = useTempDir();

  const writeReport = async () => {
    const reportPath = path.join(tempDir(), 'report.json');
    await writeFile(reportPath, JSON.stringify(singleOutcomeReport));
    return reportPath;
  };

  it('writes the Markdown file with the default template', async () => {
    const reportPath = await writeReport();

    const result = runBin(['-p', reportPath, '-T', 'CLI Title'], tempDir());

    assert.equal(result.status, 0, result.stderr);
    const markdown = await readFile(path.join(tempDir(), 'md-reports', 'output.md'), 'utf8');
    assert.match(markdown, /^# CLI Title/);
  });

  it('exits with code 1 for failed tests with --fail-on-failures', async () => {
    const reportPath = await writeReport();

    const result = runBin(['-p', reportPath, '-o', 'out.md', '-f'], tempDir());

    assert.equal(result.status, 1);
    assert.match(result.stderr, /report has 1 failed test/);
  });

  it('exits with code 2 when the report does not exist', () => {
    const result = runBin(['-p', 'missing.json'], tempDir());

    assert.equal(result.status, 2);
    assert.match(result.stderr, /cannot read report file: missing\.json/);
  });

  it('shows the version from package.json', async () => {
    const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')) as {
      version: string;
    };

    const result = runBin(['--version'], tempDir());

    assert.equal(result.stdout, `${pkg.version}\n`);
  });
});
