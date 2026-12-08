import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const INDEX_PATH = 'plugins/index.ts';

function readIndexFile() {
  return fs.existsSync(INDEX_PATH) ? fs.readFileSync(INDEX_PATH, 'utf8') : null;
}

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  return result.status ?? 1;
}

const before = readIndexFile();
const generateStatus = run(process.execPath, [
  'scripts/generate-plugin-index.js',
]);
if (generateStatus !== 0) {
  process.exit(generateStatus);
}

const after = readIndexFile();
if (before !== after) {
  console.error('plugins/index.ts is out of sync with the plugins directory.');
  console.error(
    "Run 'node scripts/generate-plugin-index.js' and commit the updated index.",
  );
  process.exit(1);
}
