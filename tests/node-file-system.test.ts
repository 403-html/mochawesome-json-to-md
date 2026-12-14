import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { nodeFileSystem } from '../src/io/node-file-system.ts';
import { useTempDir } from './helpers.ts';

describe('nodeFileSystem', () => {
  const tempDir = useTempDir();

  it('reads a UTF-8 text file', async () => {
    const file = path.join(tempDir(), 'in.md');
    await writeFile(file, '# Zażółć ✔️', 'utf8');

    assert.equal(await nodeFileSystem.readText(file), '# Zażółć ✔️');
  });

  it('writes a text file and makes the missing folders', async () => {
    const file = path.join(tempDir(), 'a', 'b', 'out.md');

    await nodeFileSystem.writeText(file, '# Report');

    assert.equal(await readFile(file, 'utf8'), '# Report');
  });

  it('rejects when the file does not exist', async () => {
    await assert.rejects(nodeFileSystem.readText(path.join(tempDir(), 'missing.json')), /ENOENT/);
  });
});
