# 生产部署

[主页](https://profile.olugei.xyz/) · [主页接口](https://profile.olugei.xyz/api/homepage) · [版本](https://profile.olugei.xyz/revision.txt) · [Actions](https://github.com/MrArcrM/profile-website/actions/workflows/deploy.yml)

## 发布

向 main 推送代码，或在 Actions 中选择 main 手动执行。工作流只发送 Git 跟踪的 `src/backend`、`src/frontend`、`src/shared`。仓库外的环境文件和管理员凭证不参与发布。GitHub 仓库的 Actions Secrets 已配置以下项。

| 名称 | 用途 |
| --- | --- |
| PROFILE_HOST | 生产服务器地址 |
| PROFILE_KNOWN_HOSTS | 经已信任的管理员 SSH 连接核实的服务器 Ed25519 主机公钥记录 |
| PROFILE_SSH_KEY | profile-deploy 专用 Ed25519 私钥 |

轮换时在管理员控制的临时目录生成新密钥对。公钥安装到服务器 `/var/lib/profile-deploy/.ssh/authorized_keys`，每行前缀为 `restrict,command="/usr/local/bin/profile-release"`。使用 `gh secret set PROFILE_SSH_KEY < 私钥文件` 更新密钥，验证发布后移除旧公钥及临时私钥。主机密钥变化时先核实来源，再更新 PROFILE_KNOWN_HOSTS。

## 服务器配置

- Ubuntu 上使用 Node 26.7、Python 3.15、PostgreSQL 16、Nginx、Certbot。独立数据库 `profile` 通过本机 Unix socket 进行 peer 认证。部署用户 `profile-deploy` 可在 public 创建表，默认向 `profile-website` 授予新表的 SELECT 权限。后者运行只读服务。
- [release](release) 安装于 `/usr/local/bin/profile-release`，归 root 所有。部署用户的 sudo 权限限于 `/usr/bin/systemctl restart profile-website-backend.service`。服务单元位于 `/etc/systemd/system/profile-website-backend.service`，已开机自启。
- [http.conf](http.conf) 和 [https.conf](https.conf) 拼接为 `/etc/nginx/conf.d/profile-website.conf`。ACME 验证根目录为 `/var/www/profile-acme`。由 certbot.timer 定期续期，成功时执行 `/etc/letsencrypt/renewal-hooks/deploy/profile-website`，脚本见 [renew-nginx](renew-nginx)。
- 修改本目录内的特权配置时，由管理员核对并安装到上述路径。Nginx 重载前执行 `nginx -t`，更新单元后执行 `systemctl daemon-reload`。

## 验证与恢复

每次部署在 `/home/profile-website/releases` 创建新版本，临时 API 监听本机 18081，前端从该 API 取数。构建成功后原子切换 `/home/profile-website/src` 链接，重启 8001 上的服务，核对主页响应。失败时恢复之前的代码链接并重启。成功后保留当前及上一版。静态内容在构建时确定，修改生产库后可手动重跑工作流刷新。首次迁移后修改仓库快照不会覆盖生产数据。

Actions 在服务器完成切换后运行 [deploy/verify](verify)，校验公网版本、主页入口、画廊、三个项目的摘要和详情接口，并将独立页面的正文、返回和翻页链接与数据库接口对照。可在本地执行 `deploy/verify "$(git rev-parse HEAD)"` 复验。公网校验失败会标记工作流失败，此时服务器可能已完成切换。

排错时在服务器执行 `journalctl -u profile-website-backend -n 60` 并检查 Actions 日志。需要恢复历史版本时，可在 main 上回退对应代码提交并重新发布。切换代码不会撤销数据库迁移。后续迁移须兼容上一版代码，涉及破坏性修改前先备份。
