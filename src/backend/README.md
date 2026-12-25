# 主页 API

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
| `project_steps` | 关联项目标识，按项目内位置排序，删除项目时级联删除 |

## 读取接口

- [GET /api/homepage](http://127.0.0.1:8000/api/homepage) 在同一只读事务内返回 `profile`、`gallery`、`skills`、`projects`。项目已含步骤和摘要，页面打开弹窗时无需再请求。
- [GET /api/projects/job-assistant](http://127.0.0.1:8000/api/projects/job-assistant) 按 `slug` 查询单个项目。项目不存在返回 404，数据库不可用返回 503。
- [Swagger UI](http://127.0.0.1:8000/api/docs) 提供交互调试及响应字段说明。[前端说明](../frontend/README.md) 包含开发预览和静态构建方式。

## 验证

运行 `python -m pytest -q` 和 `ruff check .`。集成测试需要本地数据库的建 schema 权限。每项数据库测试在独立 schema 内执行并回滚。

### 本地前后端联调

先完成[前端依赖及浏览器安装](../frontend/README.md)，再在已激活虚拟环境的 `src/backend` 中执行以下命令。

```sh
python -m pytest tests/integration.py -v
```

测试使用独立的 PostgreSQL schema、随机本机端口和临时前端目录，自动启动 FastAPI 及 Next.js，结束时清理。无需停止正在运行的开发服务。此命令会实际运行浏览器和多次静态构建，因此与默认的后端测试分开。

- 开发预览测试会先打开主页，再修改测试数据。Playwright 在 1440px 和 390px 下核对引言、简介、图带、技能、项目顺序、摘要弹窗和邮箱。模拟接口返回 503 后检查快照回退，再恢复接口并刷新验证。
- 静态构建测试会连续修改邮箱并构建两次，确认第二次使用最新数据。模拟接口返回 503 时验证指定 API 的构建失败，以及未指定 API 的离线构建能正常输出快照。
