/** Error data of a failed test. */
export interface TestError {
  readonly message: string;
  readonly stack?: string;
  readonly diff?: string;
}

/** One test from a Mochawesome suite. */
export interface ReportTest {
  readonly uuid: string;
  readonly title: string;
  readonly fullTitle: string;
  readonly durationMs: number;
  readonly timedOut: boolean;
  /** Source code of the test. */
  readonly code?: string;
  readonly error?: TestError;
}

/** One Mochawesome suite. Suites can contain other suites. */
export interface ReportSuite {
  readonly file: string;
  readonly passes: readonly string[];
  readonly failures: readonly string[];
  readonly pending: readonly string[];
  readonly skipped: readonly string[];
  readonly tests: readonly ReportTest[];
  readonly suites: readonly ReportSuite[];
}

/** Totals for one test run. */
export interface RunStats {
  readonly start: string;
  readonly durationMs: number;
  readonly total: number;
  readonly other: number;
}

/** A Mochawesome report after validation. */
export interface Report {
  readonly stats: RunStats;
  readonly suites: readonly ReportSuite[];
}
