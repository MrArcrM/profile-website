# 技术架构

## 前端

+ node.js 26.7.0
+ Next.js
+ TypeScript


## 后端

+ Python 3.15.3
+ FastAPI


## 数据库

+ PostgreSQL 16


## 部署

**前端页面**
+ Nginx（Next.js 生成 out 文件夹静态部署）

**后端 API**
+ Nginx 反向代理
    + 后端 API 都以 /api 开头
    + 在服务器上配置 Nginx 反向代理，对于[域名](#域名)，把所有  /api 开头的请求都转交给本机后端 API 服务（http://127.0.0.1:8001）

+ Systemd 常驻服务
在服务器上写一份 profile-website-backend.service 文件，存放到 /etc/systemd/system/ 文件夹下。

服务名称：profile-website-backend
工作目录：/home/profile-website/src/backend
运行环境：/home/profile-website/src/backend/.venv
启动命令：fastapi run server.py --host 127.0.0.1 --port 8001

其他要求：常驻系统运行、开机自启动


**自动化部署**

[GitHub Actions](../.github/workflows/deploy.yml) 在推送到 main 时部署，也可选择 main 手动执行。使用专用受限 SSH 密钥传输当前提交的三个源码目录。服务器在新目录中安装依赖、执行增量迁移、从临时 API 构建静态页，然后切换版本，重启后端并核对返回值。工作流再从公网核对提交版本、主页、画廊、三个详情页和项目接口。[部署与恢复说明](../deploy/README.md)。

生产 PostgreSQL 使用本机 Unix socket 和 peer 认证。部署账号 profile-deploy 拥有本站表，API 账号 profile-website 只读。端口 8000 已有其他服务使用，本站生产环境使用 8001，本地开发仍使用 8000。

## 域名
+ 域名：profile.olugei.xyz
+ https 证书与自动续期：Let's Encrypt + certbot

## 服务器项目目录
+ /home/profile-website

## 服务器前端部署目录
+ /home/profile-website/src/frontend/out

## 服务器后端部署目录
+ /home/profile-website/src/backend
