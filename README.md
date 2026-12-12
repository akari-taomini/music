# 桃桃 · 余音

SillyTavern 内的个人网易云音乐播放器。独立于聊天、角色和预设；收起悬浮窗不会暂停播放。

## 功能

- 32px 小型悬浮球，触屏/鼠标拖动、贴边收纳、位置记忆。
- 网易云 App 扫码登录；按账号实际权限播放，不使用公共音源或 VIP 解锁接口。
- 网易云每日推荐、推荐歌单、单曲搜索、个人主页及歌单、完整歌单播放队列、歌词、音质、进度及循环模式。
- App 式底部导航、常驻迷你播放器、可旋转黑胶唱片和唱针。
- 按网易云歌曲 ID 播放，不混合翻唱和其他平台；检测明显短于原曲的音频。
- 登录凭证只保存在自己的服务端（系统用户主目录 `~/.taomini-music/`），按酒馆用户区分，文件权限 0600；不放进角色卡、浏览器 localStorage 或 GitHub。

## 外观

默认按浏览器所在设备的本地时间切换主题：06:00–18:00 纸本画廊，18:00–次日 06:00 暗夜星穹。可用顶栏切换固定主题，也可在设置里恢复自动日夜。主题、播放载体形态、自定义背景、悬浮球位置、音质和播放模式按酒馆用户保存到服务端的 `~/.taomini-music/`。首次更新会尝试导入浏览器可读取的旧设置。音量由手机或系统控制。

为防止酒馆美化造成播放器无法打开，保留 Shadow DOM 隔离。自定义美化可使用 `#taomini-music-root::part(panel)`、`::part(ball)`、`::part(header)`、`::part(nav)`、`::part(body)` 和 `::part(player)` 选择器调整对应区域。此界面是独立实现，并非官方网易云客户端 UI。

## 安装

前端扩展和服务端插件两部分都需要安装。需要能控制自己的 SillyTavern 服务器（Node.js 20 或以上）。本项目使用非官方网易云接口库，实际登录和播放受网易云接口、账号权限、地区及风控限制。

### Termux 一键安装或更新

适用于已经安装 SillyTavern 的 Termux。先停掉正在运行的酒馆，再粘贴这一行：

```bash
installer="$(curl -fsSL https://raw.githubusercontent.com/akari-taomini/music/main/install.sh)" && bash -s -- --start <<< "$installer"
```

命令会安装前后端、配置并启动酒馆。看到 ♫ 后用自己的网易云账号扫码。酒馆在其他目录时，在 `--start` 后加 `--tavern "/实际目录"`。运行已有的自定义配置或数据目录时，可设置 `TAOMINI_CONFIG`、`TAOMINI_DATA_ROOT`。去掉 `--start` 可以只安装或更新。

### 1. 酒馆前端扩展

在酒馆「扩展 → 安装扩展」粘贴：

```text
https://github.com/akari-taomini/music.git
```

### 2. 服务端插件（Termux / Linux）

在酒馆根目录（一般是 `~/SillyTavern`）执行：

```bash
cd ~/SillyTavern
mkdir -p plugins
git clone https://github.com/akari-taomini/music.git plugins/taomini-music
npm --prefix plugins/taomini-music install --omit=dev
```

如果已安装服务端插件，请改用：

```bash
cd ~/SillyTavern
git -C plugins/taomini-music pull --ff-only
npm --prefix plugins/taomini-music install --omit=dev
```

编辑酒馆根目录的 `config.yaml`，将现有配置项修改为：

```yaml
enableServerPlugins: true
```

不要重复添加同名键。重启酒馆，刷新浏览器。终端应输出「[桃桃 · 余音] 本地音乐服务已启动」。

### 更新已安装的插件

从旧版升级时，若管理扩展只更新了前端，可停止酒馆后执行以下命令，再正常启动并刷新网页。该命令允许余音独立更新，不改变其他插件的设置。

```bash
git -C ~/SillyTavern/plugins/taomini-music pull --ff-only origin main && mkdir -p ~/.taomini-music && touch ~/.taomini-music/auto-update
```

