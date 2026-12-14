import type { Report, ReportSuite, ReportTest } from './report.ts';

/** The result of one test. */
export type Outcome = 'passed' | 'failed' | 'pending' | 'skipped';

/** One test with its outcome and the file of its suite. */
export interface TestCase extends ReportTest {
  readonly outcome: Outcome;
  readonly file: string;
}

const outcomesByUuid = (suite: ReportSuite): ReadonlyMap<string, Outcome> =>
  new Map<string, Outcome>([
    ...suite.skipped.map((uuid) => [uuid, 'skipped'] as const),
    ...suite.pending.map((uuid) => [uuid, 'pending'] as const),
    ...suite.failures.map((uuid) => [uuid, 'failed'] as const),
    ...suite.passes.map((uuid) => [uuid, 'passed'] as const),
  ]);

const suiteTestCases = (suite: ReportSuite, parentFile: string): readonly TestCase[] => {
  const file = suite.file === '' ? parentFile : suite.file;
  const outcomes = outcomesByUuid(suite);
  const own = suite.tests.flatMap((test) => {
    const outcome = outcomes.get(test.uuid);
    return outcome === undefined ? [] : [{ ...test, outcome, file }];
  });
  return [...own, ...suite.suites.flatMap((child) => suiteTestCases(child, file))];
};

/**
 * List all tests that have an outcome, in report order (depth first).
 * A nested suite without a file uses the file of its parent suite.
 */
export const listTestCases = (report: Report): readonly TestCase[] =>
  report.suites.flatMap((suite) => suiteTestCases(suite, ''));
