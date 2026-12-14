import type { Report } from './report.ts';
import { listTestCases, type Outcome, type TestCase } from './test-cases.ts';

/** The tests of a run, grouped by outcome. */
export type TestsByOutcome = Readonly<Record<Outcome, readonly TestCase[]>>;

/** The data of one test run, ready for a template. */
export interface Summary {
  readonly start: string;
  readonly durationMs: number;
  readonly total: number;
  readonly other: number;
  /** Percentage of passed tests, with two decimals. */
  readonly passRate: number;
  readonly tests: TestsByOutcome;
}

/** Give the percentage of passed tests, with two decimals. Gives 0 when total is 0. */
export const calculatePassRate = (passed: number, total: number): number =>
  total > 0 ? Math.round((passed / total) * 10_000) / 100 : 0;

const groupByOutcome = (testCases: readonly TestCase[]): TestsByOutcome => {
  const withOutcome = (outcome: Outcome) =>
    testCases.filter((testCase) => testCase.outcome === outcome);
  return {
    passed: withOutcome('passed'),
    failed: withOutcome('failed'),
    pending: withOutcome('pending'),
    skipped: withOutcome('skipped'),
  };
};

/** Make the summary of a report. */
export const summarize = (report: Report): Summary => {
  const tests = groupByOutcome(listTestCases(report));
  return {
    start: report.stats.start,
    durationMs: report.stats.durationMs,
    total: report.stats.total,
    other: report.stats.other,
    passRate: calculatePassRate(tests.passed.length, report.stats.total),
    tests,
  };
};
