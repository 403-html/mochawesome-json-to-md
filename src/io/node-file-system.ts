import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { FileSystem } from './file-system.ts';

/** File system that uses `node:fs`. All files are UTF-8. */
export const nodeFileSystem: FileSystem = {
  readText: (filePath) => readFile(filePath, 'utf8'),
  writeText: async (filePath, content) => {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, content, 'utf8');
  },
};
