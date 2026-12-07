import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function resolveTestConcurrency() {
  const override = process.env.TEST_CONCURRENCY;
  if (override) {
    const parsed = Number.parseInt(override, 10);
    if (Number.isInteger(parsed) && parsed > 0) {
      return parsed;
    }
  }
  const parallelism =
    typeof os.availableParallelism === 'function'
      ? os.availableParallelism()
      : os.cpus().length;
  return Math.max(1, Math.floor(parallelism / 2));
}

function discoverTests() {
  const testsDir = path.resolve('tests');
  if (!fs.existsSync(testsDir)) return [];
  return fs
    .readdirSync(testsDir, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith('.test.mjs'))
    .map(entry => path.join('tests', entry.name))
    .sort((a, b) => a.localeCompare(b));
}

const files = process.argv.slice(2);
const testFiles = files.length > 0 ? files : discoverTests();

if (testFiles.length === 0) {
  console.error('No test files found.');
  process.exit(1);
}

const concurrency = resolveTestConcurrency();
const result = spawnSync(
  process.execPath,
  ['--test', `--test-concurrency=${concurrency}`, ...testFiles],
  { stdio: 'inherit' },
);

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
