import { parseArgs } from 'node:util';

import { DEFAULT_TITLE } from '../app/convert.ts';

export const DEFAULT_OUTPUT_PATH = './md-reports/output.md';

/** The CLI arguments are not correct. */
export class UsageError extends Error {
  override readonly name = 'UsageError';
}

export interface ConvertCommand {
  readonly kind: 'convert';
  readonly reportPath: string;
  readonly outputPath: string;
  /** Not set when the default template is used. */
  readonly templatePath?: string;
  readonly title: string;
  readonly failOnFailures: boolean;
  readonly verbose: boolean;
}

export type CliCommand = { readonly kind: 'help' } | { readonly kind: 'version' } | ConvertCommand;

export const HELP_TEXT = `Usage: mochawesome-json-to-md -p <report.json> [options]

Convert a Mochawesome JSON report to Markdown.

Options:
  -p, --path <path>         path to the Mochawesome JSON report (required)
  -o, --output <path>       path of the Markdown file (default: "${DEFAULT_OUTPUT_PATH}")
  -t, --template <path>     path to a Mustache template (default: template of the package)
  -T, --title <title>       title of the report (default: "${DEFAULT_TITLE}")
  -f, --fail-on-failures    exit with code 1 when the report has failed tests
  -v, --verbose             write the steps to stderr
  -V, --version             show the version
  -h, --help                show this help

Exit codes: 0 success, 1 failed tests (with --fail-on-failures), 2 error.

For more information, visit https://github.com/403-html/mochawesome-json-to-md
`;

const OPTIONS = {
  path: { type: 'string', short: 'p' },
  output: { type: 'string', short: 'o' },
  template: { type: 'string', short: 't' },
  title: { type: 'string', short: 'T' },
  'fail-on-failures': { type: 'boolean', short: 'f', default: false },
  verbose: { type: 'boolean', short: 'v', default: false },
  version: { type: 'boolean', short: 'V', default: false },
  help: { type: 'boolean', short: 'h', default: false },
} as const;

const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const parseRaw = (args: readonly string[]) => {
  try {
    return parseArgs({ args: [...args], options: OPTIONS, strict: true, allowPositionals: false })
      .values;
  } catch (error) {
    throw new UsageError(describeError(error), { cause: error });
  }
};

const nonEmpty = (value: string | undefined, name: string): string | undefined => {
  if (value?.trim() === '') {
    throw new UsageError(`--${name} must not be empty`);
  }
  return value;
};

/**
 * Change command-line arguments (without the node and script paths) into a command.
 * @throws {UsageError} when the arguments are not correct.
 */
export const parseCliArgs = (args: readonly string[]): CliCommand => {
  const values = parseRaw(args);
  if (values.help) {
    return { kind: 'help' };
  }
  if (values.version) {
    return { kind: 'version' };
  }
  const reportPath = nonEmpty(values.path, 'path');
  if (reportPath === undefined) {
    throw new UsageError('--path is required');
  }
  const templatePath = nonEmpty(values.template, 'template');
  return {
    kind: 'convert',
    reportPath,
    outputPath: nonEmpty(values.output, 'output') ?? DEFAULT_OUTPUT_PATH,
    ...(templatePath === undefined ? {} : { templatePath }),
    title: values.title ?? DEFAULT_TITLE,
    failOnFailures: values['fail-on-failures'],
    verbose: values.verbose,
  };
};
