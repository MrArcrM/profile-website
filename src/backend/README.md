# 主页与项目 API

使用 Python 3.15、FastAPI 和 PostgreSQL 16。以下命令在 `src/backend` 下执行。

## 本地启动

准备本地数据库 `profile`。首次创建可用 `createdb -h localhost profile`。迁移账号需要在目标 schema 中建表的权限。

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
cp -n .env.example .env.development.local
```

核对 `.env.development.local` 中的 `DATABASE_URL`，按需填写本机账号。进程环境变量优先。默认读取 `.env.development.local`，文件不存在或设置了 `APP_ENV=production` 时读取 `.env`。跨域访问的前端来源由 `ALLOWED_ORIGINS` 指定，多个来源用逗号分隔。

```sh
python migrate.py
fastapi dev server.py --host 127.0.0.1 --port 8000
```

迁移命令默认只接受明确指定本机地址的连接。API 启动时不会自动迁移。运行时可使用仅有查询权限的数据库账号。

## 数据结构

[首次迁移](migrations/001_homepage.sql)读取[主页快照](../shared/homepage.json)，在同一事务中建表并导入初始内容。`homepage_migrations` 记录已完成版本。重复执行会跳过已完成的迁移，保留数据库中的内容修改。后续结构变更应按编号新增 SQL 文件。

| 表 | 内容和顺序 |
| --- | --- |
| `homepage_profile` | 单条个人资料，含桌面和移动引言、简介段落、联系邮箱 |
| `homepage_gallery` | 图带按行号和位置排序，存放封面与可选视频的站内路径 |
| `skills` | 技能标题和说明，按位置排序 |
| `projects` | 项目标识、排序、类型、名称、指标、插画编号和摘要 |
| `project_steps` | 主页卡片的短步骤，按项目内位置排序 |
| `project_details` | 按项目标识一对一关联，保存时间、问题、介绍、工具、第二项指标和设计取舍 |
| `project_process` | 每个设计步骤的标题、正文和位置，与主页短步骤独立排序 |

### 项目详情迁移（PRD-9）

在已有主页数据库上执行 `python migrate.py`，仅需应用 [002_project_details](migrations/002_project_details.sql)。空库会依次执行 001 和 002。迁移校验[详情快照](../shared/project-details.json)是否覆盖主页快照中的项目，按 `slug` 为数据库中仍存在且有对应文案的项目导入详情。校验或写入失败时整个事务回滚。已有摘要、排序和图稿编号保持原值。

项目改名时如变更 `slug`，或删除项目时，关联记录会级联更新或删除。新增项目时，在同一事务内写入项目、短步骤、详情和设计过程。API 直接读取数据库，修改 JSON 后重复迁移不会更新已导入的文案。

## 读取接口

- [GET /api/homepage](http://127.0.0.1:8000/api/homepage) 在同一只读事务内返回 `profile`、`gallery`、`skills`、`projects`，项目只含摘要及短步骤。
- [GET /api/projects/job-assistant](http://127.0.0.1:8000/api/projects/job-assistant) 按 `slug` 查询单个项目摘要，格式与主页的项目一致。
- [GET /api/projects](http://127.0.0.1:8000/api/projects) 按 `projects.position` 返回已有详情的项目数组。一次读取即可渲染回廊、列表和下滚正文，页尾的下一项由数组顺序决定。
- [GET /api/projects/job-assistant/detail](http://127.0.0.1:8000/api/projects/job-assistant/detail) 按 `slug` 返回单个完整项目，与画廊数组中的对应项一致。摘要字段之外包括 `date`、`question`、`intro`、`tools`、`second`、`secondLabel`、`process`、`decision` 和 `reason`。时间、工具及指标沿用展示文本。`process` 是按位置排序的 `{title, body}` 数组。
- [Swagger UI](http://127.0.0.1:8000/api/docs) 提供交互调试及响应字段说明。[前端说明](../frontend/README.md) 包含开发预览和静态构建方式。

单项查询找不到相应的项目或详情时返回 404。数据库不可用时返回 503。已建详情但缺少短步骤或设计过程时，两个新接口对包含该项目的请求返回 503。

## 验证

运行 `python -m pytest -q` 和 `ruff check .`。集成测试需要本地数据库的建 schema 权限。每项数据库测试在独立 schema 内执行并回滚。

### 本地前后端联调

先完成[前端依赖及浏览器安装](../frontend/README.md)，再在已激活虚拟环境的 `src/backend` 中执行以下命令。

```sh
python -m pytest tests/integration.py -v
```

测试使用独立的 PostgreSQL schema、随机本机端口和临时前端目录，自动启动 FastAPI 及 Next.js，结束时清理。无需停止正在运行的开发服务。此命令会实际运行浏览器和多次静态构建，因此与默认的后端测试分开。

- 开发预览测试会先打开主页，再修改测试数据。Playwright 在 1440px 和 390px 下核对主页、画廊、列表、独立详情及页尾循环，逐项比较接口与页面的指标、过程顺序、取舍说明和摘要元数据。
- 分别模拟主页接口和详情接口返回 503，验证开发预览回退到共享快照。恢复接口后重新请求，核对页面再次使用数据库内容。
- 连续两次静态构建间修改邮箱、详情文案和项目标识，验证新内容、新路径与翻页链接，检查旧路径已清理。指定 API 时，接口返回 503 或缺少一份详情均须使构建失败。未指定 API 的离线构建应完整输出快照。
