"""
用户模型
"""
from sqlalchemy import Column, String, Boolean, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import uuid


class User(Base):
    """用户表"""
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String(50), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    nickname = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=True)
    phone = Column(String(20), nullable=True)
    is_admin = Column(Boolean, default=False)
    quota = Column(Integer, default=100)  # 总额度
    used_quota = Column(Integer, default=0)  # 已使用额度
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login_at = Column(DateTime(timezone=True), nullable=True)

    # 关联关系
    parse_tasks = relationship("ParseTask", back_populates="user")
    scripts = relationship("Script", back_populates="user")
    video_tasks = relationship("VideoTask", back_populates="user")

    def to_dict(self):
        """转换为字典"""
        return {
            "id": self.id,
            "username": self.username,
            "nickname": self.nickname,
            "email": self.email,
            "is_admin": self.is_admin,
            "quota": self.quota,
            "used_quota": self.used_quota,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
