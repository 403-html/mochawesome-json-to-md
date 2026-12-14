import { ReportFormatError } from './errors.ts';
import type { Report, ReportSuite, ReportTest, RunStats, TestError } from './report.ts';

type JsonObject = Readonly<Record<string, unknown>>;

const fail = (message: string): never => {
  throw new ReportFormatError(message);
};

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const expectObject = (value: unknown, path: string): JsonObject =>
  isObject(value) ? value : fail(`${path} must be an object`);

const expectArray = (value: unknown, path: string): readonly unknown[] =>
  Array.isArray(value) ? value : fail(`${path} must be an array`);

const expectString = (value: unknown, path: string): string =>
  typeof value === 'string' ? value : fail(`${path} must be a string`);

const expectNumber = (value: unknown, path: string): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fail(`${path} must be a number`);

const optionalArray = (value: unknown, path: string): readonly unknown[] =>
  value === undefined || value === null ? [] : expectArray(value, path);

const optionalString = (value: unknown): string | undefined =>
  typeof value === 'string' ? value : undefined;

const parseStats = (value: unknown): RunStats => {
  const stats = expectObject(value, 'stats');
  return {
    start: expectString(stats['start'], 'stats.start'),
    durationMs: expectNumber(stats['duration'], 'stats.duration'),
    total: expectNumber(stats['tests'], 'stats.tests'),
    other: expectNumber(stats['other'], 'stats.other'),
  };
};

const parseError = (value: unknown): TestError | undefined => {
  if (!isObject(value) || typeof value['message'] !== 'string') {
    return undefined;
  }
  const stack = optionalString(value['estack']);
  const diff = optionalString(value['diff']);
  return {
    message: value['message'],
    ...(stack === undefined ? {} : { stack }),
    ...(diff === undefined ? {} : { diff }),
  };
};

const parseTest = (value: unknown, path: string): ReportTest => {
  const test = expectObject(value, path);
  const title = expectString(test['title'], `${path}.title`);
  const code = optionalString(test['code']);
  const error = parseError(test['err']);
  return {
    uuid: expectString(test['uuid'], `${path}.uuid`),
    title,
    fullTitle: optionalString(test['fullTitle']) ?? title,
    durationMs: typeof test['duration'] === 'number' ? test['duration'] : 0,
    timedOut: test['timedOut'] === true,
    ...(code === undefined ? {} : { code }),
    ...(error === undefined ? {} : { error }),
  };
};

const parseUuidList = (
  value: unknown,
  path: string,
  knownUuids: ReadonlySet<string>
): readonly string[] =>
  optionalArray(value, path).map((item, index) => {
    const uuid = expectString(item, `${path}[${String(index)}]`);
    return knownUuids.has(uuid) ? uuid : fail(`${path} refers to unknown test "${uuid}"`);
  });

const parseSuite = (value: unknown, path: string): ReportSuite => {
  const suite = expectObject(value, path);
  const tests = optionalArray(suite['tests'], `${path}.tests`).map((test, index) =>
    parseTest(test, `${path}.tests[${String(index)}]`)
  );
  const knownUuids = new Set(tests.map((test) => test.uuid));
  const uuidList = (key: string) => parseUuidList(suite[key], `${path}.${key}`, knownUuids);
  return {
    file: optionalString(suite['file']) ?? '',
    passes: uuidList('passes'),
    failures: uuidList('failures'),
    pending: uuidList('pending'),
    skipped: uuidList('skipped'),
    tests,
    suites: optionalArray(suite['suites'], `${path}.suites`).map((child, index) =>
      parseSuite(child, `${path}.suites[${String(index)}]`)
    ),
  };
};

/**
 * Validate an unknown value (normally parsed JSON) as a Mochawesome report.
 * @throws {ReportFormatError} when the value does not have the expected structure.
 */
export const parseReport = (value: unknown): Report => {
  const report = expectObject(value, 'report');
  return {
    stats: parseStats(report['stats']),
    suites: expectArray(report['results'], 'results').map((suite, index) =>
      parseSuite(suite, `results[${String(index)}]`)
    ),
  };
};
