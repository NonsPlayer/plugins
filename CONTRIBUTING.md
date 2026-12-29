# 贡献指南

本仓库收录 NonsPlayer 的功能插件与音乐适配器。源码和构建产物留在作者自己的仓库；本仓库保存注册信息，并自动生成索引。

## 提交前确认

- 插件或适配器已经打包成 ZIP；原生源码条目包含实际源码与源码 manifest。
- 插件或适配器适合公开使用，不是纯自用或明显重复的条目。
- 你是条目的作者、维护者或协作者，或有书面授权。
- 注册的许可证标识与作品实际许可证一致。

## 注册步骤

1. 在仓库发布一个 GitHub Release。资产是 ZIP，根目录必须包含 `manifest.json`；Component 与源码条目使用各自的 manifest 契约。
2. 在本仓库新增注册文件：
   - 插件：`plugins/<id>/plugin_info.json`
   - 适配器：`adapters/<id>/adapter_info.json`
3. 提 PR。一个 PR 只加一个插件或适配器。

示例：

```json
{
  "id": "example-plugin",
  "repository": "https://github.com/owner/example-plugin",
  "branch": "main",
  "authors": [
    {
      "name": "Owner",
      "link": "https://github.com/owner"
    }
  ],
  "license": "GPL-3.0-only",
  "labels": ["tool"],
  "preview": "https://raw.githubusercontent.com/owner/example-plugin/main/preview.png",
  "introduction": {
    "zh-CN": "introduction-zh_cn.md"
  }
}
```

## 注册字段

插件使用 `plugin_info.json`，适配器使用 `adapter_info.json`，共用以下字段：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `id` | 是 | 条目 ID，必须与目录名和 manifest 的 ID 一致；`^[a-z][a-z0-9-]{0,63}$` |
| `repository` | 是 | 公开的 GitHub 仓库地址 |
| `branch` | 是 | 用于展示源码链接的分支 |
| `authors` | 是 | 至少一位作者；每项为 `{ "name": "...", "link": "https://..." }` |
| `license` | 是 | 非空的许可证标识，与作品实际许可证一致 |
| `related_path` | 否 | 条目在仓库中的子目录；monorepo 使用，根目录填 `.` 或省略 |
| `labels` | 否 | 最多 8 个标签，小写字母、数字和连字符 |
| `preview` | 否 | 预览图 URL，必须使用 HTTPS |
| `introduction` | 否 | 语言标签到 Markdown 文件路径的映射，文件放在注册目录内 |
| `deprecated` | 否 | 维护者标记弃用 |
| `blocked` | 否 | 维护者标记封禁 |

适配器另支持 `distribution`：默认为 `component`，仅源码条目填写 `source`。

版本、名称、描述、权限、兼容范围和哈希由脚本从 Release 资产里的 `manifest.json` 自动提取，不要写进注册文件。

## Release 要求

- 仓库必须公开。
- Release 不能是 draft 或 prerelease。
- tag 必须是以下形式之一，且版本号与 manifest 的 `version` 完全一致：
  - `v1.2.3`
  - `1.2.3`
  - `<id>-1.2.3`
- 资产必须是 `.zip`，根目录包含 `manifest.json`；不要把内容放在 ZIP 内的子目录。
- 单个资产不超过 64 MiB；安装时最多 1024 个文件。
- 同一个 Release 有多个 ZIP 时，优先选择文件名以 `<id>-` 开头或等于 `<id>.zip` 的资产。

## 插件 Manifest 要求

- `id` 与注册 ID 一致。
- `version` 是合法 SemVer。
- `authors` 必填：1 到 8 位作者，每项为 `{ "name": "...", "link": "https://..." }`，`name` 非空，`link` 可选且必须是公开的 HTTP(S) 链接。
- `repository` 必填：公开的 HTTP(S) 代码仓库地址。
- `permissions` 是字符串数组。
- 声明 `ipc:connect` 时必须在 `ipcChannels` 中显式列出允许连接的本机通道白名单；声明 `process:spawn` 时必须在 `processPrograms` 中显式列出允许启动的程序白名单；`audio:analyze` 为敏感权限（读取当前/队列曲目的受控离线音频分析流，可能对未缓存在线曲目触发额外流量下载）；`contributes.songMenuHides` 须同时声明 `ui` 权限。
- HTTP 与 WebSocket 默认可用，不声明网络权限或目标主机字段。
- `engines` 包含 `app`、`pluginApi`、`uiApi`，值为合法 SemVer 范围。
- 至少声明 `backend` 或 `frontend`：
  - `backend` 必须以 `.wasm` 或 `.js`（原生 QuickJS 单文件脚本）结尾，受整体 64 MiB 解压包上限约束。
  - `frontend` 必须以 `.mjs` 结尾，不超过 8 MiB。
