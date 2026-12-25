# 个人主页

使用 Node.js 26.7.0、Next.js 和 TypeScript。以下命令在 `src/frontend` 下执行。

- 首次安装运行 `npm ci`。开发预览运行 `npm run dev`。
- `npm run build` 将静态站点导出到 `out/`。运行 `python3 -m http.server 4186 --bind 127.0.0.1 --directory out` 可预览构建结果。
- `npm run typecheck` 检查类型。构建后运行 `npm test` 验证静态产物。测试使用 macOS 上已安装的 Google Chrome，其他环境可先运行 `npx playwright install chromium`。测试会自动启动本地 Python HTTP 服务，或复用 4186 端口的预览。空闲表情测试会实际等待约 30 秒。

## 主页和项目数据

开发时先按[后端说明](../backend/README.md)完成迁移并启动 FastAPI。在前端目录的 `.env.development.local` 设置 `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000`，运行 `npm run dev`。Next.js 服务端在开发预览中按请求读取接口。更改数据库后刷新[画廊](http://127.0.0.1:3000/projects/)即可查看。接口不可用时开发服务会输出警告，并用[主页快照](../shared/homepage.json)和[详情快照](../shared/project-details.json)生成对应页面，避免混用实时数据和快照。

静态构建默认使用快照。使用数据库内容时运行 `HOMEPAGE_API_BASE_URL=http://127.0.0.1:8000 npm run build`。该变量优先于开发地址，显式指定后接口请求失败会中止构建。导出的静态页不依赖运行时请求，数据库更新后需重新按此方式构建。

完整数据流和异常恢复可通过[本地联调测试](../backend/README.md#本地前后端联调)复验。该测试会启动独立的本地服务，保留当前的开发数据和 `out/` 产物。

## 项目画廊与详情（PRD-8）

从主页「查看项目」进入[本地画廊](http://127.0.0.1:4186/projects/)。地址中的 `project` 指定项目，`view=focus` 打开正面视图，`view=list` 打开列表。左右拖动、箭头按钮或左右方向键切换项目。点击画作拉近，再次点击进入独立详情。Esc 退出聚焦或列表。在画廊和聚焦视图中均可直接下滚阅读。

三个详情页分别为 [AI 求职助手](http://127.0.0.1:4186/projects/job-assistant/)、[AI 智能客服](http://127.0.0.1:4186/projects/pet-store-support/)和 [AI 娱乐助手](http://127.0.0.1:4186/projects/entertainment-assistant/)。页面按目录导出，支持直接打开、刷新及从页尾继续阅读下一项。

画廊、列表、下滚正文和静态详情路由使用 [GET /api/projects](http://127.0.0.1:8000/api/projects)。独立详情按 `slug` 读取 [单项接口](http://127.0.0.1:8000/api/projects/job-assistant/detail)，同时按主页接口中的顺序确定编号和下一项。摘要元数据与正文共用本次请求的数据。画廊设计对应三个项目和三个不同的图稿编号，指定 API 构建时数据不满足这一条件会报错。调整项目标识时也要同步更新离线快照。

[room.ts](app/projects/room.ts) 使用 Three.js 绘制弧形回廊，画作复用主页的 `public/design/projects.png`。画廊按需加载渲染模块。开启减少动态效果或 WebGL 不可用时，改用 `public/design/projects/` 里的 Figma 透视图和独立点击区域。执行 `npm test -- tests/projects.spec.ts` 可单独回归项目页。

## Dify Agent（PRD-12）

只有[AI 智能客服独立详情页](http://127.0.0.1:4186/projects/pet-store-support/)加载 Dify 的 `ai-pet-shop`。嵌入标识在 `app/projects/[slug]/dify-chatbot.tsx`，页面按 `pet-store-support` 判断，修改项目地址时需同步更新。浏览器直接连接 Dify，本站 API 和数据库不处理对话。

构建后运行 `npm test -- tests/dify.spec.ts` 检查加载范围和脚本失败时的阅读、翻页。运行 `DIFY_TEST_URL=http://127.0.0.1:4186 npm test -- tests/dify.spec.ts` 还会连接 Dify 验证真实聊天窗口，测试不会发送消息。将地址换成生产站点即可复测线上版本。

## 内容与素材

布局依据 [Figma 主页 V2 和项目画廊](../../docs/UI.md)。页尾邮箱为简历示例地址。

[Living Portrait Hero](https://motionsites.ai/design/living-portrait-hero) 的交互参考由项目提供。头像的动作和输入处理位于 `app/portrait/engine.ts`，网格、着色器和纹理管理在 `surface.ts`。素材存放在 `public/portrait`，使用提示词 ID 表对应的 58 张整脸图。提示词的 16 个视线方向中，西北和西北偏西共用同一张图片。

`public/design` 保存 Figma 资源。两行灵感图带选用设计稿中的 8 个条目，其中一份源文件实际是静态 PNG，其余 7 份动图转为无声 MP4，放在 `public/gallery`。未进入视窗的视频保持暂停。开启系统减少动态效果时使用静态首帧和静态头像。

[生产主页](https://profile.olugei.xyz/) 已配置 [GitHub Actions 自动部署](../../deploy/README.md)。按用户确认保留示例邮箱，参考素材的正式使用范围待确认。
