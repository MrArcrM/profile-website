# 技术架构

## 前端

+ Next.js
+ TypeScript


## 后端

+ FastAPI
+ Python


## 数据库

+ PostgreSQL


## 部署

+ 前端页面：Nginx（Next.js 生成 out 文件夹静态部署）
+ 后端 API：Nginx 反向代理 + Systemd 常驻服务
+ 域名：profile.olugey.xyz
+ https 证书与自动续期：Let's Encrypt + certbot
