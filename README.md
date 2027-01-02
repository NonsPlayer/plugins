# NonsPlayer 插件目录

生成时间：2027-01-02T10:49:16.502Z

本目录由定时任务从各仓库的最新 GitHub Release 自动生成。

## 插件

| 插件 | 版本 | 描述 | 作者 | 许可证 | 状态 |
| --- | --- | --- | --- | --- | --- |
| [自定义桌面歌词](./plugins/custom-desktop-lyrics.md) | 2.0.0 | Windows 桌面歌词插件（NonsPlayer 1.12.10+）：支持五类独立颜色、AnimeLogon 式色标与渐变方向、翻译/注音、逐字进度、启动自动显示、全局快捷键与长歌词滚动。需要开启 Nons 桌面开放 API，并授权 process:spawn。 | [冬青-HollyLee](https://github.com/DQ-HollyLee) | GPL-3.0-only | 可用 |
| [Discord RPC](./plugins/discord-rpc.md) | 1.0.1 | 在 Discord 个人资料上显示 NonsPlayer 当前正在播放的歌曲、歌手、封面和进度。 | [NonsPlayer](https://github.com/Miaoyww) | GPL-3.0-only | 可用 |
| [千万不要放那首歌](./plugins/dont-play-that-song.md) | 2.0.3 | 人, 你可以播放Shed A Light(bushi) | [Miaoyww](https://github.com/Miaoyww) | GPL-3.0-only | 可用 |
| [Last.fm](./plugins/lastfm.md) | 1.0.1 | 将当前播放和符合条件的收听进度同步到 Last.fm。 | [NonsPlayer](https://github.com/Miaoyww) | GPL-3.0-only | 可用 |
| [歌词灵动岛 & 任务栏歌词](./plugins/lyric-island.md) | 1.0.0 | 毛玻璃质感的歌词灵动岛：可吸附屏幕边缘并带水滴回弹，也可嵌入 Windows 任务栏显示同步歌词；支持逐字高亮、翻译、长歌词滚动、上一首/播放暂停/下一首控制与鼠标穿透。 | [Ethanguoy](https://github.com/Ethanguoy) | AGPL-3.0-only | 可用 |
| [NCM 格式转换](./plugins/ncm-converter.md) | 2.0.3 | 批量将本地 NCM 恢复为 MP3 或 FLAC，保留歌曲信息，默认保存到原文件目录。 | [NonsPlayer](https://github.com/Miaoyww) | GPL-3.0-only | 可用 |
| [灵动岛](./plugins/netease-island.md) | 2.0.3 | 识别剪贴板中的网易云音乐链接，在灵动岛中查看歌曲并快速播放。 | [NonsPlayer](https://github.com/Miaoyww) | GPL-3.0-only | 可用 |

## 适配器

| 适配器 | 版本 | 描述 | 作者 | 许可证 | 状态 |
| --- | --- | --- | --- | --- | --- |
| [Apple Music](./adapters/applemusic.md) | 1.0.0 | Apple Music 公开目录适配器：浏览与搜索歌曲、专辑、艺人和歌单，并播放 30–90 秒公开试听预览。完整 ALAC/Hi-Res 播放需要原生解密，不在本适配器能力内。 | [Miaoyww](https://github.com/Miaoyww) | GPL-3.0-only | 可用 |
| [哔哩哔哩](./adapters/bilibili.md) | 1.1.0 | 扫码登录哔哩哔哩，搜索并播放视频音轨，可为歌曲查找和播放 MV。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [Emby](./adapters/emby.md) | 0.2.0 | 连接 Emby 媒体服务器，浏览媒体库、搜索并播放原始音频文件。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [Jellyfin](./adapters/jellyfin.md) | 0.2.0 | 连接 Jellyfin 媒体服务器，浏览媒体库、搜索并播放原始音频文件。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [酷狗音乐](./adapters/kugou.md) | 1.0.0 | 酷狗音乐在线适配器：支持歌曲、专辑、艺人、歌单的搜索与详情浏览，提供歌词、按宿主音质档位解析并校验的明文播放直链，以及 Cookie 导入登录、个人歌单与收藏管理。 | [Miaoyww](https://github.com/Miaoyww) | GPL-3.0-only | 可用 |
| [酷我音乐](./adapters/kuwo.md) | 1.0.0 | 酷我音乐匿名公开接口适配器：支持歌曲、专辑、艺人、歌单搜索与浏览，歌单分类、热门歌单与飙升榜推荐，歌词，以及按标准/较高/极高/无损/Hi-Res 请求并校验的完整明文播放资源。不包含账号登录、个人曲库与收藏写入。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [洛雪音源](./adapters/lxmusic.md) | 1.0.0 | 内置 20 个洛雪（LX Music）自定义源脚本的备用音源，支持网易云、QQ 音乐、酷狗、酷我、咪咕五平台的取址与搜索。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [网易云音乐](./adapters/netease.md) | 2.1.1 | 随宿主编译链接的原生 Rust 适配器库，需要重新构建应用，不支持运行时安装。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 仅源码，不可安装 |
| [Plex](./adapters/plex.md) | 0.1.0 | 连接 Plex Media Server，浏览音乐资料库、搜索并播放原始音频。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [汽水音乐](./adapters/qishui.md) | 1.0.0 | 汽水音乐公开检索、歌单/专辑/艺人浏览、逐字歌词与官方分享页音频解析（付费曲目仅公开试听，免费曲目可完整播放）；Cookie 导入登录后可读取个人曲库。完整加密流受宿主能力限制不可播放。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [QQ 音乐](./adapters/qqmusic.md) | 1.2.0 |  | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [Subsonic](./adapters/subsonic.md) | 0.3.0 | 连接 Subsonic、Navidrome、OpenSubsonic、Airsonic、Gonic 等兼容音乐服务器。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [WebDAV](./adapters/webdav.md) | 0.1.0 | 连接 NAS、Nextcloud、rclone、OpenList / AList 等 WebDAV 服务器，将音乐文件夹作为媒体库。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
| [YouTube Music](./adapters/youtubemusic.md) | 1.0.0 | 匿名读取 YouTube Music 的歌曲、视频、专辑、艺人、歌单与歌词，并通过官方 InnerTube 客户端解析明文音频直链（不含无损音质）。 | [Miaoyww](https://github.com/Miaoyww) | MIT | 可用 |
