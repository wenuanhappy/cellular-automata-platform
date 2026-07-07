# 部署文档：AWS EC2 + Docker Compose

## 1. 部署目标

在 AWS Academy Learner Lab 提供的单台 Ubuntu EC2 上部署系统，使用 Docker Compose 启动：

- Angular 前端 Nginx 容器。
- Spring Boot 后端容器。
- MySQL 容器。

不使用 RDS、NAT Gateway、负载均衡等可能持续扣费的资源。

## 2. EC2 建议配置

- AMI：Ubuntu Server 22.04 LTS 或 24.04 LTS。
- 实例规格：优先 `t3.small`；如果资源有限，可使用 `t2.micro`，但首次构建会较慢。
- 存储：至少 20GB。
- 安全组：
  - TCP 22：只允许本人 IP SSH。
  - TCP 80：允许面试访问。

## 3. 上传项目

方式一：本地打包后上传。

```bash
scp -i key.pem project.zip ubuntu@EC2_PUBLIC_IP:~
ssh -i key.pem ubuntu@EC2_PUBLIC_IP
sudo apt-get update && sudo apt-get install -y unzip
unzip project.zip -d webpj
cd webpj
```

方式二：如果已经放入 Git 仓库，可在 EC2 上 clone。

```bash
git clone <repo-url> webpj
cd webpj
```

## 4. 安装 Docker

```bash
chmod +x deploy/aws/*.sh
./deploy/aws/bootstrap-ec2.sh
```

脚本会安装 Docker Engine、Buildx 和 Compose plugin，并把当前用户加入 docker 组。若执行后仍提示权限不足，退出 SSH 后重新登录。

## 5. 一键构建和启动

```bash
./deploy/aws/deploy.sh
```

首次执行会：

1. 从 `deploy/.env.example` 生成 `deploy/.env`。
2. 自动生成 MySQL 密码。
3. 尝试读取 EC2 公网 IP。
4. 构建前端和后端镜像。
5. 启动 MySQL、后端和前端容器。

启动完成后访问：

```text
http://EC2_PUBLIC_IP
```

## 6. 面试前快速恢复服务

Learner Lab 会话恢复后，在项目目录执行：

```bash
./deploy/aws/restart.sh
```

如果镜像或源码有变化，执行：

```bash
./deploy/aws/deploy.sh
```

## 7. 查看日志

查看全部服务：

```bash
./deploy/aws/logs.sh
```

只看后端：

```bash
./deploy/aws/logs.sh backend
```

只看前端：

```bash
./deploy/aws/logs.sh frontend
```

## 8. 停止服务

```bash
./deploy/aws/stop.sh
```

该命令不会删除 MySQL volume，数据仍保留。

## 9. 数据库备份和恢复

备份：

```bash
./deploy/aws/backup-mysql.sh
```

恢复：

```bash
./deploy/aws/restore-mysql.sh deploy/backups/cellular_YYYYMMDD_HHMMSS.sql
```

## 10. 常见问题

### 10.1 无法访问网页

检查安全组是否开放 TCP 80；检查容器状态：

```bash
docker ps
./deploy/aws/logs.sh frontend
```

### 10.2 后端连接数据库失败

检查 MySQL 是否健康：

```bash
docker compose --env-file deploy/.env -f deploy/docker-compose.yml ps
./deploy/aws/logs.sh mysql
```

### 10.3 EC2 内存不足

可减少并发操作，并确保后端 `JAVA_OPTS` 包含 `-XX:MaxRAMPercentage=65 -XX:+UseSerialGC`。低配实例首次 Docker build 较慢，面试前应提前启动。
