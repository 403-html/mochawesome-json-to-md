type State = 'passed' | 'failed' | 'pending' | 'skipped';

export const rawTest = (uuid: string, title: string, state: State) => ({
  uuid,
  title,
  fullTitle: `suite ${title}`,
  timedOut: false,
  duration: 5,
  state,
  speed: 'fast',
  pass: state === 'passed',
  fail: state === 'failed',
  pending: state === 'pending',
  context: null,
  code: '// test code',
  err:
    state === 'failed'
      ? { message: 'expected <a> to equal <b>', estack: 'stack', diff: 'diff' }
      : {},
  parentUUID: 'root',
  isHook: false,
  skipped: state === 'skipped',
});

export const singleOutcomeReport = {
  stats: { start: '2024-01-01T00:00:00Z', duration: 1234, tests: 4, other: 1 },
  results: [
    {
      file: '/tests/suite-a.js',
      passes: ['p-1'],
      failures: ['f-1'],
      pending: ['pd-1'],
      skipped: ['s-1'],
      suites: [],
      tests: [
        rawTest('p-1', 'pass test', 'passed'),
        rawTest('f-1', 'fail test', 'failed'),
        rawTest('pd-1', 'pending test', 'pending'),
        rawTest('s-1', 'skipped test', 'skipped'),
      ],
    },
  ],
};

export const multiReport = {
  stats: { start: '2024-01-02T00:00:00Z', duration: 24, tests: 6, other: 0 },
  results: [
    {
      file: '/tests/suite-b.js',
      passes: ['p-2'],
      failures: [],
      pending: [],
      skipped: ['s-2'],
      suites: [],
      tests: [rawTest('p-2', 'pass b', 'passed'), rawTest('s-2', 'skipped b', 'skipped')],
    },
    {
      file: '/tests/suite-c.js',
      passes: ['p-3'],
      failures: ['f-3'],
      pending: ['pd-3'],
      skipped: [],
      suites: [],
      tests: [
        rawTest('p-3', 'pass c', 'passed'),
        rawTest('f-3', 'fail c', 'failed'),
        rawTest('pd-3', 'pending c', 'pending'),
      ],
    },
  ],
};

export const nestedReport = {
  stats: { start: '2024-01-03T00:00:00Z', duration: 30, tests: 4, other: 2 },
  results: [
    {
      file: '/tests/root.js',
      passes: ['root-pass'],
      failures: [],
      pending: [],
      skipped: [],
      suites: [
        {
          file: '',
          passes: [],
          failures: ['child-fail'],
          pending: [],
          skipped: [],
          suites: [
            {
              file: '/tests/deep.js',
              passes: [],
              failures: [],
              pending: ['deep-pending'],
              skipped: ['deep-skipped'],
              suites: [],
              tests: [
                rawTest('deep-pending', 'deep pending', 'pending'),
                rawTest('deep-skipped', 'deep skipped', 'skipped'),
              ],
            },
          ],
          tests: [rawTest('child-fail', 'child fail', 'failed')],
        },
      ],
      tests: [rawTest('root-pass', 'root pass', 'passed')],
    },
  ],
};

export const allPassedReport = {
  stats: { start: '2024-01-01T00:00:00Z', duration: 1, tests: 1, other: 0 },
  results: [
    {
      file: '/tests/suite-a.js',
      passes: ['p-1'],
      failures: [],
      pending: [],
      skipped: [],
      suites: [],
      tests: [rawTest('p-1', 'pass test', 'passed')],
    },
  ],
};

export const emptyReport = {
  stats: { start: '2024-01-01T00:00:00Z', duration: 0, tests: 0, other: 0 },
  results: [],
};
