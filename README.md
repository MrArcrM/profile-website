# 许嘉禾的个人主页

[在线访问](https://profile.olugei.xyz/) · [UI 设计](docs/UI.md) · [技术架构](docs/ARCHITECTURE.md) · [部署说明](deploy/README.md)

主页展示许嘉禾的个人简介、技能和 AI 产品作品。点击「查看项目」进入[项目画廊](https://profile.olugei.xyz/projects/)，可以横向切换作品、下滚阅读，或打开独立详情页。

前端使用 Next.js 和 TypeScript，后端使用 FastAPI 和 PostgreSQL 16。

## 本地预览

使用 Node.js 26.7.0，在仓库根目录执行以下命令。未配置 API 时读取[主页快照](src/shared/homepage.json)和[详情快照](src/shared/project-details.json)，无需启动后端。

```sh
cd src/frontend
npm ci
npm run dev
```

打开 [localhost:3000](http://localhost:3000)。如需使用数据库中的内容，先按[后端说明](src/backend/README.md)启动 API，再按[前端说明](src/frontend/README.md)配置接口地址。

## 构建与部署

在 `src/frontend` 下运行 `npm run build`，静态文件会输出到 `out/`。

推送到 `main` 会触发 GitHub Actions 自动部署。服务器在构建时通过 API 读取生产数据。更新数据库后，可手动重跑部署工作流来刷新线上页面。
