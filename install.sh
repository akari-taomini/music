#!/usr/bin/env bash
set -euo pipefail

repository='https://github.com/akari-taomini/music.git'
tavern_dir=${TAOMINI_TAVERN_DIR:-"$HOME/SillyTavern"}
start=false

die() { printf '余音安装失败。%s\n' "$*" >&2; exit 1; }

while (( $# )); do
  case $1 in
    --start) start=true ;;
    --tavern)
      (( $# >= 2 )) || die '--tavern 后面需要酒馆目录。'
      tavern_dir=$2
      shift ;;
    -h|--help)
      printf '用法：bash install.sh [--tavern 酒馆目录] [--start]\n'
      exit 0 ;;
    *) die "无法识别参数 $1。" ;;
  esac
  shift
done

for command in git node npm; do
  command -v "$command" >/dev/null || die "缺少 $command，请先装好并运行一次 SillyTavern。"
done
node -e 'process.exit(Number(process.versions.node.split(".")[0]) < 20 ? 1 : 0)' ||
  die '需要 Node.js 20 或以上。'
cd -- "$tavern_dir" || die "找不到酒馆目录 $tavern_dir。"
[[ -f server.js && -f start.sh && -d public/scripts/extensions ]] ||
  die "$PWD 不是 SillyTavern 的本地安装目录。"

config=${TAOMINI_CONFIG:-config.yaml}
if [[ ! -f $config ]]; then
  [[ $config == config.yaml && -f default/config.yaml ]] ||
    die "找不到 $config。"
  cp -- default/config.yaml "$config"
fi
if ! node -e 'require.resolve("yaml")' >/dev/null 2>&1; then
  printf '首次安装 SillyTavern 运行依赖。\n'
  npm install --no-save --no-audit --no-fund --omit=dev --ignore-scripts
fi

# Read the configured data directory so that a user-installed copy can be
# updated in place instead of being shadowed by a second copy.
data_root=$(node - "$config" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const yaml = require('yaml');
const doc = yaml.parseDocument(fs.readFileSync(process.argv[2], 'utf8'));
if (doc.errors.length || !yaml.isMap(doc.contents)) {
  throw new Error('酒馆 config.yaml 无法解析');
}
const root = process.env.TAOMINI_DATA_ROOT || doc.get('dataRoot') || './data';
if (typeof root !== 'string') throw new Error('dataRoot 必须是目录路径');
console.log(path.resolve(root));
NODE
)

is_yuyin_checkout() {
  [[ -e "$1/.git" ]] || return 1
  case $(git -C "$1" config --get remote.origin.url || true) in
    https://github.com/akari-taomini/music|https://github.com/akari-taomini/music.git|git@github.com:akari-taomini/music.git|ssh://git@github.com/akari-taomini/music.git) return 0 ;;
    *) return 1 ;;
  esac
}

install_copy() {
  local target=$1
  if [[ -e $target ]]; then
    git -C "$target" pull --ff-only origin main
  else
    mkdir -p -- "$(dirname -- "$target")"
    git clone -- "$repository" "$target"
  fi
}

backend='plugins/taomini-music'
global_frontend='public/scripts/extensions/third-party/music'
shopt -s nullglob
frontends=("$data_root"/*/extensions/music)
if (( ${#frontends[@]} == 0 )) || [[ -e $global_frontend || -L $global_frontend ]]; then
  frontends+=("$global_frontend")
fi
for target in "$backend" "${frontends[@]}"; do
  if [[ -e $target || -L $target ]]; then
    is_yuyin_checkout "$target" || die "$target 已存在，余音安装程序无法确认来源。"
  fi
done

printf '安装余音服务端。\n'
install_copy "$backend"
npm --prefix "$backend" install --omit=dev --no-audit --no-fund --no-package-lock

printf '安装余音前端。\n'
for frontend in "${frontends[@]}"; do
  install_copy "$frontend"
done

node - "$config" <<'NODE'
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const yaml = require('yaml');
const file = process.argv[2];
const original = fs.readFileSync(file, 'utf8');
const doc = yaml.parseDocument(original);
if (doc.errors.length || !yaml.isMap(doc.contents)) {
  throw new Error('酒馆 config.yaml 无法解析');
}
let changed = false;
if (doc.get('enableServerPlugins') !== true) {
  doc.set('enableServerPlugins', true);
  changed = true;
}
if (doc.getIn(['extensions', 'enabled']) === false) {
  doc.setIn(['extensions', 'enabled'], true);
  changed = true;
}
if (doc.get('enableExtensions') === false) {
  doc.set('enableExtensions', true);
  changed = true;
}
if (changed) {
  const backup = file + '.yuyin-backup';
  try {
    fs.writeFileSync(backup, original, { mode: 0o600, flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  const tmp = file + '.yuyin-' + randomUUID();
  try {
    fs.writeFileSync(tmp, doc.toString(), { mode: fs.statSync(file).mode & 0o777, flag: 'wx' });
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
NODE

printf '\n余音安装完成。打开酒馆，点 ♫ 悬浮球，使用自己的网易云账号扫码登录。\n'
if [[ $start == true ]]; then
  args=(--configPath "$config")
  if [[ -n ${TAOMINI_DATA_ROOT:-} ]]; then args+=(--dataRoot "$data_root"); fi
  exec bash ./start.sh "${args[@]}"
fi
