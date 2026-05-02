"""
配音路由
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List

from database import get_db
from models.user import User
from models.script import Script
from models.video_task import TtsResult
from routers.auth import get_current_user
from services.tts_service import TTSService

router = APIRouter()


class TtsRequest(BaseModel):
    script_id: str
    voice_id: str
    speed: Optional[float] = 1.0
    emotion_intensity: Optional[float] = 0.5
    bgm_id: Optional[str] = None
    bgm_volume: Optional[float] = 0.3


class Voice(BaseModel):
    id: str
    name: str
    gender: str
    description: str
    preview_url: str
    tags: List[str]


class Bgm(BaseModel):
    id: str
    name: str
    category: str
    preview_url: str
    duration: int


# 预设音色
PRESET_VOICES = [
    Voice(id="voice_male_magnetic", name="磁性男声", gender="male", description="低沉有磁性，适合情感、故事类内容", preview_url="", tags=["磁性", "情感", "故事"]),
    Voice(id="voice_male_calm", name="沉稳男声", gender="male", description="稳重踏实，适合知识科普、干货分享", preview_url="", tags=["沉稳", "专业", "知识"]),
    Voice(id="voice_male_youth", name="活力少年", gender="male", description="年轻活力，适合励志、种草类内容", preview_url="", tags=["活力", "年轻", "励志"]),
    Voice(id="voice_female_sweet", name="甜美女声", gender="female", description="甜美温柔，适合好物推荐、生活分享", preview_url="", tags=["甜美", "温柔", "种草"]),
    Voice(id="voice_female_intellectual", name="知性女声", gender="female", description="知性优雅，适合职场、情感话题", preview_url="", tags=["知性", "优雅", "职场"]),
    Voice(id="voice_female_warm", name="温柔女声", gender="female", description="温暖亲切，适合心灵鸡汤、育儿分享", preview_url="", tags=["温柔", "温暖", "治愈"]),
]

# 预设背景音乐
PRESET_BGMS = [
    Bgm(id="bgm_inspirational", name="追梦之路", category="励志", preview_url="", duration=180),
    Bgm(id="bgm_uplifting", name="阳光假日", category="轻松", preview_url="", duration=200),
    Bgm(id="bgm_mysterious", name="迷雾森林", category="悬疑", preview_url="", duration=150),
    Bgm(id="bgm_warm", name="午后时光", category="温馨", preview_url="", duration=240),
    Bgm(id="bgm_dynamic", name="燃动青春", category="动感", preview_url="", duration=160),
    Bgm(id="bgm_touching", name="往事情深", category="感人", preview_url="", duration=220),
]


@router.get("/voices", response_model=List[Voice])
async def get_voices():
    """获取可用音色列表"""
    return PRESET_VOICES


@router.get("/bgm", response_model=List[Bgm])
async def get_bgms(category: Optional[str] = None):
    """获取背景音乐列表"""
    if category:
        return [b for b in PRESET_BGMS if b.category == category]
    return PRESET_BGMS


@router.post("/generate")
async def generate_tts(
    request: TtsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """生成配音"""
    # 获取脚本
    script = db.query(Script).filter(
        Script.id == request.script_id,
        Script.user_id == current_user.id
    ).first()
    
    if not script:
        raise HTTPException(status_code=404, detail="脚本不存在")
    
    # 创建 TTS 记录
    tts_result = TtsResult(
        script_id=request.script_id,
        voice_id=request.voice_id,
        speed=request.speed,
        emotion_intensity=request.emotion_intensity,
        bgm_id=request.bgm_id,
        bgm_volume=request.bgm_volume,
        word_count=script.word_count,
    )
    
    db.add(tts_result)
    db.commit()
    db.refresh(tts_result)
    
    # 调用 TTS 服务生成
    tts_service = TTSService()
    
    try:
        result = await tts_service.generate(
            text=script.content,
            voice_id=request.voice_id,
            speed=request.speed,
            emotion_intensity=request.emotion_intensity,
        )
        
        tts_result.audio_url = result.get("audio_url")
        tts_result.duration = result.get("duration")
        tts_result.status = "completed"
        
        db.commit()
        db.refresh(tts_result)
        
        return tts_result.to_dict()
        
    except Exception as e:
        tts_result.status = "failed"
        tts_result.error_message = str(e)
        db.commit()
        raise HTTPException(status_code=500, detail=f"配音生成失败: {str(e)}")


@router.get("/result/{tts_id}")
async def get_tts_result(
    tts_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取配音结果"""
    tts_result = db.query(TtsResult).join(Script).filter(
        TtsResult.id == tts_id,
        Script.user_id == current_user.id
    ).first()
    
    if not tts_result:
        raise HTTPException(status_code=404, detail="配音结果不存在")
    
    return tts_result.to_dict()


@router.post("/preview")
async def preview_voice(
    voice_id: str,
    text: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """试听音色"""
    # 验证音色是否存在
    voice = next((v for v in PRESET_VOICES if v.id == voice_id), None)
    if not voice:
        raise HTTPException(status_code=404, detail="音色不存在")
    
    # 调用 TTS 服务生成短片段
    tts_service = TTSService()
    result = await tts_service.preview(voice_id, text[:50])
    
    return {"audio_url": result.get("audio_url")}
