import { spawnSync } from 'node:child_process';

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit' });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  return result.status ?? 1;
}

const generateStatus = run(process.execPath, [
  'scripts/generate-plugin-index.js',
]);
if (generateStatus !== 0) {
  process.exit(generateStatus);
}

const diffStatus = run('git', [
  'diff',
  '--exit-code',
  '--',
  'plugins/index.ts',
]);
if (diffStatus !== 0) {
  console.error('plugins/index.ts is out of sync with the plugins directory.');
  console.error(
    "Run 'node scripts/generate-plugin-index.js' and commit the updated index.",
  );
  process.exit(diffStatus);
}
