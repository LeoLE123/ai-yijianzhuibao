"""
数据库连接和模型基类
简化版 - 支持 SQLite 数据库（Railway 免费版友好）
"""
from sqlalchemy import create_engine, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config import settings
import os

# 根据配置选择数据库
if settings.USE_SQLITE:
    # 使用 SQLite
    # 确保数据库目录存在
    db_dir = os.path.dirname(settings.SQLITE_DB_PATH)
    if db_dir and not os.path.exists(db_dir):
        os.makedirs(db_dir, exist_ok=True)
    
    # SQLite URL 格式
    database_url = f"sqlite:///{settings.SQLITE_DB_PATH}"
    
    # 创建引擎（SQLite 特殊配置）
    engine = create_engine(
        database_url,
        echo=settings.DEBUG,
        connect_args={"check_same_thread": False}  # SQLite 必需
    )
    
    # 启用外键约束（SQLite 需要手动启用）
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_conn, connection_record):
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
else:
    # 使用 PostgreSQL
    engine = create_engine(settings.DATABASE_URL, echo=settings.DEBUG)

# 创建会话工厂
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 创建基类
Base = declarative_base()


def get_db():
    """
    获取数据库会话
    用法：在路由函数中注入 db: Session = Depends(get_db)
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """初始化数据库表"""
    Base.metadata.create_all(bind=engine)
