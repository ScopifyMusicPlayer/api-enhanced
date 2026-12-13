<p align="center">
  <img src="./public/static/neteaselogo.png" alt="NeteaseCloudMusicApi Logo" />
</p>

<p align="center">
  <a href="https://github.com/MFC-Creations/NeteaseCloudMusicApi/releases">
    <img src="https://img.shields.io/github/v/release/MFC-Creations/NeteaseCloudMusicApi?style=flat-square" alt="GitHub Release" />
  </a>
  <a href="https://github.com/MFC-Creations/NeteaseCloudMusicApi/actions/workflows/ci-check.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/MFC-Creations/NeteaseCloudMusicApi/ci-check.yml?branch=main&style=flat-square" alt="CI" />
  </a>
  <a href="https://github.com/MFC-Creations/NeteaseCloudMusicApi/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/MFC-Creations/NeteaseCloudMusicApi?style=flat-square" alt="License" />
  </a>
  <a href="https://nodejs.org/">
    <img src="https://img.shields.io/badge/node-%3E%3D22-brightgreen?style=flat-square&logo=node.js" alt="Node Version" />
  </a>
  <a href="https://www.typescriptlang.org/">
    <img src="https://img.shields.io/badge/TypeScript-Ready-blue?style=flat-square&logo=typescript" alt="TypeScript" />
  </a>
</p>



## 项目简介

