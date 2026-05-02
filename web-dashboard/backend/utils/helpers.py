"""
工具函数
"""
from datetime import datetime, timedelta
import hashlib
import secrets
from typing import Optional


def generate_token() -> str:
    """生成随机令牌"""
    return secrets.token_urlsafe(32)


def hash_string(s: str) -> str:
    """字符串哈希"""
    return hashlib.sha256(s.encode()).hexdigest()


def format_duration(seconds: int) -> str:
    """格式化时长"""
    if seconds < 60:
        return f"{seconds}秒"
    elif seconds < 3600:
        minutes = seconds // 60
        secs = seconds % 60
        return f"{minutes}分{secs}秒"
    else:
        hours = seconds // 3600
        minutes = (seconds % 3600) // 60
        return f"{hours}小时{minutes}分钟"


def is_expired(created_at: datetime, hours: int) -> bool:
    """检查是否过期"""
    expire_at = created_at + timedelta(hours=hours)
    return datetime.utcnow() > expire_at


def truncate_text(text: str, max_length: int = 100, suffix: str = "...") -> str:
    """截断文本"""
    if len(text) <= max_length:
        return text
    return text[:max_length - len(suffix)] + suffix
