"""
解析任务模型
"""
from sqlalchemy import Column, String, Text, Integer, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import uuid
import enum


class Platform(str, enum.Enum):
    """支持的平台"""
    DOUYIN = "douyin"
    XIAOHONGSHU = "xiaohongshu"
    KUAISHOU = "kuaishou"
    SHIPINHAO = "shipinhao"
    UNKNOWN = "unknown"


class ParseTask(Base):
    """视频解析任务表"""
    __tablename__ = "parse_tasks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    
    # 原始链接
    original_url = Column(Text, nullable=True)
    
    # 平台信息
    platform = Column(Enum(Platform), default=Platform.UNKNOWN)
    
    # 视频信息
    video_title = Column(String(500), nullable=True)
    video_cover = Column(String(1000), nullable=True)
    video_duration = Column(Integer, nullable=True)  # 秒
    
    # 作者信息
    author_name = Column(String(200), nullable=True)
    author_avatar = Column(String(1000), nullable=True)
    
    # 提取的文案
    extracted_text = Column(Text, nullable=True)
    
    # 原始数据（JSON）
    raw_data = Column(Text, nullable=True)
    
    # 状态
    status = Column(String(20), default="pending")  # pending, processing, completed, failed
    error_message = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 关联关系
    user = relationship("User", back_populates="parse_tasks")
    scripts = relationship("Script", back_populates="parse_result")

    def to_dict(self):
        """转换为字典"""
        return {
            "id": self.id,
            "platform": self.platform.value if isinstance(self.platform, Platform) else self.platform,
            "original_url": self.original_url,
            "video_title": self.video_title,
            "video_cover": self.video_cover,
            "video_duration": self.video_duration,
            "author_name": self.author_name,
            "author_avatar": self.author_avatar,
            "extracted_text": self.extracted_text,
            "raw_data": self.raw_data,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
