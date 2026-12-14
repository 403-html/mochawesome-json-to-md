import { fileURLToPath } from 'node:url';

import { ReportFormatError } from '../domain/errors.ts';
import { parseReport } from '../domain/parse-report.ts';
import { summarize, type Summary } from '../domain/summary.ts';
import type { FileSystem } from '../io/file-system.ts';
import { nodeFileSystem } from '../io/node-file-system.ts';
import { renderMarkdown } from '../render/render-markdown.ts';
import { toTemplateView } from '../render/template-view.ts';
import { InputFileError } from './errors.ts';

/** Absolute path of the template that comes with the package. */
export const DEFAULT_TEMPLATE_PATH = fileURLToPath(
  new URL('../../templates/default.md', import.meta.url)
);

export const DEFAULT_TITLE = 'Test Report';

export interface GenerateInput {
  /** The report data, normally from `JSON.parse`. */
  readonly report: unknown;
  /** The Mustache template text. */
  readonly template: string;
  readonly title?: string;
}

export interface Conversion {
  readonly markdown: string;
  readonly summary: Summary;
}

/**
 * Make Markdown from report data and template text. This function does no I/O.
 * @throws {ReportFormatError} when the report is not a valid Mochawesome report.
 */
export const generateMarkdown = ({
  report,
  template,
  title = DEFAULT_TITLE,
}: GenerateInput): Conversion => {
  const summary = summarize(parseReport(report));
  return { markdown: renderMarkdown(template, toTemplateView(summary, title)), summary };
};

export interface ConvertOptions {
  readonly reportPath: string;
  readonly outputPath: string;
  /** Defaults to {@link DEFAULT_TEMPLATE_PATH}. */
  readonly templatePath?: string;
  /** Defaults to {@link DEFAULT_TITLE}. */
  readonly title?: string;
  /** Defaults to the Node.js file system. */
  readonly fileSystem?: FileSystem;
}

const describeError = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const readInput = async (fileSystem: FileSystem, filePath: string, label: string) => {
  try {
    return await fileSystem.readText(filePath);
  } catch (error) {
    throw new InputFileError(`cannot read ${label} file: ${filePath} (${describeError(error)})`, {
      cause: error,
    });
  }
};

const parseJson = (text: string, filePath: string): unknown => {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new ReportFormatError(`${filePath} is not valid JSON (${describeError(error)})`, {
      cause: error,
    });
  }
};

/**
 * Read a Mochawesome JSON report, render it with a template and write the Markdown file.
 * @throws {InputFileError} when the report or template cannot be read.
 * @throws {ReportFormatError} when the report is not a valid Mochawesome report.
 */
export const convertReport = async ({
  reportPath,
  outputPath,
  templatePath = DEFAULT_TEMPLATE_PATH,
  title = DEFAULT_TITLE,
  fileSystem = nodeFileSystem,
}: ConvertOptions): Promise<Conversion> => {
  const [reportText, template] = await Promise.all([
    readInput(fileSystem, reportPath, 'report'),
    readInput(fileSystem, templatePath, 'template'),
  ]);
  const conversion = generateMarkdown({
    report: parseJson(reportText, reportPath),
    template,
    title,
  });
  await fileSystem.writeText(outputPath, conversion.markdown);
  return conversion;
};
