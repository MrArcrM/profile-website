# 个人主页

使用 Node.js 26.7.0、Next.js 和 TypeScript。以下命令在 `src/frontend` 下执行。

- 首次安装运行 `npm ci`。开发预览运行 `npm run dev`。
- `npm run build` 将静态站点导出到 `out/`。运行 `python3 -m http.server 4186 --bind 127.0.0.1 --directory out` 可预览构建结果。
- `npm run typecheck` 检查类型。构建后运行 `npm test` 验证静态产物。测试使用 macOS 上已安装的 Google Chrome，其他环境可先运行 `npx playwright install chromium`。测试会自动启动本地 Python HTTP 服务，或复用 4186 端口的预览。空闲表情测试会实际等待约 30 秒。

## 主页数据

开发时先按[后端说明](../backend/README.md)启动 FastAPI。在前端目录的 `.env.development.local` 设置 `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000`，运行 `npm run dev`。Next.js 服务端读取 `/api/homepage`，开发预览在接口不可用时会输出警告并使用[本地快照](../shared/homepage.json)。

静态构建默认使用快照。使用数据库内容时运行 `HOMEPAGE_API_BASE_URL=http://127.0.0.1:8000 npm run build`。该变量优先于开发地址，显式指定后接口请求失败会中止构建。导出的静态页不依赖运行时请求，数据库更新后需重新按此方式构建。

完整数据流和异常恢复可通过[本地联调测试](../backend/README.md#本地前后端联调)复验。该测试会启动独立的本地服务，保留当前的开发数据和 `out/` 产物。

## 内容与素材

布局依据 [Figma 主页 V2](../../docs/UI.md)。项目按钮打开页内摘要。页尾邮箱为简历示例地址。

[Living Portrait Hero](https://motionsites.ai/design/living-portrait-hero) 的交互参考由项目提供。头像的动作和输入处理位于 `app/portrait/engine.ts`，网格、着色器和纹理管理在 `surface.ts`。素材存放在 `public/portrait`，使用提示词 ID 表对应的 58 张整脸图。提示词的 16 个视线方向中，西北和西北偏西共用同一张图片。

`public/design` 保存 Figma 资源。两行灵感图带选用设计稿中的 8 个条目，其中一份源文件实际是静态 PNG，其余 7 份动图转为无声 MP4，放在 `public/gallery`。未进入视窗的视频保持暂停。开启系统减少动态效果时使用静态首帧和静态头像。

[生产主页](https://profile.olugei.xyz/) 已配置 [GitHub Actions 自动部署](../../deploy/README.md)。按用户确认保留示例邮箱，参考素材的正式使用范围待确认。
