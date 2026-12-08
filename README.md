# 桃桃 · 余音

SillyTavern 内的个人网易云音乐播放器。独立于聊天、角色和预设；收起悬浮窗不会暂停播放。

## 功能

- 32px 小型悬浮球，触屏/鼠标拖动、贴边收纳、位置记忆。
- 网易云 App 扫码登录；按账号实际权限播放，不使用公共音源或 VIP 解锁接口。
- 网易云单曲搜索、个人歌单、歌曲分页、播放队列、歌词、音质、进度及循环模式。
- 按网易云歌曲 ID 播放，不混合翻唱和其他平台；检测明显短于原曲的音频。
- 登录凭证只保存在自己的服务端（系统用户主目录 `~/.taomini-music/`），按酒馆用户区分，文件权限 0600；不放进角色卡、浏览器 localStorage 或 GitHub。

## 外观

默认跟随酒馆主题的字体、背景、正文及引用文字颜色，设置中也可切换网易云红白风格。音量由手机或系统控制。

为防止酒馆美化造成播放器无法打开，保留 Shadow DOM 隔离。自定义美化可使用 `#taomini-music-root::part(panel)`、`::part(ball)`、`::part(header)`、`::part(nav)`、`::part(body)` 和 `::part(player)` 选择器调整对应区域。此界面是独立实现，并非官方网易云客户端 UI。

## 安装

前端扩展和服务端插件两部分都需要安装。需要能控制自己的 SillyTavern 服务器（Node.js 20 或以上）。本项目使用非官方网易云接口库，实际登录和播放受网易云接口、账号权限、地区及风控限制。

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

### 3. 登录并听歌

点击 ♫ 悬浮球，获取二维码，使用网易云 App 扫码并确认。同一台手机可截图，在网易云扫一扫中尝试从相册识别；如果该版本不支持相册扫码，请用另一块屏幕显示二维码。登录后打开「搜歌」或「我的歌单」。点击歌曲即播放，点击空白处或 × 收起。

## 注意

- 没有账号播放权限的歌曲不会绕过限制；即使有 VIP，也可能因地区或版权限制不能播放。
- 歌单使用分页，不设置 500 或 1000 首的总数上限；播放全部目前指已加载的歌曲。
- 此版本采用扫码登录，未实现短信验证码登录、每日推荐、评论或完整官方客户端的全部功能。
- 暂不支持只能安装前端扩展、无法安装服务端插件的第三方托管酒馆。
- 本地服务端插件拥有 Node.js 权限，只在信任的酒馆实例安装。请勿公开无身份验证的酒馆服务；退出登录会清除本地保存的凭证。
- JavaScript 和 JSON 已进行语法检查，未在真实网易云账号及 Termux 酒馆环境完成端到端实测。

依赖：[@neteasecloudmusicapienhanced/api](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced)。