- 权限和资源限制以宿主实际校验为准；目录侧只做结构校验。

## 适配器 Manifest 要求

- `version` 是合法 SemVer，且与 tag 一致。
- `authors` 必填：1 到 8 位作者，每项为 `{ "name": "...", "link": "https://..." }`，`name` 非空，`link` 可选且必须是公开的 HTTP(S) 链接。
- `repository` 必填：公开的 HTTP(S) 代码仓库地址。
- 只声明 `descriptor`（完整平台适配器）或 `resourceProvider`（独立音源）之一。
- `descriptor.source` 或 `resourceProvider.id` 与注册 ID 一致。
- `displayName` 非空；`contractVersion` 为正整数（当前为 3，兼容 2）；`permissions` 为对象，必填 `state`、`credentials` 布尔能力（`system` 为旧包可选兼容字段，基础时钟与 64 KiB 安全随机数默认开放）。
- 可选声明 `settings`（非敏感设置项）与 `connectionMethods`（完整平台适配器连接表单）。
- `descriptor.capabilities` 支持 `search`、`browse`、`account`、`userLibrary`、`mediaLibrary`、`favorites`、`favoritesRead`、`playlistWrite`、`recommendations`、`privateFm`、`lyrics`、`lyricMatch`、`mv`、`download`、`playbackReport`。
- HTTP 与 WebSocket 默认可用，无需声明网络权限或目标主机；旧包的 `httpHosts`、`websocketHosts`、`coverHosts` 仅作为可选展示声明兼容读取。
- 资产内包含预构建适配器入口：WASM Component（`adapter.component.wasm`）或原生 QuickJS 单文件脚本（`adapter.js`），位于包根目录或 `dist/`，商店分发类型统一使用 `distribution: "component"`。
- 适配器当前仍需由宿主随包或后续安装能力加载；目录只发布元数据与产物链接。

### 原生源码条目

注册文件填写 `"distribution": "source"`。Release 使用源码 ZIP，根目录包含以下 `manifest.json`，版本必须与 tag 一致，并包含实际源码：

```json
{
  "version": "1.0.0",
  "authors": [
    { "name": "Owner", "link": "https://github.com/owner" }
  ],
  "repository": "https://github.com/owner/example-native",
  "source": {
    "id": "example-native",
    "name": "原生适配器",
    "description": "随宿主编译链接的 Rust 库"
  }
}
```

源码 manifest 不声明 `descriptor` 或 `resourceProvider`，`authors` 与 `repository` 同样必填。索引标记 `distribution: "source"`、`installable: false`、`artifact: null`，源码链接和哈希位于 `sourceArtifact`。此类条目需要重新构建宿主，安装器必须排除。

## 审核

注册 PR 是唯一的人工审核点。维护者会检查：

- 提交者是否有权提交；
- 源码是否与描述一致，是否存在恶意行为；
- 许可证标识是否真实且与作品一致；
- Release 资产是否能下载，manifest 是否合规；
- 名称、描述和标签是否准确。

CI 会校验 schema、`id` 与目录名、仓库和分支、许可证、`related_path`，以及至少一个有效 Release。单个注册失败不会中断其他条目的校验或阻塞 CI，失败条目会逐项输出错误，仍需修改后重新提交。

## 发版与更新

合并后不需要为每个版本提交 PR。定时任务会：

1. 拉取最新 Release；
2. 下载 ZIP 并读取 `manifest.json`；
3. 校验 id、版本和 tag；
4. 计算 MD5/SHA-256；
5. 把最新 ZIP 平铺上传到 Cloudflare R2 的 `nons-plugin-dists` 桶，并删除桶内上一次的产物；
6. 更新 `meta` 和 `catalogue` 分支，将 `meta` 内容同步到 `nons-plugin` 桶；索引中的安装包地址指向 `https://nons-dist.miaoyww.top/<文件名>`。

产物桶使用独立的 `R2_DIST_ACCESS_KEY_ID` 与 `R2_DIST_SECRET_ACCESS_KEY`；`R2_ENDPOINT` 与索引桶共用。

如果新版本校验失败，脚本保留上一次成功的数据，并在 `update_report.json` 中记录错误。

## 修改元数据、弃用与下架

- 修改作者、许可证、标签、介绍等：提 PR 修改注册文件。
- 弃用：维护者设置 `"deprecated": true`。
- 封禁：维护者设置 `"blocked": true`。
- 彻底下架：删除注册文件，注册目录中的介绍文件可以保留；合并到 `main` 后的更新任务会移除索引记录并删除 R2 产物。
- 保留墓碑信息可避免已安装用户失去来源，仅停止维护时优先使用 `"deprecated": true`。

## 本地检查

```bash
pnpm install
pnpm test
pnpm catalogue:check --offline
```

不带 `--offline` 时会访问 GitHub，需要 `GITHUB_TOKEN`。
