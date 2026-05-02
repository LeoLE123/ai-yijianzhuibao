"""
视频任务模型
"""
from sqlalchemy import Column, String, Text, Integer, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import uuid
import enum


class VideoStatus(str, enum.Enum):
    """视频状态"""
    PENDING = "pending"           # 等待中
    PROCESSING = "processing"    # 处理中
    COMPLETED = "completed"      # 已完成
    FAILED = "failed"            # 失败


class SubtitleStyle(str, enum.Enum):
    """字幕样式"""
    HANDWRITING = "handwriting"  # 网红手写体
    VARIETY = "variety"          # 综艺花字体
    MINIMAL = "minimal"          # 简约白字
    MODERN = "modern"            # 现代科技


class VideoTask(Base):
    """视频任务表"""
    __tablename__ = "video_tasks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    script_id = Column(String(36), ForeignKey("scripts.id"), nullable=False)
    tts_id = Column(String(36), nullable=True)
    
    # 视频参数
    subtitle_style = Column(Enum(SubtitleStyle), default=SubtitleStyle.HANDWRITING)
    add_effects = Column(Integer, default=1)  # 1=是, 0=否
    add_emoticons = Column(Integer, default=1)
    
    # 视频状态
    status = Column(Enum(VideoStatus), default=VideoStatus.PENDING)
    progress = Column(Integer, default=0)  # 0-100
    current_step = Column(String(50), nullable=True)
    error_message = Column(Text, nullable=True)
    
    # 视频输出
    video_url = Column(String(1000), nullable=True)
    thumbnail_url = Column(String(1000), nullable=True)
    duration = Column(Integer, nullable=True)  # 秒
    
    # 文件路径
    video_path = Column(String(500), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

    # 关联关系
    user = relationship("User", back_populates="video_tasks")
    script = relationship("Script", back_populates="video_tasks")

    def to_dict(self):
        """转换为字典"""
        return {
            "id": self.id,
            "script_id": self.script_id,
            "tts_id": self.tts_id,
            "subtitle_style": self.subtitle_style.value if isinstance(self.subtitle_style, SubtitleStyle) else self.subtitle_style,
            "add_effects": bool(self.add_effects),
            "add_emoticons": bool(self.add_emoticons),
            "status": self.status.value if isinstance(self.status, VideoStatus) else self.status,
            "progress": self.progress,
            "current_step": self.current_step,
            "error_message": self.error_message,
            "video_url": self.video_url,
            "thumbnail_url": self.thumbnail_url,
            "duration": self.duration,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
        }


class TtsResult(Base):
    """配音结果表"""
    __tablename__ = "tts_results"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    script_id = Column(String(36), ForeignKey("scripts.id"), nullable=False)
    
    # 配音参数
    voice_id = Column(String(50), nullable=False)
    speed = Column(Float, default=1.0)
    emotion_intensity = Column(Float, default=0.5)
    bgm_id = Column(String(50), nullable=True)
    bgm_volume = Column(Float, default=0.3)
    
    # 输出
    audio_url = Column(String(1000), nullable=True)
    duration = Column(Integer, nullable=True)
    word_count = Column(Integer, default=0)
    
    # 状态
    status = Column(String(20), default="pending")
    error_message = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 关联关系
    script = relationship("Script", back_populates="tts_results")

    def to_dict(self):
        """转换为字典"""
        return {
            "id": self.id,
            "script_id": self.script_id,
            "voice_id": self.voice_id,
            "speed": self.speed,
            "emotion_intensity": self.emotion_intensity,
            "bgm_id": self.bgm_id,
            "bgm_volume": self.bgm_volume,
            "audio_url": self.audio_url,
            "duration": self.duration,
            "word_count": self.word_count,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
