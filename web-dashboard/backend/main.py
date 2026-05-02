"""
FastAPI 应用入口
AI一键追爆 - 网页版后端服务
简化版部署配置
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from routers import auth, video_parse, script, tts, video, admin
from config import settings
from database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时初始化数据库
    init_db()
    yield
    # 关闭时清理资源（如果需要）


# 创建 FastAPI 应用
app = FastAPI(
    title="AI一键追爆 API",
    description="短视频文案创作神器后端API（简化版 - 使用Mock数据）",
    version="1.0.0-simplified",
    lifespan=lifespan,
)

# 动态 CORS 配置 - 允许 Vercel 前端访问
# Railway 会设置 REFERER 环境变量，我们可以解析它来获取前端域名
vercel_domain = os.getenv("VERCEL_URL", "")
if vercel_domain:
    settings.CORS_ORIGINS.append(f"https://{vercel_domain}")
    settings.CORS_ORIGINS.append(f"http://{vercel_domain}")

# 添加 CORS 中间件
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境建议限制具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(auth.router, prefix="/api/auth", tags=["认证"])
app.include_router(video_parse.router, prefix="/api/video-parse", tags=["视频解析"])
app.include_router(script.router, prefix="/api/script", tags=["脚本管理"])
app.include_router(tts.router, prefix="/api/tts", tags=["配音服务"])
app.include_router(video.router, prefix="/api/video", tags=["视频生成"])
app.include_router(admin.router, prefix="/api/admin", tags=["管理后台"])


@app.get("/")
async def root():
    """根路径 - API 信息"""
    return {
        "name": "AI一键追爆 API",
        "version": "1.0.0-simplified",
        "description": "短视频文案创作神器后端服务（简化版）",
        "mode": "mock" if not settings.OPENAI_API_KEY else "production",
        "database": "sqlite" if settings.USE_SQLITE else "postgresql",
    }


@app.get("/api/health")
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "database": "sqlite" if settings.USE_SQLITE else "postgresql",
        "port": settings.PORT,
    }


if __name__ == "__main__":
    import uvicorn
    # Railway 会通过环境变量 PORT 注入端口
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=settings.DEBUG
    )
