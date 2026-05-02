"""
管理后台路由
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from database import get_db
from models.user import User
from routers.auth import get_current_admin_user

router = APIRouter()


class UserResponse(BaseModel):
    id: str
    username: str
    nickname: str
    email: Optional[str]
    is_admin: bool
    is_active: bool
    quota: int
    used_quota: int
    created_at: Optional[str]


class UpdateQuotaRequest(BaseModel):
    user_id: str
    quota: int


class SystemStats(BaseModel):
    total_users: int
    active_users: int
    total_videos: int
    today_videos: int


@router.get("/users", response_model=List[UserResponse])
async def get_users(
    limit: int = 20,
    offset: int = 0,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin_user)
):
    """获取用户列表"""
    query = db.query(User)
    total = query.count()
    users = query.order_by(User.created_at.desc()).offset(offset).limit(limit).all()
    
    return [UserResponse(
        id=u.id,
        username=u.username,
        nickname=u.nickname,
        email=u.email,
        is_admin=u.is_admin,
        is_active=u.is_active,
        quota=u.quota,
        used_quota=u.used_quota,
        created_at=u.created_at.isoformat() if u.created_at else None,
    ) for u in users]


@router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin_user)
):
    """获取用户详情"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    return UserResponse(
        id=user.id,
        username=user.username,
        nickname=user.nickname,
        email=user.email,
        is_admin=user.is_admin,
        is_active=user.is_active,
        quota=user.quota,
        used_quota=user.used_quota,
        created_at=user.created_at.isoformat() if user.created_at else None,
    )


@router.post("/users/{user_id}/toggle-active")
async def toggle_user_active(
    user_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin_user)
):
    """切换用户激活状态"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    # 防止禁用自己
    if user.id == current_admin.id:
        raise HTTPException(status_code=400, detail="不能禁用自己的账号")
    
    user.is_active = not user.is_active
    db.commit()
    
    return {"message": f"用户已{'启用' if user.is_active else '禁用'}"}


@router.post("/quota")
async def update_user_quota(
    request: UpdateQuotaRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin_user)
):
    """更新用户额度"""
    user = db.query(User).filter(User.id == request.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    user.quota = request.quota
    db.commit()
    
    return {"message": "额度已更新"}


@router.post("/users/{user_id}/reset-quota")
async def reset_user_quota(
    user_id: str,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin_user)
):
    """重置用户额度"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    user.used_quota = 0
    db.commit()
    
    return {"message": "额度已重置"}


@router.get("/stats", response_model=SystemStats)
async def get_system_stats(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin_user)
):
    """获取系统统计"""
    from models.video_task import VideoTask
    
    total_users = db.query(User).count()
    active_users = db.query(User).filter(User.is_active == True).count()
    total_videos = db.query(VideoTask).count()
    
    # 今日视频数
    today = datetime.now().date()
    today_videos = db.query(VideoTask).filter(
        VideoTask.created_at >= today
    ).count()
    
    return SystemStats(
        total_users=total_users,
        active_users=active_users,
        total_videos=total_videos,
        today_videos=today_videos,
    )


@router.get("/config")
async def get_config(
    current_admin: User = Depends(get_current_admin_user)
):
    """获取系统配置"""
    return {
        "ai_model": "gpt-4",
        "tts_provider": "azure",
        "default_quota": 100,
        "quota_reset_days": 30,
    }


@router.post("/config")
async def update_config(
    config: dict,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin_user)
):
    """更新系统配置"""
    # 实际应用中，应该保存到数据库或配置文件
    return {"message": "配置已更新"}
