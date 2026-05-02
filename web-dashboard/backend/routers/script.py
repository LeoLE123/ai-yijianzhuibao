"""
脚本生成路由
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List

from database import get_db
from models.user import User
from models.script import Script, ToneStyle
from models.parse_task import ParseTask
from routers.auth import get_current_user
from services.ai_service import AIService

router = APIRouter()


class GenerateScriptRequest(BaseModel):
    parse_result_id: str
    tone_style: Optional[str] = "激昂"
    custom_instructions: Optional[str] = None


class ModifyScriptRequest(BaseModel):
    script_id: str
    instruction: str
    custom_prompt: Optional[str] = None


class ScriptDiff(BaseModel):
    original: str
    modified: str
    changes: List[dict]


class SaveScriptRequest(BaseModel):
    content: str


@router.post("/generate")
async def generate_script(
    request: GenerateScriptRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    生成口播脚本
    """
    # 获取解析结果
    parse_result = db.query(ParseTask).filter(
        ParseTask.id == request.parse_result_id,
        ParseTask.user_id == current_user.id
    ).first()
    
    if not parse_result:
        raise HTTPException(status_code=404, detail="解析结果不存在")
    
    if not parse_result.extracted_text:
        raise HTTPException(status_code=400, detail="没有可用的文案内容")
    
    # 使用 AI 服务生成脚本
    ai_service = AIService()
    tone = ToneStyle(request.tone_style) if request.tone_style in [t.value for t in ToneStyle] else ToneStyle.JI_ANG
    
    try:
        content = await ai_service.generate_script(
            original_text=parse_result.extracted_text,
            tone_style=tone,
            custom_instructions=request.custom_instructions,
        )
        
        # 计算字数和预估时长
        word_count = len(content.replace(" ", "").replace("\n", ""))
        estimated_duration = word_count // 5  # 约5字/秒
        
        # 创建脚本记录
        script = Script(
            user_id=current_user.id,
            parse_result_id=request.parse_result_id,
            content=content,
            word_count=word_count,
            estimated_duration=estimated_duration,
            tone_style=tone,
        )
        
        db.add(script)
        db.commit()
        db.refresh(script)
        
        return script.to_dict()
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"脚本生成失败: {str(e)}")


@router.post("/modify")
async def modify_script(
    request: ModifyScriptRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    修改脚本
    """
    # 获取脚本
    script = db.query(Script).filter(
        Script.id == request.script_id,
        Script.user_id == current_user.id
    ).first()
    
    if not script:
        raise HTTPException(status_code=404, detail="脚本不存在")
    
    # 使用 AI 服务修改
    ai_service = AIService()
    
    try:
        modified_content = await ai_service.modify_script(
            original_script=script.content,
            instruction=request.instruction,
            custom_prompt=request.custom_prompt,
        )
        
        # 计算差异
        original_words = script.content.split()
        modified_words = modified_content.split()
        
        # 更新脚本
        script.content = modified_content
        script.word_count = len(modified_content.replace(" ", "").replace("\n", ""))
        script.estimated_duration = script.word_count // 5
        script.tone_style = ToneStyle(request.instruction) if request.instruction in [t.value for t in ToneStyle] else script.tone_style
        
        db.commit()
        db.refresh(script)
        
        return {
            "script": script.to_dict(),
            "diff": {
                "original": script.content,
                "modified": modified_content,
                "changes": []
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"脚本修改失败: {str(e)}")


@router.put("/{script_id}")
async def save_script(
    script_id: str,
    request: SaveScriptRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """保存脚本"""
    script = db.query(Script).filter(
        Script.id == script_id,
        Script.user_id == current_user.id
    ).first()
    
    if not script:
        raise HTTPException(status_code=404, detail="脚本不存在")
    
    script.content = request.content
    script.word_count = len(request.content.replace(" ", "").replace("\n", ""))
    script.estimated_duration = script.word_count // 5
    
    db.commit()
    
    return {"message": "保存成功"}


@router.get("/{script_id}")
async def get_script(
    script_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取脚本详情"""
    script = db.query(Script).filter(
        Script.id == script_id,
        Script.user_id == current_user.id
    ).first()
    
    if not script:
        raise HTTPException(status_code=404, detail="脚本不存在")
    
    return script.to_dict()


@router.get("/list")
async def get_script_list(
    limit: int = 10,
    offset: int = 0,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """获取脚本列表"""
    query = db.query(Script).filter(Script.user_id == current_user.id)
    total = query.count()
    items = query.order_by(Script.created_at.desc()).offset(offset).limit(limit).all()
    
    return {
        "total": total,
        "items": [s.to_dict() for s in items]
    }


@router.post("/{script_id}/tone")
async def change_tone_style(
    script_id: str,
    request: GenerateScriptRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """调整语气风格"""
    script = db.query(Script).filter(
        Script.id == script_id,
        Script.user_id == current_user.id
    ).first()
    
    if not script:
        raise HTTPException(status_code=404, detail="脚本不存在")
    
    # 使用 AI 重新生成
    ai_service = AIService()
    tone = ToneStyle(request.tone_style) if request.tone_style in [t.value for t in ToneStyle] else ToneStyle.JI_ANG
    
    try:
        content = await ai_service.generate_script(
            original_text=script.content,
            tone_style=tone,
        )
        
        script.content = content
        script.tone_style = tone
        script.word_count = len(content.replace(" ", "").replace("\n", ""))
        script.estimated_duration = script.word_count // 5
        
        db.commit()
        db.refresh(script)
        
        return script.to_dict()
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"调整失败: {str(e)}")


@router.post("/analyze-emotions")
async def analyze_emotions(
    content: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """分析脚本情绪分布"""
    ai_service = AIService()
    emotions = await ai_service.analyze_emotions(content)
    return emotions
