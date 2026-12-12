'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const run = promisify(execFile);
const isMusicRemote = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)akari-taomini\/music(?:\.git)?\/?$/i;

async function git(directory, ...args) {
  const { stdout } = await run('git', ['-C', directory, '-c', 'core.hooksPath=/dev/null', ...args], {
    timeout: args[0] === 'fetch' ? 30000 : 5000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
    maxBuffer: 64 * 1024,
  });
  return stdout.trim();
}

async function isMainCheckout(directory) {
  const info = await fs.lstat(path.join(directory, '.git'));
  if (!info.isDirectory() && !info.isFile()) return false;
  return isMusicRemote.test(await git(directory, 'config', '--local', '--get', 'remote.origin.url')) &&
    isMusicRemote.test(await git(directory, 'remote', 'get-url', 'origin')) &&
    await git(directory, 'branch', '--show-current') === 'main';
}

async function syncCheckout(backend, frontend, revision) {
  if (!await isMainCheckout(frontend)) return;
  const current = await git(frontend, 'rev-parse', 'HEAD');
  if (current === revision) return;
  if (await git(frontend, 'status', '--porcelain', '--untracked-files=no')) {
    console.warn('[余音] 前端有本地修改，已跳过自动更新。');
    return;
  }
  const fetchOptions = ['--quiet', '--no-tags', '--no-recurse-submodules', '--no-write-fetch-head'];
  try {
    await git(frontend, 'fetch', ...fetchOptions, '--update-shallow', backend, revision);
    await git(frontend, 'merge-base', '--is-ancestor', current, revision);
  } catch {
    // SillyTavern's extension installer clones with depth=1. If a shallow
    // boundary hides the parent chain, complete it from the verified origin.
    if (await git(frontend, 'rev-parse', '--is-shallow-repository') !== 'true') return;
    await git(frontend, 'fetch', ...fetchOptions, '--unshallow', 'origin', 'main');
    await git(frontend, 'merge-base', '--is-ancestor', current, revision);
  }
  await git(frontend, 'merge', '--quiet', '--ff-only', '--no-edit', revision);
  if (await git(frontend, 'rev-parse', 'HEAD') === revision) {
    console.info('[余音] 前端已同步到 ' + revision.slice(0, 7));
  }
}

async function enabled(store) {
  try {
    await fs.access(path.join(store, 'disable-frontend-sync'));
    return false;
  } catch (error) { return error.code === 'ENOENT'; }
}

async function syncFrontend(backend, dataRoot, store, expectedRevision) {
  if (!await enabled(store)) return;
  try {
    if (!await isMainCheckout(backend)) return;
    const revision = await git(backend, 'rev-parse', 'HEAD');
    if (expectedRevision && revision !== expectedRevision) return;
    const tavern = path.dirname(path.dirname(backend));
    const root = typeof dataRoot === 'string' && dataRoot ? dataRoot : path.join(tavern, 'data');
    const extensionDirs = [path.join(tavern, 'public', 'scripts', 'extensions', 'third-party')];
    const accountDirs = await fs.readdir(root, { withFileTypes: true }).catch(() => []);
    for (const user of accountDirs) {
      if (!user.name.startsWith('_') && user.isDirectory()) {
        extensionDirs.push(path.join(root, user.name, 'extensions'));
      }
    }

    for (const dir of extensionDirs) {
      const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
      for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
        try {
          await syncCheckout(backend, path.join(dir, entry.name), revision);
        } catch (error) {
          if (error.code !== 'ENOENT') console.warn('[余音] 前端自动同步已跳过，酒馆继续启动。');
        }
      }
    }
  } catch {
    console.warn('[余音] 未能同步前端，酒馆继续启动。');
  }
}

// Only the installed repository decides what can be fetched or loaded.
async function updateOnEntry(backend, dataRoot, store, activate) {
  if (!await enabled(store) || !await isMainCheckout(backend)) return {};
  const previous = await git(backend, 'rev-parse', 'HEAD');
  if (await git(backend, 'status', '--porcelain', '--untracked-files=no')) return {};
  const ref = 'refs/remotes/origin/main';
  await git(backend, 'fetch', '--quiet', '--no-tags', '--no-recurse-submodules',
    'origin', 'refs/heads/main:' + ref);
  const revision = await git(backend, 'rev-parse', ref);
  if (previous !== revision) {
    await git(backend, 'merge-base', '--is-ancestor', previous, revision);
    if (await git(backend, 'status', '--porcelain', '--untracked-files=no')) return {};
    await git(backend, 'merge', '--quiet', '--ff-only', '--no-edit', revision);
  }
  if (await git(backend, 'rev-parse', 'HEAD') !== revision) return {};
  if (!await activate(revision)) return { restart: true };
  await syncFrontend(backend, dataRoot, store, revision);
  const manifest = JSON.parse(await fs.readFile(path.join(backend, 'manifest.json'), 'utf8'));
  return { revision, version: manifest.version };
}

module.exports = syncFrontend;
module.exports.updateOnEntry = updateOnEntry;
module.exports.revision = backend => git(backend, 'rev-parse', 'HEAD');
module.exports.changedFiles = async (backend, from, to) =>
  (await git(backend, 'diff', '--no-renames', '--name-only', from, to, '--')).split('\n');