### 进入酒馆自动更新

启动酒馆后，以及默认用户或管理员每次打开或刷新酒馆网页时，余音会在后台检查一次 GitHub 主分支。普通前后端更新会直接加载，保留登录、播放会话和聊天页面。若余音已经打开或已选歌，前端留到下次加载网页时切换。切回已打开的标签页不会重复检查。网络故障时保留当前版本。

更新程序自身或依赖变动需要重启，新增依赖按该版说明安装。启动时的前端同步仍然保留。默认跟随酒馆的 `enableServerPluginsAutoUpdate`。创建 `~/.taomini-music/auto-update` 可为余音单独开启，删除该文件后恢复跟随。

同步仅处理来源为本仓库、处在 `main` 分支且没有本地改动的 Git 安装。要关闭余音的网页在线更新和启动时前端同步，可执行 `touch "$HOME/.taomini-music/disable-frontend-sync"`。若需固定旧版，也可以在两份余音安装目录切到指定提交。若要关闭酒馆对所有服务端插件的更新，把 `enableServerPluginsAutoUpdate` 设为 `false`。

### 余音音乐流量直连

#### 本机专用入口（0.2.34，默认关闭）

1. 在余音的 QQ 音乐页或「外观与设置」展开「音乐直连」。用酒馆管理员账号点「复制覆写脚本」。
2. 在同一部手机的 Mihomo 客户端新建 JavaScript 覆写，粘贴、应用到当前配置并重载。保留原有订阅和规则。只支持 YAML 的客户端可复制第二项，将列表项合并到顶层 listeners。使用 sing-box 原始配置时，将第三项的 inbound 加进 inbounds、规则放在 route.rules 最前，并确认 direct 指向现有直连出站。不要用片段覆盖整个配置。
3. 回余音点「检测并启用」，再重新点歌。检测通过本机 127.0.0.1:17863 访问 QQ 音乐首页，不带账号信息，只确认连通性，无法核实最终出口。可在客户端连接记录里查看是否为 DIRECT。

该设置对这台酒馆所有用户生效，保存在 ~/.taomini-music/music-route.json。配置含本机随机密码，请勿公开。入口不可用时不会自动回退，请点「停用入口」恢复。只要配置保留，重启后无需重新复制。停用后可删除对应覆写。

覆盖两个平台的服务端取歌、音频流和曲库 HTTP 请求，不修改聊天、GitHub 或系统代理。浏览器直接加载的封面和独立扫码长连接仍由手机分流。客户端不支持自定义入口时，可使用下方域名规则。

#### 域名规则

从 0.2.33 起，余音的服务端音乐请求使用单独的直连设置。网易云、QQ 音乐的音频、歌词、登录和歌单请求都不继承酒馆的请求代理。保留酒馆聊天和 GitHub 更新的网络设置。新增平台时，服务端复用 `musicFetch`，独立进程用 `musicEnvironment()`，并按实际域名补充分流规则。

安卓 VPN 仍能接管应用的网络连接。要让它直接放行音乐，请在代理客户端使用规则模式，把下面对应的一组加在兜底代理规则前。不要覆盖整个订阅，也不用排除 Termux。匹配同一域名的其他应用也会直连。浏览器载入封面也遵守手机规则。酷狗目前仅预留主域名，未接入播放器。

**Clash Meta / FlClash** 在现有 `rules:` 列表开头加入以下条目。

```yaml
  - DOMAIN-SUFFIX,music.163.com,DIRECT
  - DOMAIN-SUFFIX,music.126.net,DIRECT
  - DOMAIN-SUFFIX,y.qq.com,DIRECT
  - DOMAIN-SUFFIX,qqmusic.qq.com,DIRECT
  - DOMAIN-SUFFIX,music.tc.qq.com,DIRECT
  - DOMAIN-SUFFIX,y.gtimg.cn,DIRECT
  - DOMAIN-SUFFIX,tencentmusic.com,DIRECT
  - DOMAIN-SUFFIX,kugou.com,DIRECT
```

