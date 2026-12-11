#!/usr/bin/env bash
set -euo pipefail

if [ -z "${TERMUX_VERSION:-}" ] && [[ "${PREFIX:-}" != */com.termux/files/usr ]]; then
  printf '%s\n' '请在 Termux 里运行这个安装脚本。' >&2
  exit 1
fi

plugin_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
data_dir="$HOME/.taomini-music"
container="taomini-qq"
guest_python="/opt/taomini-qq/venv/bin/python"

pkg install -y proot-distro
if ! proot-distro login "$container" -- /bin/true >/dev/null 2>&1; then
  proot-distro install --name "$container" debian:trixie-slim
fi

proot-distro login "$container" -- /bin/sh -ec '
  apt-get update
  apt-get install -y --no-install-recommends ca-certificates python3-venv
  python3 -m venv /opt/taomini-qq/venv
  /opt/taomini-qq/venv/bin/python -m pip install --only-binary=:all: qqmusic-api-python==0.9.0
'
proot-distro login "$container" -- "$guest_python" -c 'from qqmusic_api import Client, Credential'

mkdir -p -m 700 "$data_dir"
launcher="$(mktemp "$data_dir/qq-python.XXXXXX")"
trap 'rm -f -- "$launcher"' EXIT
{
  printf '#!%s\n' "$(command -v bash)"
  cat <<'LAUNCHER'
set -euo pipefail
exec proot-distro login --bind "$1:/tmp/taomini-qqmusic.py" taomini-qq -- /opt/taomini-qq/venv/bin/python /tmp/taomini-qqmusic.py
LAUNCHER
} > "$launcher"
chmod 700 "$launcher"

check="$(printf '%s\n' '{"operation":"search","query":"install-check"}' | "$launcher" "$plugin_dir/qqmusic.py")"
if [[ "$check" != *'"status": 401'* ]]; then
  printf '%s\n' 'QQ 音乐依赖已下载，但启动检查未通过。' >&2
  exit 1
fi

mv -f -- "$launcher" "$data_dir/qq-python"
printf '%s\n' 'QQ 音乐依赖安装完成。重新启动酒馆后，从余音搜索页切换到 QQ 音乐。'
