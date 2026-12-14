import type { Summary } from '../domain/summary.ts';
import type { TestCase } from '../domain/test-cases.ts';

/** Error tags of one test. Empty when the test has no error. */
export interface TemplateTestError {
  readonly message?: string;
  readonly estack?: string;
  readonly diff?: string;
}

/** Tags of one test in a list. */
export interface TemplateTest {
  readonly uuid: string;
  readonly title: string;
  readonly fullTitle: string;
  /** File of the suite that contains the test. */
  readonly path: string;
  /** Duration in milliseconds. */
  readonly duration: number;
  readonly timedOut: boolean;
  /** Source code of the test. */
  readonly code?: string;
  readonly err: TemplateTestError;
}

/**
 * All tags that a Mustache template can use.
 * The names are the same as in version 2, so old templates continue to work.
 */
export interface TemplateView {
  readonly title: string;
  readonly startDate: string;
  /** Duration in milliseconds. */
  readonly duration: number;
  readonly durationSeconds: number;
  readonly passRate: number;
  readonly totalTests: number;
  readonly otherTestsCount: number;
  readonly passedTestsCount: number;
  readonly failedTestsCount: number;
  /** Count of pending tests. */
  readonly skippedTestsCount: number;
  /** Count of skipped tests. */
  readonly skippedOtherTestsCount: number;
  readonly passedExists: boolean;
  readonly failedExists: boolean;
  readonly skippedExists: boolean;
  readonly skippedOtherExists: boolean;
  readonly passedTests: readonly TemplateTest[];
  readonly failedTests: readonly TemplateTest[];
  /** Pending tests. */
  readonly skippedTests: readonly TemplateTest[];
  /** Skipped tests. */
  readonly skippedOtherTests: readonly TemplateTest[];
}

const toSeconds = (milliseconds: number): number => Math.round(milliseconds / 10) / 100;

const toTemplateError = (testCase: TestCase): TemplateTestError => {
  const { error } = testCase;
  if (error === undefined) {
    return {};
  }
  return {
    message: error.message,
    ...(error.stack === undefined ? {} : { estack: error.stack }),
    ...(error.diff === undefined ? {} : { diff: error.diff }),
  };
};

const toTemplateTest = (testCase: TestCase): TemplateTest => ({
  uuid: testCase.uuid,
  title: testCase.title,
  fullTitle: testCase.fullTitle,
  path: testCase.file,
  duration: testCase.durationMs,
  timedOut: testCase.timedOut,
  ...(testCase.code === undefined ? {} : { code: testCase.code }),
  err: toTemplateError(testCase),
});

/** Make the template tags from a run summary. */
export const toTemplateView = (summary: Summary, title: string): TemplateView => {
  const passed = summary.tests.passed.map(toTemplateTest);
  const failed = summary.tests.failed.map(toTemplateTest);
  const pending = summary.tests.pending.map(toTemplateTest);
  const skipped = summary.tests.skipped.map(toTemplateTest);
  return {
    title,
    startDate: summary.start,
    duration: summary.durationMs,
    durationSeconds: toSeconds(summary.durationMs),
    passRate: summary.passRate,
    totalTests: summary.total,
    otherTestsCount: summary.other,
    passedTestsCount: passed.length,
    failedTestsCount: failed.length,
    skippedTestsCount: pending.length,
    skippedOtherTestsCount: skipped.length,
    passedExists: passed.length > 0,
    failedExists: failed.length > 0,
    skippedExists: pending.length > 0,
    skippedOtherExists: skipped.length > 0,
    passedTests: passed,
    failedTests: failed,
    skippedTests: pending,
    skippedOtherTests: skipped,
  };
};
