# 部署配置清单

## 已创建的文件

### 前端配置 (Vercel)

| 文件 | 用途 |
|------|------|
| `frontend/vercel.json` | Vercel 路由重写配置，支持 SPA |
| `frontend/vite.config.ts` | Vite 构建配置 |
| `frontend/.env.production` | 生产环境变量模板 |
| `frontend/.gitignore` | Git 忽略文件 |

### 后端配置 (Railway)

| 文件 | 用途 |
|------|------|
| `backend/railway.json` | Railway 部署配置 |
| `backend/Procfile` | 进程启动入口 |
| `backend/requirements.txt` | Python 依赖（简化版） |
| `backend/config.py` | 应用配置（支持 SQLite） |
| `backend/database.py` | 数据库连接（支持 SQLite） |
| `backend/main.py` | 应用入口（支持动态 CORS） |
| `backend/.env.example` | 环境变量示例 |
| `backend/.gitignore` | Git 忽略文件 |

### 路由简化

| 文件 | 改动 |
|------|------|
| `backend/routers/video_parse.py` | 视频解析使用 Mock 数据 |
| `backend/routers/video.py` | 视频生成使用 Mock 数据 |
| `backend/routers/tts.py` | 配音生成使用 Mock 数据 |

### CI/CD 配置

| 文件 | 用途 |
|------|------|
| `.github/workflows/deploy.yml` | 自动部署工作流 |
| `.github/SECRETS_GUIDE.md` | Secrets 配置指南 |

### 文档

| 文件 | 用途 |
|------|------|
| `DEPLOY_GUIDE.md` | 详细部署指南 |
| `README.md` | 项目说明 |

---

## 部署要点

### 1. Vercel 前端
- Root Directory: `web-dashboard/frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- 环境变量: `VITE_API_BASE_URL`

### 2. Railway 后端
- Root Directory: `web-dashboard/backend`
- 健康检查: `/api/health`
- 数据库: SQLite (自动创建)
- 端口: `$PORT` (Railway 自动注入)

### 3. Mock 模式
所有付费功能（AI 脚本、配音、视频）都返回 Mock 数据，确保零配置也能运行。

---

## 快速验证

### 后端健康检查
```bash
curl https://xxx.up.railway.app/api/health
```

### 前端访问
```
https://xxx.vercel.app
```

---

## 下一步

1. 按照 `DEPLOY_GUIDE.md` 完成部署
2. 测试所有功能
3. （可选）配置 OpenAI API Key 启用真实 AI 功能
