'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const run = promisify(execFile);
const isMusicRemote = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)akari-taomini\/music(?:\.git)?\/?$/i;

async function git(directory, ...args) {
  const { stdout } = await run('git', ['-C', directory, '-c', 'core.hooksPath=/dev/null', ...args], {
    timeout: 5000,
    maxBuffer: 64 * 1024,
  });
  return stdout.trim();
}

async function isMainCheckout(directory) {
  if (!(await fs.lstat(directory)).isDirectory() || !(await fs.lstat(path.join(directory, '.git'))).isDirectory()) return false;
  return isMusicRemote.test(await git(directory, 'config', '--local', '--get', 'remote.origin.url')) &&
    await git(directory, 'branch', '--show-current') === 'main';
}

async function syncCheckout(backend, frontend, revision) {
  if (!await isMainCheckout(frontend)) return;
  const current = await git(frontend, 'rev-parse', 'HEAD');
  if (current === revision) return;
  if (await git(frontend, 'status', '--porcelain')) {
    console.warn('[余音] 前端有本地修改，已跳过自动更新。');
    return;
  }
  await git(frontend, 'fetch', '--quiet', '--no-tags', '--no-recurse-submodules', '--no-write-fetch-head', backend, revision);
  // --ff-only leaves pinned, ahead, or diverged histories untouched.
  await git(frontend, 'merge', '--quiet', '--ff-only', '--no-edit', revision);
  if (await git(frontend, 'rev-parse', 'HEAD') === revision) {
    console.info('[余音] 前端已同步到 ' + revision.slice(0, 7));
  }
}

async function syncFrontend(backend, dataRoot, store) {
  if (typeof dataRoot !== 'string' || !dataRoot) return;
  try {
    await fs.access(path.join(store, 'auto-update-frontend'));
    if (!await isMainCheckout(backend)) return;
  } catch {
    return;
  }

  try {
    const revision = await git(backend, 'rev-parse', 'HEAD');
    const tavern = path.dirname(path.dirname(backend));
    const candidates = [path.join(tavern, 'public', 'scripts', 'extensions', 'third-party', 'music')];
    const accountDirs = await fs.readdir(dataRoot, { withFileTypes: true }).catch(() => []);
    for (const user of accountDirs) {
      if (!user.name.startsWith('_') && user.isDirectory()) {
        candidates.push(path.join(dataRoot, user.name, 'extensions', 'music'));
      }
    }

    for (const frontend of candidates) {
      try {
        await syncCheckout(backend, frontend, revision);
      } catch (error) {
        // A missing installation, pinned version, or unavailable Git cannot block startup.
        if (error.code !== 'ENOENT') console.warn('[余音] 前端自动同步已跳过，酒馆继续启动。');
      }
    }
  } catch {
    console.warn('[余音] 未能同步前端，酒馆继续启动。');
  }
}

module.exports = syncFrontend;
