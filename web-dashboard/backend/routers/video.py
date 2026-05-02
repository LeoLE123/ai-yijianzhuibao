"""
视频生成路由
简化版 - 使用 Mock 数据
视频生成会返回模拟进度和结果，方便快速测试
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import uuid
import random
import asyncio

from database import get_db
from models.user import User
from models.script import Script
from models.video_task import TtsResult, VideoTask, VideoStatus, SubtitleStyle
from routers.auth import get_current_user

router = APIRouter()


class VideoGenerateRequest(BaseModel):
    tts_id: str
    script_id: str
    subtitle_style: Optional[str] = "handwriting"
    add_effects: Optional[bool] = True
    add_emoticons: Optional[bool] = True


@router.post("/generate")
async def generate_video(
    request: VideoGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    生成视频
    简化版：返回 Mock 数据
    
    注意：实际视频生成需要调用 FFmpeg 等工具
    目前返回模拟进度和结果
    """
    # 获取脚本
    script = db.query(Script).filter(
        Script.id == request.script_id,
        Script.user_id == current_user.id
    ).first()
    
    if not script:
        raise HTTPException(status_code=404, detail="脚本不存在")
    
    # 获取 TTS 结果
    tts_result = db.query(TtsResult).filter(
        TtsResult.id == request.tts_id,
        TtsResult.script_id == script.id
    ).first()
    
    if not tts_result:
        raise HTTPException(status_code=404, detail="配音不存在")
    
    if tts_result.status != "completed":
        raise HTTPException(status_code=400, detail="配音还未生成完成")
    
    # 创建视频任务
    subtitle = SubtitleStyle(request.subtitle_style) if request.subtitle_style in [s.value for s in SubtitleStyle] else SubtitleStyle.HANDWRITING
    
    video_task = VideoTask(
        user_id=current_user.id,
        script_id=request.script_id,
        tts_id=request.tts_id,
        subtitle_style=subtitle,
        add_effects=1 if request.add_effects else 0,
        add_emoticons=1 if request.add_emoticons else 0,
        status=VideoStatus.PENDING,
        progress=0,
        current_step="初始化",
    )
    
    db.add(video_task)
    db.commit()
    db.refresh(video_task)
    
    # ========== MOCK: 模拟视频生成进度 ==========
    # 在实际部署中，这里应该使用后台任务队列（如 Celery）
    # 为了简化，我们直接更新状态为完成
    
    await asyncio.sleep(0.5)  # 模拟处理时间
    
    # 更新为处理中
    video_task.status = VideoStatus.PROCESSING
    video_task.progress = 10
    video_task.current_step = "准备素材"
    db.commit()
    
    await asyncio.sleep(0.3)
    video_task.progress = 30
    video_task.current_step = "生成字幕"
    db.commit()
    
    await asyncio.sleep(0.3)
    video_task.progress = 60
    video_task.current_step = "合成视频"
    db.commit()
    
    await asyncio.sleep(0.3)
    video_task.progress = 90
    video_task.current_step = "添加特效"
    db.commit()
    
    # 完成 - 返回 Mock 数据
    video_task.status = VideoStatus.COMPLETED
    video_task.progress = 100
    video_task.current_step = "完成"
    
    # Mock 视频URL（使用占位图作为缩略图）
    mock_video_id = str(uuid.uuid4())
    video_task.video_url = f"https://sample-videos.com/video/{mock_video_id}.mp4"
    video_task.thumbnail_url = f"https://picsum.photos/640/360?random={random.randint(1,1000)}"
    video_task.duration = script.estimated_duration or 60
    video_task.video_path = f"/tmp/ai-quick-hit/videos/{mock_video_id}.mp4"
    
    db.commit()
    db.refresh(video_task)
    
    return video_task.to_dict()


@router.get("/{task_id}")
async def get_video_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取视频任务状态"""
    task = db.query(VideoTask).filter(
        VideoTask.id == task_id,
        VideoTask.user_id == current_user.id
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    
    return task.to_dict()


@router.get("/")
async def list_videos(
    limit: int = 20,
    offset: int = 0,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取视频列表"""
    query = db.query(VideoTask).filter(VideoTask.user_id == current_user.id)
    total = query.count()
    tasks = query.order_by(VideoTask.created_at.desc()).offset(offset).limit(limit).all()
    
    return {
        "total": total,
        "items": [t.to_dict() for t in tasks]
    }


@router.delete("/{task_id}")
async def delete_video(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """删除视频任务"""
    task = db.query(VideoTask).filter(
        VideoTask.id == task_id,
        VideoTask.user_id == current_user.id
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")
    
    db.delete(task)
    db.commit()
    
    return {"message": "删除成功"}
