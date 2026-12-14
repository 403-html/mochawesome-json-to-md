import type { Conversion, ConvertOptions } from '../app/convert.ts';
import type { Summary } from '../domain/summary.ts';
import { HELP_TEXT, parseCliArgs, UsageError, type ConvertCommand } from './args.ts';

/** Exit codes of the CLI. */
export const ExitCode = {
  Success: 0,
  TestsFailed: 1,
  Error: 2,
} as const;

export type ExitCode = (typeof ExitCode)[keyof typeof ExitCode];

/** The effects that the CLI uses. Replace them in tests. */
export interface CliDependencies {
  readonly version: string;
  readonly stdout: (text: string) => void;
  readonly stderr: (text: string) => void;
  readonly convert: (options: ConvertOptions) => Promise<Conversion>;
}

const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const formatTotals = ({ tests }: Summary): string =>
  `${String(tests.passed.length)} passed, ${String(tests.failed.length)} failed, ` +
  `${String(tests.pending.length)} pending, ${String(tests.skipped.length)} skipped`;

const runConvert = async (
  command: ConvertCommand,
  { convert, stderr }: CliDependencies
): Promise<ExitCode> => {
  const log = (message: string) => {
    if (command.verbose) {
      stderr(`${message}\n`);
    }
  };
  log(`Reading report: ${command.reportPath}`);
  log(`Using template: ${command.templatePath ?? '(default)'}`);
  const { summary } = await convert({
    reportPath: command.reportPath,
    outputPath: command.outputPath,
    ...(command.templatePath === undefined ? {} : { templatePath: command.templatePath }),
    title: command.title,
  });
  log(`Wrote Markdown: ${command.outputPath}`);
  log(`Tests: ${formatTotals(summary)}`);

  const failed = summary.tests.failed.length;
  if (command.failOnFailures && failed > 0) {
    stderr(`error: report has ${String(failed)} failed test(s)\n`);
    return ExitCode.TestsFailed;
  }
  return ExitCode.Success;
};

/**
 * Run the CLI with the given arguments (without the node and script paths).
 * The function does not throw. It gives the exit code.
 */
export const runCli = async (
  args: readonly string[],
  dependencies: CliDependencies
): Promise<ExitCode> => {
  try {
    const command = parseCliArgs(args);
    switch (command.kind) {
      case 'help':
        dependencies.stdout(HELP_TEXT);
        return ExitCode.Success;
      case 'version':
        dependencies.stdout(`${dependencies.version}\n`);
        return ExitCode.Success;
      case 'convert':
        return await runConvert(command, dependencies);
    }
  } catch (error) {
    const hint = error instanceof UsageError ? '\nRun with --help to see the options.' : '';
    dependencies.stderr(`error: ${describeError(error)}${hint}\n`);
    return ExitCode.Error;
  }
};
