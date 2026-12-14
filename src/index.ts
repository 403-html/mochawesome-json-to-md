export {
  convertReport,
  DEFAULT_TEMPLATE_PATH,
  DEFAULT_TITLE,
  generateMarkdown,
  type Conversion,
  type ConvertOptions,
  type GenerateInput,
} from './app/convert.ts';
export { InputFileError } from './app/errors.ts';
export { parseCliArgs, UsageError, type CliCommand, type ConvertCommand } from './cli/args.ts';
export { ExitCode, runCli, type CliDependencies } from './cli/run-cli.ts';
export { ReportFormatError } from './domain/errors.ts';
export { parseReport } from './domain/parse-report.ts';
export type { Report, ReportSuite, ReportTest, RunStats, TestError } from './domain/report.ts';
export {
  calculatePassRate,
  summarize,
  type Summary,
  type TestsByOutcome,
} from './domain/summary.ts';
export { listTestCases, type Outcome, type TestCase } from './domain/test-cases.ts';
export type { FileSystem } from './io/file-system.ts';
export { renderMarkdown } from './render/render-markdown.ts';
export {
  toTemplateView,
  type TemplateTest,
  type TemplateTestError,
  type TemplateView,
} from './render/template-view.ts';
