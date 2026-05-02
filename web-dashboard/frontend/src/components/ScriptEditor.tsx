import React, { useState, useCallback, useMemo, useEffect } from 'react'
import { Input, Button, Tag, Tooltip, message } from 'antd'
import {
  ThunderboltOutlined,
  EditOutlined,
  HistoryOutlined,
  CheckOutlined,
  CloseOutlined,
} from '@ant-design/icons'
import type { EmotionTag, ScriptModifyInstruction } from '../api/script'

const { TextArea } = Input

// 情绪标注配置
const emotionConfig: Record<EmotionTag, { color: string; bgColor: string; description: string }> = {
  '激昂': { color: '#FF6B35', bgColor: 'rgba(255, 107, 53, 0.2)', description: '情绪高涨、充满能量' },
  '停顿': { color: '#38BDF8', bgColor: 'rgba(56, 189, 248, 0.2)', description: '留白、思考' },
  '反问': { color: '#4ADE80', bgColor: 'rgba(74, 222, 128, 0.2)', description: '引发思考' },
  '金句': { color: '#FBBF24', bgColor: 'rgba(251, 191, 36, 0.2)', description: '精华、亮点' },
  '故事': { color: '#C084FC', bgColor: 'rgba(192, 132, 252, 0.2)', description: '讲故事' },
  '普通': { color: '#A0A0B2', bgColor: 'transparent', description: '普通叙述' },
}

/**
 * 富文本脚本编辑器
 * 支持情绪标注高亮
 */
interface ScriptEditorProps {
  value: string
  onChange: (value: string) => void
  onSave?: () => void
  readOnly?: boolean
  placeholder?: string
  showWordCount?: boolean
  estimatedDuration?: number
}

const ScriptEditor: React.FC<ScriptEditorProps> = ({
  value,
  onChange,
  onSave,
  readOnly = false,
  placeholder = '在这里输入或编辑脚本内容...',
  showWordCount = true,
  estimatedDuration = 0,
}) => {
  const [isEditing, setIsEditing] = useState(!readOnly)

  // 计算字数和时长
  const stats = useMemo(() => {
    const wordCount = value.replace(/\s/g, '').length
    const duration = Math.ceil(wordCount / 5) // 约5字/秒
    return { wordCount, duration }
  }, [value])

  // 处理输入变化
  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value)
  }, [onChange])

  // 插入情绪标注
  const insertEmotion = useCallback((emotion: EmotionTag) => {
    const newValue = value + `[${emotion}]`
    onChange(newValue)
    message.success(`已添加【${emotion}】标注`)
  }, [value, onChange])

  return (
    <div className="space-y-4">
      {/* 工具栏 */}
      {!readOnly && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-bg-card border border-border-dark">
          {/* 情绪标注按钮 */}
          <div className="flex items-center gap-2">
            <span className="text-text-secondary text-sm">情绪标注：</span>
            <div className="flex flex-wrap gap-1">
              {(Object.keys(emotionConfig) as EmotionTag[]).map((emotion) => {
                if (emotion === '普通') return null
                const config = emotionConfig[emotion]
                return (
                  <Tooltip key={emotion} title={config.description}>
                    <Tag
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      style={{
                        background: config.bgColor,
                        borderColor: config.color,
                        color: config.color,
                      }}
                      onClick={() => insertEmotion(emotion)}
                    >
                      {emotion}
                    </Tag>
                  </Tooltip>
                )
              })}
            </div>
          </div>

          {/* 保存按钮 */}
          {onSave && (
            <Button
              type="primary"
              icon={<CheckOutlined />}
              onClick={onSave}
              className="btn-gradient"
            >
              保存
            </Button>
          )}
        </div>
      )}

      {/* 编辑器 */}
      <div className="relative">
        <TextArea
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          readOnly={readOnly}
          autoSize={{ minRows: 12, maxRows: 30 }}
          className={`
            script-editor resize-none
            ${readOnly ? 'cursor-default' : 'cursor-text'}
          `}
        />

        {/* 渐变边框效果 */}
        {isEditing && !readOnly && (
          <div className="absolute inset-0 rounded-xl border-2 border-transparent gradient-border pointer-events-none" />
        )}
      </div>

      {/* 统计信息 */}
      {showWordCount && (
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            <span className="text-text-secondary">
              <EditOutlined className="mr-1" />
              {stats.wordCount} 字
            </span>
            <span className="text-text-secondary">
              <HistoryOutlined className="mr-1" />
              预估时长 {stats.duration} 秒
            </span>
          </div>

          {/* 时长提示 */}
          {stats.duration > 60 && (
            <span className="text-accent">
              <ThunderboltOutlined className="mr-1" />
              视频稍长，建议精简
            </span>
          )}
        </div>
      )}

      {/* 情绪图例 */}
      <div className="p-3 rounded-lg bg-bg-card border border-border-dark">
        <span className="text-text-secondary text-sm">情绪标注说明：</span>
        <div className="flex flex-wrap gap-3 mt-2">
          {(Object.keys(emotionConfig) as EmotionTag[]).map((emotion) => {
            if (emotion === '普通') return null
            const config = emotionConfig[emotion]
            return (
              <span
                key={emotion}
                className="text-xs"
                style={{ color: config.color }}
              >
                【{emotion}】{config.description}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default ScriptEditor
