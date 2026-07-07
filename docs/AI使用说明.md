# AI 使用说明

## 1. 使用范围

本项目开发过程中使用了 AI 辅助工具进行：

- PDF 项目要求提取和任务拆解。
- 技术路线规划。
- Angular、Spring Boot、MyBatis、Docker Compose 代码初稿生成。
- 中文文档初稿生成。
- 构建错误分析和修复建议。

所有代码均经过人工审阅、修改和本地构建验证。面试时小组成员需要能够解释核心算法、前后端接口、数据库表结构和部署脚本。

## 2. 主要提示词摘要

使用过的主要提示词包括：

```text
请阅读当前工作区中的课程项目要求 PDF，提取选题 1 元胞自动机平台的功能、技术、评分和提交要求。
```

```text
请制定 Angular + Spring Boot + MyBatis + Docker Compose 的完整实施计划，优先保证可演示和可部署。
```

```text
请实现元胞自动机仿真平台，包含生命游戏、Rule 30、Rule 110、兰顿蚂蚁、Brian's Brain、学习引导、测试判分、IndexedDB 和 Three.js。
```

```text
请实现 Spring Boot 后端 REST API，使用 MyBatis 和数据库保存用户模板、学习进度、测试记录，并由后端完成测试判分。
```

```text
请补充 AWS EC2 Docker Compose 部署脚本和课程提交文档。
```

## 3. 人工确认内容

人工确认和修改的内容包括：

- 选题与 PDF 要求对应关系。
- 模型功能范围，避免过度复杂导致不稳定。
- AWS Learner Lab 部署边界：只使用单台 EC2。
- 前端构建预算调整。
- 本地工具链隔离到 D 盘，不改系统 PATH。
- 文档中的团队成员、学号、贡献比例。

## 4. 诚信说明

本项目允许使用 AI 工具辅助，但不得抄袭他人项目。项目中使用的 AI 辅助内容已在本文档说明。小组成员应理解并能够讲解：

- 各类元胞自动机的状态更新规则。
- 前端 Canvas 和 Three.js 的渲染逻辑。
- Spring Boot Controller/Service/Mapper 分层。
- MyBatis 持久化方式。
- Docker Compose 部署方式。
