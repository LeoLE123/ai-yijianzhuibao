"""
配置文件
简化版 - 支持 SQLite 数据库
"""
from pydantic_settings import BaseSettings
from typing import List, Optional
import os


class Settings(BaseSettings):
    """应用配置"""
    
    # 应用信息
    APP_NAME: str = "AI一键追爆"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"
    
    # 服务端口 - Railway 会注入 $PORT
    HOST: str = "0.0.0.0"
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # CORS 配置 - 允许所有来源（生产环境建议限制）
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        # Vercel 部署的域名会自动添加，格式如：
        # https://your-app.vercel.app
    ]
    
    # 数据库配置
    # 优先使用 SQLite（简化部署）
    # 如果设置了 DATABASE_URL，则使用该数据库
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        ""  # 默认使用 SQLite
    )
    
    # 是否使用 SQLite
    USE_SQLITE: bool = not bool(os.getenv("DATABASE_URL", ""))
    
    # SQLite 数据库文件路径
    SQLITE_DB_PATH: str = os.getenv("SQLITE_DB_PATH", "/data/ai_quick_hit.db")
    
    # JWT 配置
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7天
    
    # AI 服务配置
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4")
    
    # TTS 服务配置
    TTS_PROVIDER: str = os.getenv("TTS_PROVIDER", "mock")  # mock, azure, volcengine, aliyun
    AZURE_TTS_KEY: str = os.getenv("AZURE_TTS_KEY", "")
    AZURE_TTS_REGION: str = os.getenv("AZURE_TTS_REGION", "eastus")
    
    # 视频生成配置
    VIDEO_OUTPUT_DIR: str = os.getenv("VIDEO_OUTPUT_DIR", "/tmp/ai-quick-hit/videos")
    VIDEO_EXPIRE_HOURS: int = 24  # 视频过期时间（小时）
    
    # 额度配置
    DEFAULT_QUOTA: int = int(os.getenv("DEFAULT_QUOTA", "100"))  # 新用户默认额度
    QUOTA_RESET_DAYS: int = int(os.getenv("QUOTA_RESET_DAYS", "30"))  # 额度重置周期（天）
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# 全局配置实例
settings = Settings()

# 确保输出目录存在
os.makedirs(settings.VIDEO_OUTPUT_DIR, exist_ok=True)

# 确保 SQLite 数据库目录存在
if settings.USE_SQLITE:
    db_dir = os.path.dirname(settings.SQLITE_DB_PATH)
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)
