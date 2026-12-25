## 项目需求清单

| 需求状态 | 需求编号 | 需求名称 | 需求简述 | 备注 |
| --- | --- | --- | --- | --- |
| ✅ Done | 1 | 初始化项目 | 初始化项目骨架文件 | 完成 |
| ✅ Done | 2 | UI 设计-主页 | 生成 Figma UI 设计稿 | [V2 双端稿与堆叠演示](UI.md)已验证。五态头像模拟交互，邮箱及上线素材待确认。 |
| ✅ Done | 3 | 主页前端 | 按 Figma V2 实现响应式主页与交互头像 | [静态前端](../src/frontend/README.md)通过 13 项测试。项目摘要在页内打开，暂不上线，邮箱为示例。 |
| ✅ Done | 4 | 主页数据库与 API | 按主页建立 PostgreSQL 表结构并提供 FastAPI 接口 | [本地迁移与只读 API](../src/backend/README.md) 已联调，8 项后端测试和 13 项浏览器测试通过。静态页更新需重建，暂未上线。 |
| ✅ Done | 5 | 本地前后端联调与测试 | 验证 PostgreSQL、FastAPI 和主页的完整数据流及异常恢复 | [2 项联调](../src/backend/README.md#本地前后端联调)、8 项后端测试和 13 项浏览器回归通过。修复重复构建复用旧数据，未上线。 |
| ✅ Done | 6 | 服务器与自动部署 | 上线主页及 API，配置 GitHub Actions | [主页](https://profile.olugei.xyz/) 与 API 已上线，[自动部署](https://github.com/MrArcrM/profile-website/actions/runs/51729139501)和证书续期演练通过。生产后端使用 8001，保留示例邮箱。 |


## 项目需求说明

- Backlog：计划中
- 📌 ToDo：已确定，待开发
- 🔥 InProgress：开发中
- ✅ Done：已完成
- ❌ Cancel：已取消


## 项目需求规则

- 新增需求默认为 Backlog。没有用户指定的任务时，优先处理编号最小的 📌 ToDo 需求。
- 开始开发时将该需求标记为 🔥 InProgress，一次只处理一条需求。
- 实际运行验证通过后勾选对应验收项。验收项全部通过后标记为 ✅ Done，在清单备注中写明结果、关键取舍和遗留问题。
- 中途暂停时保留 🔥 InProgress，在备注中写明阻塞和下一步。
- 每轮开发结束后更新 [交接记录](docs/feedback.md)，记录改动、验证结果和遗留事项。