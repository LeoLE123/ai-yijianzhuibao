"""
视频解析路由
简化版 - 使用 Mock 数据
视频解析功能会返回模拟数据，方便快速测试
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
import uuid
import random

from database import get_db
from models.user import User
from models.parse_task import ParseTask, Platform
from routers.auth import get_current_user

router = APIRouter()


class ParseRequest(BaseModel):
    url: str


class ManualTextRequest(BaseModel):
    platform: str
    text: str
    title: Optional[str] = None


class PlatformInfo(BaseModel):
    platform: str
    name: str
    icon: str


@router.post("/parse", response_model=dict)
async def parse_video_url(
    request: ParseRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    解析视频链接
    简化版：返回 Mock 数据
    
    注意：实际部署时需要接入各平台的 API
    目前支持的平台解析都会返回模拟数据
    """
    # 检查额度
    if current_user.used_quota >= current_user.quota:
        raise HTTPException(status_code=403, detail="额度已用完，请联系管理员")
    
    # 创建解析任务
    task = ParseTask(
        user_id=current_user.id,
        original_url=request.url,
        status="processing",
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    
    try:
        # ========== MOCK 数据 ==========
        # 检测平台（简化版：根据 URL 判断）
        url_lower = request.url.lower()
        if "douyin" in url_lower or "v.douyin" in url_lower:
            platform = Platform.DOUYIN
            mock_title = "【抖音热门】这个技巧太实用了！#实用技巧 #涨知识"
            mock_author = "知识分享官"
        elif "xiaohongshu" in url_lower or "xhslink" in url_lower:
            platform = Platform.XIAOHONGSHU
            mock_title = "姐妹们！这款神器真的太绝了✨"
            mock_author = "种草小能手"
        elif "kuaishou" in url_lower:
            platform = Platform.KUAISHOU
            mock_title = "快来看！这一幕太感人了..."
            mock_author = "生活记录者"
        else:
            platform = Platform.UNKNOWN
            mock_title = "原创短视频内容"
            mock_author = "短视频创作者"
        
        # 模拟提取的文案
        mock_text = f"""
【开场钩子】
大家好啊！今天我要分享一个超级实用的技巧，保证让你大开眼界！

【正文内容】
你是不是也有这样的困扰？
每次想要做好一件事，却总是找不到正确的方法。
今天我就来手把手教你！

第一点：找准定位
做任何事情之前，都要先明确自己的目标。
没有方向的努力，只会越走越远。

第二点：持续学习
保持学习的心态，不断提升自己。
记住，活到老学到老！

第三点：坚持不懈
成功不是一蹴而就的，需要日积月累的坚持。
不要轻易放弃，相信自己！

【结尾号召】
好了，今天的分享就到这里！
如果你觉得有用，记得点赞关注哦！
我们下期再见！

#话题标签 #实用技巧 #涨知识 #干货分享
        """.strip()
        
        # 更新任务结果（Mock数据）
        task.platform = platform
        task.video_title = mock_title
        task.video_cover = "https://picsum.photos/640/360"  # 占位图
        task.video_duration = random.randint(30, 180)  # 随机时长30秒-3分钟
        task.author_name = mock_author
        task.author_avatar = "https://api.dicebear.com/7.x/avataaars/svg"
        task.extracted_text = mock_text
        task.raw_data = "{}"
        task.status = "completed"
        
        # 更新用户额度
        current_user.used_quota += 1
        
        db.commit()
        db.refresh(task)
        
        return task.to_dict()
        
    except Exception as e:
        task.status = "failed"
        task.error_message = str(e)
        db.commit()
        raise HTTPException(status_code=400, detail=f"解析失败: {str(e)}")


@router.post("/manual")
async def submit_manual_text(
    request: ManualTextRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    手动提交文案（当自动解析失败时使用）
    """
    # 检查额度
    if current_user.used_quota >= current_user.quota:
        raise HTTPException(status_code=403, detail="额度已用完，请联系管理员")
    
    # 映射平台
    platform_map = {
        "douyin": Platform.DOUYIN,
        "xiaohongshu": Platform.XIAOHONGSHU,
        "kuaishou": Platform.KUAISHOU,
        "shipinhao": Platform.SHIPINHAO,
    }
    platform = platform_map.get(request.platform, Platform.UNKNOWN)
    
    # 创建任务
    task = ParseTask(
        user_id=current_user.id,
        platform=platform,
        video_title=request.title or "手动输入文案",
        extracted_text=request.text,
        status="completed",
    )
    
    db.add(task)
    current_user.used_quota += 1
    db.commit()
    db.refresh(task)
    
    return task.to_dict()


@router.get("/platforms")
async def get_platforms():
    """获取支持的平台列表"""
    return [
        {"platform": "douyin", "name": "抖音", "icon": "🔴"},
        {"platform": "xiaohongshu", "name": "小红书", "icon": "🔴"},
        {"platform": "kuaishou", "name": "快手", "icon": "🟠"},
        {"platform": "shipinhao", "name": "视频号", "icon": "🟢"},
    ]