网易云音乐第三方 Node.js API, 支持丰富的音乐相关接口，适合自建服务、二次开发和多平台部署。当前仓库由 [MFC-Creations](https://github.com/MFC-Creations) 维护，默认分支为 `main`。

> [!IMPORTANT]
>
> ## 注意
>
> - 本项目是自由项目, 不带任何担保, 在基于`MIT License`的许可下, 任何人都可以自由使用、修改和分发本项目的代码, 包括用于商业目的. 
> - 该项目是个合作计划, 有很多人参与了此次贡献, 前往 [Contributors](https://github.com/MFC-Creations/NeteaseCloudMusicApi/graphs/contributors) 页面查看所有贡献者
> - 原作者项目 [Binaryify/NeteaseCloudMusicApi](https://github.com/binaryify/NeteaseCloudMusicApi) 并非完全停止维护, 你可以在 [NeteaseCloudMusicApi 的 NPMJS 页面](https://www.npmjs.com/package/NeteaseCloudMusicApi) 查看最新版本信息。   
> - 感谢尊重和理解!

## 快速开始

### 环境要求

- Node.js 22 及以上
- 推荐使用 pnpm 进行依赖管理

### 安装

```bash
git clone https://github.com/MFC-Creations/NeteaseCloudMusicApi.git
cd NeteaseCloudMusicApi
pnpm i
```

### 启动服务

```bash
# 默认端口 3000
node app.js

# 指定端口（如 4000）
PORT=4000 node app.js  # Mac/Linux
set PORT=4000 && node app.js  # Windows
```

### 重要提示

- 调用前请务必阅读文档的 [调用前须知](https://docs-neteasecloudmusicapi.focalors.ltd/#/?id=%e8%b0%83%e7%94%a8%e5%89%8d%e9%a1%bb%e7%9f%a5) 部分。
- 推荐将敏感信息（如 cookie）通过部署平台的环境变量进行配置。

## 在线体验与文档

- [接口文档](https://docs-neteasecloudmusicapi.focalors.ltd/#/)
- [当前仓库 Releases](https://github.com/MFC-Creations/NeteaseCloudMusicApi/releases)
- [NPMJS 页面](https://www.npmjs.com/package/@mf-creations/neteasecloudmusicapi)
- [DockerHub 页面](https://hub.docker.com/r/moefurina/neteasecloudmusicapi)

## 常见部署方式

- 推荐参考[部署文档](https://docs-neteasecloudmusicapi.focalors.ltd/#/?id=%e8%bf%90%e8%a1%8c)

## Docker 部署说明

使用当前仓库的源码构建镜像，无需在宿主机安装 Node.js 或依赖：

```shell
git clone https://github.com/MFC-Creations/NeteaseCloudMusicApi.git
cd NeteaseCloudMusicApi
docker build . -t netease-cloud-music-api
docker run -d -p 3000:3000 --name ncm-api netease-cloud-music-api
```

本仓库发布容器镜像后，也可使用 `ghcr.io/mfc-creations/neteasecloudmusicapi:latest`。发布前请使用上面的源码构建方式。请求代理通过接口的 `proxy` 参数配置。

## 3. 环境变量

| 变量名                        | 默认值                                  | 说明                                                 |
|----------------------------|--------------------------------------|----------------------------------------------------|
| **CORS_ALLOW_ORIGIN**      | `*`                                  | 允许跨域请求的域名。可填写单个源，或使用逗号分隔多个源（例如 `https://a.com,https://b.com`）。 |
| **ENABLE_PROXY**           | `false`                              | 是否启用反向代理功能。                                        |
| **PROXY_URL**              | `https://your-proxy-url.com/?proxy=` | 代理服务地址。仅当 `ENABLE_PROXY=true` 时生效。                 |
| **ENABLE_RANDOM_CN_IP**    | `false`                              | 是否默认启用随机中国IP。启用后，所有请求默认使用随机中国IP，除非请求参数 `randomCNIP` 显式关闭。 |
| **ENABLE_GENERAL_UNBLOCK** | `true`                               | 是否启用全局解灰（推荐开启）。开启后所有歌曲都尝试自动解锁。                     |
| **ENABLE_FLAC**            | `true`                               | 是否启用无损音质（FLAC）。                                    |
| **SELECT_MAX_BR**          | `false`                              | 启用无损音质时，是否选择最高码率音质。                                |
| **FOLLOW_SOURCE_ORDER**    | `true`                               | 是否严格按照音源列表顺序进行匹配。                                  |

---

### 4. 更新镜像

拉取当前仓库的最新代码并重新构建：

```bash
git pull --ff-only
docker build . -t netease-cloud-music-api
docker stop ncm-api && docker rm ncm-api
docker run -d -p 3000:3000 --name ncm-api netease-cloud-music-api
```

## Vercel 一键部署

1. fork 本项目
2. 在 Vercel 官网新建项目，导入 fork 的仓库
3. 直接 Deploy

## Node.js 方式调用

支持直接在 Node.js 项目中引入和调用，返回 Promise：

以下示例使用上游已发布的兼容 npm 包；运行本仓库代码时，可从克隆目录通过 `require('./main')` 引入。仓库归属变更不会转移 npm 包的发布权限。

```js
const {
  login_cellphone,
  user_cloud,
} = require('@mf-creations/neteasecloudmusicapi')
async function main() {
  const result = await login_cellphone({ phone: '手机号', password: '密码' })
  console.log(result)
  const result2 = await user_cloud({ cookie: result.body.cookie })
  console.log(result2.body)
}
main()
```

## TypeScript 支持

```ts
import { banner } from '@mf-creations/neteasecloudmusicapi'
banner({ type: 0 }).then((res) => console.log(res))
```

## 单元测试

```bash
pnpm test
```

## 主要功能特性

- 登录/注册/验证码
- 用户信息、歌单、动态、播放记录
- 歌曲、专辑、歌手、MV、歌词、评论、排行榜
- 搜索、推荐、私人 FM、签到、云盘
- 歌曲解锁（解灰）

## 贡献与社区

- 欢迎提交 PR、Issue 参与维护
- 要贡献新接口, 请参考[这篇文章](https://www.focalors.ltd/post/how-to-contribute-ncm-api)

### 仓库发布配置

- 容器镜像默认发布到当前仓库对应的 GHCR 地址，组织名和仓库名会转换为小写。
- 如需同时发布到 Docker Hub，设置仓库变量 `DOCKERHUB_IMAGE`（例如 `组织名/镜像名`）以及 secrets `DOCKERHUB_USERNAME`、`DOCKERHUB_TOKEN`。

### 致谢

原作者 [Binaryify/NeteaseCloudMusicApi](https://github.com/binaryify/NeteaseCloudMusicApi) 项目为本项目基础 (该项目在`npmjs`网站上仍持续维护, 但 github 仓库已不再更新)

本仓库基于 [NeteaseCloudMusicApiEnhanced/api-enhanced](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced) 继续维护

感谢大佬们为逆向eapi, weapi, xeapi等加密算法所做的贡献

项目参考:

[trazyn/ieaseMusic](https://github.com/trazyn/ieaseMusic)

[listen1/listen1_chrome_extension](https://github.com/listen1/listen1_chrome_extension)

[chaunsin/netease-cloud-music](https://github.com/chaunsin/netease-cloud-music)

[folltoshe/netease-report-listen-song](https://github.com/folltoshe/netease-report-listen-song)

### SDK 生态

| 语言     | 作者                                          | 地址                                                                                       | 类型  |
|--------|---------------------------------------------|------------------------------------------------------------------------------------------|-----|
| Java   | [JackuXL](https://github.com/JackuXL)       | [NeteaseCloudMusicApi-SDK](https://github.com/JackuXL/NeteaseCloudMusicApi-SDK)          | 第三方 |
| Java   | [1015770492](https://github.com/1015770492) | [yumbo-music-utils](https://github.com/1015770492/yumbo-music-utils)      | 第三方 |
| Python | [盧瞳](https://github.com/2061360308)         | [NeteaseCloudMusic_PythonSDK](https://github.com/2061360308/NeteaseCloudMusic_PythonSDK) | 第三方 |
| Swift  | [Lincb522](https://github.com/Lincb522)  | [NeteaseCloudMusicApi-Swift](https://github.com/Lincb522/NeteaseCloudMusicAPI-Swift)     | 第三方 |
| Rust   | [SPlayer-Dev](https://github.com/splayer-dev)  | [ncm-api-rs](https://github.com/SPlayer-Dev/ncm-api-rs)     | 第三方 |


### 依赖此项目的优秀开源项目

- [qier2222/YesPlayMusic](https://github.com/qier222/YesPlayMusic)

- [Yueby/music-together](https://github.com/Yueby/music-together)

- [chthollyphlie/folia-major](https://github.com/chthollyphile/folia-major)

## License

[MIT License](./LICENSE)
