# AI一键追爆 - Web Dashboard

> 短视频文案创作神器 - 网页版后台管理系统

## 🎯 项目简介

这是一个完整的 Web 版"AI一键追爆"系统，用户在浏览器里就能完成从短视频链接到口播视频的完整流程。同时也是管理后台，支持用户管理、创作记录查看、系统配置等功能。

### 核心流程

```
粘贴链接 → AI解析文案 → AI生成脚本 → 在线编辑/AI辅助修改 → 选择配音 → 一键生成视频
```

## 🛠️ 技术栈

### 前端
- **React 18** + **TypeScript** - 现代化前端框架
- **Vite** - 快速的开发构建工具
- **Ant Design** - 企业级 UI 组件库
- **TailwindCSS** - 实用优先的 CSS 框架
- **Zustand** - 轻量级状态管理
- **React Router** - 前端路由

### 后端
- **Python FastAPI** - 现代快速的 Web 框架
- **SQLAlchemy** - Python ORM
- **PostgreSQL** - 关系型数据库
- **Redis** - 缓存和任务队列

### 部署
- **Docker Compose** - 一键部署

## 📁 项目结构

```
web-dashboard/
├── docker-compose.yml         # Docker 部署配置
├── Dockerfile.frontend        # 前端镜像
├── Dockerfile.backend        # 后端镜像
├── frontend/                  # React 前端
│   ├── src/
│   │   ├── api/              # API 调用
│   │   ├── pages/            # 页面组件
│   │   ├── components/        # 通用组件
│   │   ├── store/            # 状态管理
│   │   └── hooks/            # 自定义 Hooks
│   └── ...
├── backend/                   # FastAPI 后端
│   ├── routers/              # API 路由
│   ├── services/             # 业务服务
│   ├── models/               # 数据模型
│   └── ...
└── README.md
```

## 🚀 快速开始

### 前置要求

- Docker 和 Docker Compose
- 或者 Node.js 18+ 和 Python 3.10+

### 使用 Docker 部署（推荐）

```bash
# 1. 克隆项目
git clone <repository-url>
cd AI一键追爆/web-dashboard

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，配置必要的环境变量

# 3. 启动服务
docker-compose up -d

# 4. 访问应用
# 前端: http://localhost:3000
# 后端 API: http://localhost:8000
# API 文档: http://localhost:8000/docs
```

### 本地开发

#### 前端

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

#### 后端

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 配置数据库
# 编辑 config.py 或设置环境变量

# 启动服务器
uvicorn main:app --reload
```

## ⚙️ 配置说明

### 环境变量

#### 前端 (.env)

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

#### 后端 (.env)

```env
# 数据库
DATABASE_URL=postgresql://postgres:postgres@db:5432/ai_quick_hit

# Redis
REDIS_URL=redis://redis:6379/0

# JWT 密钥（生产环境请修改）
SECRET_KEY=your-secret-key-change-in-production

# OpenAI API（可选，用于 AI 脚本生成）
OPENAI_API_KEY=sk-xxxxx
OPENAI_MODEL=gpt-4

# Azure TTS（可选，用于配音生成）
AZURE_TTS_KEY=your-azure-tts-key
AZURE_TTS_REGION=eastus
```

## 🎨 功能模块

### 1. 工作台首页
- 快捷入口：大大的"粘贴链接，开始创作"输入框
- 最近创作记录卡片
- 今日剩余额度显示
- 使用统计图表

### 2. 链接解析页
- 支持抖音、小红书、快手、视频号等平台
- 自动识别平台并显示标签
- 自动解析失败时提供手动粘贴文案入口
- 解析成功后自动跳转到脚本编辑页

### 3. 脚本编辑页
- 富文本编辑器，支持情绪标注高亮
- 实时字数统计和预估时长
- 语气风格一键切换
- AI 修改面板（侧边栏）
  - 开头更吸引人
  - 结尾更有号召力
  - 换一种表达方式
  - 加故事案例
  - 缩短到60秒
  - 改得更口语化
  - 自定义修改
- 修改 diff 对比显示

### 4. 配音选择页
- 多种音色卡片（男声/女声各3种）
- 语速调节（0.8x - 1.5x）
- 情感强度调节
- 背景音乐选择（6种风格）
- 试听功能

### 5. 视频预览页
- 视频播放器
- 字幕样式选择
- 特效/表情包开关
- 生成进度步骤条
- 下载/分享功能

### 6. 管理后台
- 用户管理（列表、禁用、额度调整）
- 创作记录查看
- 系统配置（AI模型、TTS配置、额度设置）
- 使用数据统计

## 🔧 AI Prompt 设计

### 脚本生成 Prompt

```
你是一个专业的短视频文案创作专家，擅长将视频内容转化为吸引人的口播脚本。

请遵循以下原则：
1. 口语化表达，自然流畅
2. 情绪起伏有致，有感染力
3. 开头3秒必须有强吸引力的钩子
4. 结尾有明确的行动号召（CTA）
5. 保留原文中的精华观点和金句
6. 结构清晰：开头钩子 → 痛点/问题 → 解决方案 → 案例/证明 → CTA
```

### 情绪标注

脚本中可使用以下情绪标签：
- 【激昂】- 情绪高涨、充满能量
- 【停顿】- 留白、思考
- 【反问】- 引发思考
- 【金句】- 精华、亮点
- 【故事】- 讲故事

## ❓ 常见问题

### 1. 视频解析失败怎么办？
系统提供"手动粘贴"模式，你可以直接复制视频文案内容进行创作。

### 2. AI 脚本生成需要 API Key 吗？
系统内置了模拟生成功能，可以在没有 API Key 的情况下体验完整流程。正式使用时建议配置 OpenAI API Key 以获得更好的生成效果。

### 3. 如何部署到生产环境？
- 使用 Docker Compose 一键部署
- 前端构建后使用 Nginx 托管静态文件
- 后端使用 Gunicorn + Uvicorn 部署
- 推荐使用云数据库（PostgreSQL）和缓存（Redis）

### 4. 如何扩展支持的平台？
在 `backend/services/parser/` 目录下添加新的解析器类，实现 `BaseParser` 接口即可。

## 📄 License

MIT License

## 🙏 致谢

- [React](https://reactjs.org/)
- [Ant Design](https://ant.design/)
- [TailwindCSS](https://tailwindcss.com/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [SQLAlchemy](https://www.sqlalchemy.org/)
