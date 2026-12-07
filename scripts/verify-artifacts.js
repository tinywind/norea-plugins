import fs from 'node:fs';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

function runNpm(args, env = process.env) {
  const result = spawnSync(npmCommand, args, { stdio: 'inherit', env });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  if ((result.status ?? 1) !== 0) {
    process.exit(result.status ?? 1);
  }
}

function resolveArtifactBranch() {
  if (process.env.BRANCH) {
    return process.env.BRANCH;
  }
  const currentBranch = execSync('git branch --show-current').toString().trim();
  if (!currentBranch) {
    console.error(
      'Cannot determine the source branch for artifact verification.',
    );
    console.error(
      'Set BRANCH=dist/<branch> when running from a detached HEAD.',
    );
    process.exit(1);
  }
  return `dist/${currentBranch.replace(/^dist\//, '')}`;
}

const reuseCompile = process.argv.includes('--reuse-compile');

fs.rmSync('.dist', { recursive: true, force: true });
fs.rmSync('total.svg', { force: true });

if (!reuseCompile || !fs.existsSync(path.join('.js', 'plugins'))) {
  runNpm(['run', 'build:compile']);
}

const env = {
  ...process.env,
  BRANCH: resolveArtifactBranch(),
};

runNpm(['run', 'build:manifest'], env);
runNpm(['run', 'verify:plugins'], env);