**v2rayNG** 在路由中添加直连规则，出站选择 `direct`，以下内容填入域名栏。

```text
domain:music.163.com,domain:music.126.net,domain:y.qq.com,domain:qqmusic.qq.com,domain:music.tc.qq.com,domain:y.gtimg.cn,domain:tencentmusic.com,domain:kugou.com
```

**NekoBox** 在路由中新增直连规则，匹配方式选择域名后缀。支持 sing-box 原始路由配置的版本可把下列单条规则加入现有 `route.rules`。出站名称按本机直连标签填写。

```json
{"domain_suffix": ["music.163.com", "music.126.net", "y.qq.com", "qqmusic.qq.com", "music.tc.qq.com", "y.gtimg.cn", "tencentmusic.com", "kugou.com"], "outbound": "direct"}
```

### 3. 登录并听歌

点击 ♫ 悬浮球，获取二维码，使用网易云 App 扫码并确认。同一台手机可截图，在网易云扫一扫中尝试从相册识别；如果该版本不支持相册扫码，请用另一块屏幕显示二维码。登录后打开「搜索」或「我的」。点击歌曲后，服务端用本地扫码会话向网易云网页播放接口取得该曲的音频地址，再通过酒馆本地服务串流给播放器。点击空白处或 × 收起，音乐会继续播放。

CDN 拒绝余音本地串流时，提示下方会显示「在余音内打开官网播放器」。官方网页在弹窗内播放，使用浏览器的网易云会话。收起余音会保留该网页，点击网页播放器左上方的余音返回键会结束网页播放。

在「外观与设置」可以开启「同步听歌记录到网易云」。开关默认关闭，开启后从下一首开始按余音内的实际播放时间上报。网易云决定哪些记录计入等级。

## 注意

- 没有账号播放权限的歌曲不会绕过限制；即使有 VIP，也可能因地区或版权限制不能播放。
- 歌单滚动接近底部时会自动加载后续歌曲。「播放全部」会先播放已加载的第一首，随后在后台补齐队列。已经加载的曲目列表会保存在本地服务端，重新打开歌单或重启酒馆后可继续使用。歌单有增删时，点击「刷新曲目」同步。
- 此版本采用扫码登录，未实现短信验证码登录、评论或完整官方客户端的全部功能。
- 暂不支持只能安装前端扩展、无法安装服务端插件的第三方托管酒馆。
- 本地服务端插件拥有 Node.js 权限，只在信任的酒馆实例安装。请勿公开无身份验证的酒馆服务；退出登录会清除本地保存的凭证。

依赖：[@neteasecloudmusicapienhanced/api](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced)。

## QQ 音乐

在余音的「搜索」页点「切换到 QQ 音乐」。还没登录网易云时，也可以直接从余音登录页选择「使用 QQ 音乐」。支持 QQ 音乐 App 扫码、搜歌、查看自建歌单和标准音质播放。QQ 音乐使用自己的账号权限，凭证在本地按酒馆用户单独保存。

在 Termux 停止酒馆后，更新服务端并安装 QQ 音乐依赖：

```bash
git -C "$HOME/SillyTavern/plugins/taomini-music" pull --ff-only &&
bash "$HOME/SillyTavern/plugins/taomini-music/install-qq-termux.sh"
```

脚本在专用的 Debian 环境中安装预编译依赖，避免在 Android 上编译 Rust 扩展。启动酒馆时仍用原来的 Termux 命令。已安装的原生 QQ 音乐虚拟环境也可继续使用。Linux 原生安装可用 `python3 -m venv "$HOME/.taomini-music/qq-venv"` 创建环境，再用该环境的 Python 执行 `-m pip install qqmusic-api-python==0.9.0`。

余音优先通过 QQ 音乐网页接口申请播放地址，备用播放方式和曲库通过 [QQMusicApi](https://github.com/L-1124/QQMusicApi) 对接，实际播放权限由 QQ 音乐决定。更新前后端后重启酒馆并刷新。网易云部分仍可独立使用。
