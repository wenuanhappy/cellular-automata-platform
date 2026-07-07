# 元胞自动机仿真与学习平台

Web 课程大作业“选题 1：元胞自动机仿真与学习平台”。项目采用 Angular + Spring Boot + MyBatis 的前后端分离架构，提供元胞自动机建模、仿真控制、学习引导、自动测试、数据持久化和 Three.js 三维历史展示。

## 功能清单

- 可视化建模：二维生命游戏、Brian's Brain、兰顿蚂蚁，以及一维 Rule 30、Rule 110。
- 交互式仿真：单步、连续运行、暂停、重置、速度调节、历史回退、代数统计。
- 规则与模板：生命游戏 B/S 规则编辑、一维规则展示、经典模板载入、随机初始化。
- 学习引导：选中元胞后展示邻域状态、规则匹配说明和下一状态推导。
- 自动测试：内置课程测试场景，支持后端判分并记录测试尝试。
- 持久化：IndexedDB 本地保存兜底，后端使用 MyBatis 写入 H2/MySQL。
- 进阶展示：Three.js 将历史状态渲染为三维堆叠视图。
- 部署能力：提供 Dockerfile、Docker Compose 和 AWS EC2 运维脚本。

## 技术栈

- 前端：Angular 21、TypeScript、Canvas 2D、Three.js、IndexedDB、lucide icons。
- 后端：Spring Boot 3.5、Spring MVC REST、MyBatis Spring Boot Starter、H2、MySQL。
- 部署：Nginx、Docker Compose、Ubuntu EC2。
- 工具：项目脚本默认使用 `D:\webpj\.tools` 下的便携 Node/JDK/Maven，不修改系统 PATH。

## 目录结构

```text
client/   Angular 前端源码
server/   Spring Boot 后端源码
infra/    Docker Compose 与 AWS EC2 运维脚本
docs/     课程提交文档
demo/     演示视频脚本
```

## 本地启动

```bash
# 后端 (需要 JDK 17+ 和 Maven)
cd server && mvn spring-boot:run

# 前端 (需要 Node.js)
cd client && npm start
```

访问入口：

- 前端：`http://localhost:4200`
- 后端健康检查：`http://localhost:8080/api/health`

本地后端默认使用 H2 文件数据库，云端部署使用 MySQL 容器。

## 构建验证

```bash
# 前端构建
cd client && npm run build

# 后端打包
cd server && mvn package -DskipTests
```

## AWS EC2 部署入口

在 AWS Academy Learner Lab 创建 Ubuntu EC2，开放 `80` 端口，并将项目上传到服务器后执行：

```bash
chmod +x infra/aws/*.sh
./infra/aws/bootstrap-ec2.sh
./infra/aws/deploy.sh
```

部署采用单台 EC2 + Docker Compose，包含 `frontend`、`backend`、`mysql` 三个服务，不依赖 RDS、NAT Gateway 或负载均衡等额外持续扣费资源。

常用运维脚本：

```bash
./infra/aws/restart.sh
./infra/aws/logs.sh
./infra/aws/backup-mysql.sh
```

## 文档目录

- `docs/需求分析文档.md`
- `docs/系统设计文档.md`
- `docs/开发文档.md`
- `docs/实现说明文档.md`
- `docs/部署文档_AWS_EC2_DockerCompose.md`
- `docs/使用说明文档.md`
- `docs/AI使用说明.md`
- `docs/团队分工与贡献比例.md`
- `demo/演示视频脚本.md`

## 注意事项

- 提交包不包含 `.tools`、`.cache`、`node_modules`、`dist`、`target` 等生成物或缓存目录。
- `demo/演示视频.mp4` 需要按脚本手动录制，不能用空文件代替。
- 真正上线前需要先启动 AWS Learner Lab，并确认 EC2 安全组已开放 HTTP 访问。
