"""
脚本模型
"""
from sqlalchemy import Column, String, Text, Integer, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import uuid
import enum


class ToneStyle(str, enum.Enum):
    """语气风格"""
    JI_ANG = "激昂"          # 激昂
    WEI_WEI = "娓娓道来"     # 娓娓道来
    YOU_MO = "幽默"          # 幽默
    ZHUAN_YE = "专业"        # 专业
    WEN_NUAN = "温暖"        # 温暖
    BA_QI = "霸气"           # 霸气


class Script(Base):
    """脚本表"""
    __tablename__ = "scripts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    parse_result_id = Column(String(36), ForeignKey("parse_tasks.id"), nullable=True)
    
    # 脚本内容
    content = Column(Text, nullable=False)
    
    # 统计信息
    word_count = Column(Integer, default=0)
    estimated_duration = Column(Integer, default=0)  # 秒
    
    # 语气风格
    tone_style = Column(Enum(ToneStyle), default=ToneStyle.JI_ANG)
    
    # 状态
    status = Column(String(20), default="draft")  # draft, published
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 关联关系
    user = relationship("User", back_populates="scripts")
    parse_result = relationship("ParseTask", back_populates="scripts")
    tts_results = relationship("TtsResult", back_populates="script")
    video_tasks = relationship("VideoTask", back_populates="script")

    def to_dict(self):
        """转换为字典"""
        return {
            "id": self.id,
            "parse_result_id": self.parse_result_id,
            "content": self.content,
            "word_count": self.word_count,
            "estimated_duration": self.estimated_duration,
            "tone_style": self.tone_style.value if isinstance(self.tone_style, ToneStyle) else self.tone_style,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
