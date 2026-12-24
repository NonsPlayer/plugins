# 自定义桌面歌词（custom-desktop-lyrics）

为 NonsPlayer 提供的 Windows 独立桌面歌词窗口：五类独立颜色、AnimeLogon 式色标与渐变方向、翻译/注音、逐字进度、启动自动显示、全局快捷键与长歌词滚动。

> **仅支持 Windows 10/11**，需要 NonsPlayer 1.12.10 或更新版本，并开启 Nons 桌面开放 API。不支持 macOS / Linux。

## 功能

- 独立无边框歌词窗口：无标题栏/阴影，锁定后鼠标穿透；解锁后可拖动、缩放并记住位置尺寸。
- 横排 / 竖排；中文竖排逐字直立，拉丁字母旋转。
- 五类独立颜色：未唱歌词、已唱歌词、翻译、注音、第二句歌词；提供「已唱 / 翻译 / 注音 跟随未唱」开关，第二句始终独立。
- AnimeLogon 式色标：渐变色条、hex/透明度、取色、位置 %、添加/删除/重置、预设。
- 渐变方向：水平 / 垂直，对每类调色板生效；每个字仍是纯色填充。
- 翻译、注音、下一句、逐字进度、长歌词单向滚动、全部歌词文字阴影与统一透明度。
- 启动 Nons 时自动显示歌词窗口；可选启动时自动打开设置页。
- 可录制全局显示/隐藏歌词快捷键（例如 `Ctrl+Alt+L`）；Nons 最小化或隐藏到托盘时也有效。
- 系统字体枚举、字号自适应、字重、对齐、双行显示。

## 安装与使用

1. 在 NonsPlayer「设置 → 网络与服务」开启 **桌面开放 API**（默认端口 46321）。
2. 关闭 NonsPlayer 内置桌面歌词，避免窗口重叠。
3. 在「设置 → 插件 → 安装」中选择本插件 ZIP，或从插件商店安装。
4. 启用插件时请阅读权限：
   - `process:spawn`（敏感）：仅用于系统字体读取、Win32 无边框/置顶/穿透、窗口显隐与全局快捷键固定辅助脚本；
   - `window:manage`：创建和管理歌词窗口（仅 `overlay`）；
   - `storage`：保存本插件配置与字体缓存；
   - `ui`：设置页、歌词窗口与启动钩子。
5. 勾选信任并启用。首次默认不自动显示歌词；可在设置中开启「启动 Nons 时自动显示歌词窗口」或录制全局快捷键。
6. 锁定后歌词窗口鼠标穿透；需要调整时回到插件设置页点击「解锁并拖动」。

## 与内置桌面歌词的区别

内置桌面歌词提供基础显示；本插件面向需要更细自定义的用户：五类独立颜色与跟随开关、AnimeLogon 式多色标与渐变方向、横竖排、系统字体与字重、文字阴影/透明度、启动自动显示、全局快捷键、无边框锁定穿透等。使用本插件时请关闭内置桌面歌词。

## 平台与限制

- **仅 Windows 10/11**；Nons 的独立窗口与 `process:spawn` 能力非 Windows 不可用。
- 必须开启 Nons 桌面开放 API；只访问本机 `127.0.0.1` API。
- 必须关闭内置桌面歌词；全局快捷键由插件自己的 Win32 守护进程实现，可能与占用同一组合键的程序冲突。
- 启动类选项默认关闭，修改后需重启 Nons 生效；关闭歌词窗口为隐藏窗口，保留后台 WebView 以便快捷键恢复。
- 已测试 NonsPlayer 1.12.10；Nons 前端插件不是安全沙箱，请只启用可信来源插件。

## 权限与安全

- 本插件只申请 `ui`、`window:manage`、`storage`、`process:spawn`，仅声明 `overlay` 一个窗口。
- 不访问外部网络、无遥测、无本地监听端口；只访问本机 Nons Open API。
- `process:spawn` 仅启动固定系统 PowerShell 与内置脚本，不执行配置/歌词/网络传入的命令；无通用命令接口。
- 详细权限边界、进程说明、威胁模型与撤销方式见 [SECURITY.md](https://github.com/DQ-HollyLee/nons-desktop-lyrics-plugin/blob/main/SECURITY.md)。

## 许可

GPL-3.0-only。完整源码与第三方声明见仓库 [LICENSE](https://github.com/DQ-HollyLee/nons-desktop-lyrics-plugin/blob/main/LICENSE) 与 [THIRD-PARTY-NOTICES.md](https://github.com/DQ-HollyLee/nons-desktop-lyrics-plugin/blob/main/THIRD-PARTY-NOTICES.md)。TTML 解析为本项目原创实现，不包含 AGPL 歌词解析库。

## 链接

- 源码与问题反馈：https://github.com/DQ-HollyLee/nons-desktop-lyrics-plugin
- 发布版本：https://github.com/DQ-HollyLee/nons-desktop-lyrics-plugin/releases
- 预览图：https://raw.githubusercontent.com/DQ-HollyLee/nons-desktop-lyrics-plugin/main/docs/preview.png
