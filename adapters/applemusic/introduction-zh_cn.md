Apple Music 公开目录与试听预览适配器，基于官方公开 API 实现并以纯 QuickJS 运行。

- 支持歌曲、专辑、艺人、歌单搜索，专辑/歌单/艺人详情与曲目、艺人作品、搜索建议、公开榜单与曲风分类。
- 返回五档封面、`song-id` 歌词定位标识及 Apple Music 分享链接；公开 `developer token` 自动缓存与刷新，主接口失败时回退 iTunes Search/Lookup。
- 播放解析仅返回 Apple 官方 30–90 秒公开试听预览，并如实标记 `preview`；完整 ALAC/Hi-Res 播放需要原生 DRM 解密，受宿主 QuickJS 能力限制不可用。
- 仅匿名使用，不保存账号 Cookie，不声明账号、个人曲库、歌词或写入能力；歌词可由宿主 AMLL 服务按 `song-id` 独立匹配。
