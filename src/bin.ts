#!/usr/bin/env node
import { readFileSync } from 'node:fs';

import { convertReport } from './app/convert.ts';
import { runCli } from './cli/run-cli.ts';

const readVersion = (): string => {
  const packageJson: unknown = JSON.parse(
    readFileSync(new URL('../package.json', import.meta.url), 'utf8')
  );
  const version =
    typeof packageJson === 'object' && packageJson !== null && 'version' in packageJson
      ? packageJson.version
      : undefined;
  return typeof version === 'string' ? version : 'unknown';
};

process.exitCode = await runCli(process.argv.slice(2), {
  version: readVersion(),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  convert: convertReport,
});
