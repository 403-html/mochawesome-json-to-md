import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

/** Make a temporary folder for one test and remove it after the test. */
export const useTempDir = (): (() => string) => {
  let dir = '';
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'mochawesome-json-to-md-'));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });
  return () => dir;
};

/** File system in memory, for tests of code that reads and writes files. */
export const memoryFileSystem = (initial: Record<string, string> = {}) => {
  const files = new Map(Object.entries(initial));
  return {
    files,
    readText: (filePath: string) => {
      const content = files.get(filePath);
      return content === undefined
        ? Promise.reject(new Error(`ENOENT: no such file, open '${filePath}'`))
        : Promise.resolve(content);
    },
    writeText: (filePath: string, content: string) => {
      files.set(filePath, content);
      return Promise.resolve();
    },
  };
};
