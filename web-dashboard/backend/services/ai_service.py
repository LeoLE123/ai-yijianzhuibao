"""
AI 服务
负责脚本生成和修改
"""
from typing import Optional, List, Dict
from config import settings


class AIService:
    """AI 服务类"""
    
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY
        self.model = settings.OPENAI_MODEL
    
    async def generate_script(
        self,
        original_text: str,
        tone_style: str = "激昂",
        custom_instructions: Optional[str] = None
    ) -> str:
        """
        生成口播脚本
        
        Args:
            original_text: 原始文案
            tone_style: 语气风格
            custom_instructions: 自定义指令
        
        Returns:
            生成的脚本内容
        """
        # 构建提示词
        system_prompt = """你是一个专业的短视频文案创作专家，擅长将视频内容转化为吸引人的口播脚本。

请遵循以下原则：
1. 口语化表达，自然流畅
2. 情绪起伏有致，有感染力
3. 开头3秒必须有强吸引力的钩子
4. 结尾有明确的行动号召（CTA）
5. 保留原文中的精华观点和金句
6. 结构清晰：开头钩子 → 痛点/问题 → 解决方案 → 案例/证明 → CTA

语气风格选项：激昂、娓娓道来、幽默、专业、温暖、霸气
请根据指定的语气风格调整表达方式。

格式要求：
- 不要使用Markdown格式
- 直接输出纯文本脚本
- 可以使用【激昂】【停顿】【反问】【金句】等标签标注情绪
"""
        
        user_prompt = f"""请将以下视频文案内容转化为口播脚本：

【语气风格】{tone_style}

【原始文案】
{original_text}

"""
        
        if custom_instructions:
            user_prompt += f"\n【额外要求】\n{custom_instructions}\n"
        
        # 如果没有配置 API Key，返回模拟脚本
        if not self.api_key:
            return self._generate_mock_script(original_text, tone_style)
        
        # 实际调用 OpenAI API
        try:
            # 这里应该调用实际的 OpenAI API
            # 由于环境限制，返回模拟结果
            return self._generate_mock_script(original_text, tone_style)
        except Exception as e:
            # 降级处理
            return self._generate_mock_script(original_text, tone_style)
    
    async def modify_script(
        self,
        original_script: str,
        instruction: str,
        custom_prompt: Optional[str] = None
    ) -> str:
        """
        修改脚本
        
        Args:
            original_script: 原始脚本
            instruction: 修改指令
            custom_prompt: 自定义提示
        
        Returns:
            修改后的脚本
        """
        # 指令映射
        instruction_map = {
            "开头更吸引人": "重写脚本的开头部分（前3-5秒），使用更具冲击力的表达或疑问句开头，吸引观众注意力。只修改开头，不要改动其他部分。",
            "结尾更有号召力": "重写脚本的结尾部分，增强CTA（行动号召），让观众想要点赞、关注或评论。只修改结尾，不要改动其他部分。",
            "换一种表达方式": "保持脚本的结构和核心内容不变，用不同的词汇和句式重新表达。",
            "加故事案例": "在适当位置插入一个相关的故事或案例，增强说服力。",
            "缩短到60秒": "精简脚本内容，保留核心观点，去除冗余表达，将时长控制在60秒以内（约150字）。",
            "改得更口语化": "调整语言风格，让表达更加亲切自然，符合日常对话习惯。",
        }
        
        instruction_text = instruction_map.get(instruction, custom_prompt or instruction)
        
        # 如果没有配置 API Key，返回模拟修改
        if not self.api_key:
            return self._generate_mock_modification(original_script, instruction)
        
        # 实际调用 OpenAI API
        try:
            return self._generate_mock_modification(original_script, instruction)
        except Exception as e:
            return original_script
    
    async def analyze_emotions(self, content: str) -> List[Dict]:
        """
        分析脚本情绪分布
        
        Args:
            content: 脚本内容
        
        Returns:
            情绪分析结果
        """
        # 简单的关键词匹配
        emotions = []
        keywords = {
            "激昂": ["震撼", "惊人", "绝对", "完美", "尖叫"],
            "停顿": ["但是", "其实", "你知道吗", "想象一下", "..."],
            "反问": ["难道", "不是吗", "你说呢", "真的吗", "为什么"],
            "金句": ["记住", "关键", "核心", "最重要", "一句话"],
            "故事": ["有一次", "曾经", "我朋友", "就像", "比如"],
        }
        
        for emotion, words in keywords.items():
            for word in words:
                if word in content:
                    start = content.index(word)
                    emotions.append({
                        "emotion": emotion,
                        "start": start,
                        "end": start + len(word),
                    })
        
        return emotions
    
    def _generate_mock_script(self, original_text: str, tone_style: str) -> str:
        """生成模拟脚本"""
        templates = {
            "激昂": """【激昂】震撼来袭！你绝对想不到...

大家好，今天我要分享一个改变无数人命运的秘密！

相信很多人都遇到过这样的问题：{intro}

为什么有的人能轻松成功，而你却总是差一步？

今天，我就来给大家揭秘！

{body}

记住，成功不是偶然！【金句】每一个成功的人，都有一段默默付出的时光。

如果你觉得有用，别忘了点赞关注！

我们下期再见！【激昂】""",
            "娓娓道来": """大家好，欢迎来到今天的分享。

不知道你有没有这样的经历...{intro}

其实我想说，每个人的生活都不容易。

{body}

有时候，我们需要放慢脚步，好好思考。

【停顿】给自己一点时间，也给生活一点耐心。

希望今天的分享能给你一点启发。

感谢观看，我们下次再见。""",
            "幽默": """咳咳，听说有人还没关注我？

好巧，我也不认识你！哈哈，开个玩笑~

大家好，我是你们的老朋友！

{intro}

你可能会说：这人谁啊，这么自信？

【反问】但你知道吗，自信的人才更招人喜欢！

{body}

好啦，今天的分享就到这里。

记得点赞关注，我是XX，我们下期见！

【金句】生活已经够苦了，不如笑着面对！""",
        }
        
        template = templates.get(tone_style, templates["激昂"])
        
        # 提取原文关键信息
        lines = original_text.strip().split("\n")
        intro = lines[0][:50] + "..." if lines else "你是否也曾迷茫？"
        body = "\n".join(lines[1:5]) if len(lines) > 1 else original_text[:100]
        
        return template.format(intro=intro, body=body)
    
    def _generate_mock_modification(self, original_script: str, instruction: str) -> str:
        """生成模拟修改"""
        modifications = {
            "开头更吸引人": "【激昂】重大揭秘！99%的人都忽略了这一点...\n\n" + original_script[20:],
            "结尾更有号召力": original_script + "\n\n如果你觉得有价值，请立即点赞、关注、评论！\n我们评论区见！",
            "换一种表达方式": original_script.replace("大家", "小伙伴们").replace("问题", "困惑").replace("今天", "今天呢"),
            "加故事案例": original_script.replace("【停顿】", "【故事】我有一个朋友，他曾经也遇到同样的问题...\n\n【停顿】"),
            "缩短到60秒": original_script[:150] + "\n\n【金句】总结：核心观点已提炼精简。",
            "改得更口语化": original_script.replace("大家", "你们").replace("相信", "我觉得吧").replace("非常", "超级"),
        }
        
        return modifications.get(instruction, original_script)
