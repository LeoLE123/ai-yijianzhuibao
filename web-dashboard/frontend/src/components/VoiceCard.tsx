import React from 'react'
import { Card, Tag, Button, Tooltip } from 'antd'
import { PlayCircleOutlined, PauseCircleOutlined, CheckOutlined } from '@ant-design/icons'
import type { Voice } from '../api/tts'

interface VoiceCardProps {
  voice: Voice
  isSelected?: boolean
  onSelect?: () => void
  onPreview?: () => void
  previewing?: boolean
}

/**
 * 配音风格卡片组件
 * 展示音色选项，支持试听
 */
const VoiceCard: React.FC<VoiceCardProps> = ({
  voice,
  isSelected = false,
  onSelect,
  onPreview,
  previewing = false,
}) => {
  const isMale = voice.gender === 'male'

  return (
    <Card
      className={`
        !bg-bg-card border transition-all duration-300 cursor-pointer
        ${isSelected ? '!border-primary shadow-lg shadow-primary/20' : '!border-border-dark hover:!border-primary/50'}
      `}
      onClick={onSelect}
    >
      <div className="flex items-start gap-4">
        {/* 头像/图标 */}
        <div
          className={`
            w-12 h-12 rounded-full flex items-center justify-center text-2xl
            ${isMale ? 'bg-blue-500/20 text-blue-400' : 'bg-pink-500/20 text-pink-400'}
          `}
        >
          {isMale ? '🎤' : '🎀'}
        </div>

        {/* 信息 */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-white font-medium m-0">{voice.name}</h4>
            {isSelected && (
              <Tag color="purple" className="m-0">
                已选择
              </Tag>
            )}
          </div>

          <p className="text-text-secondary text-sm m-0 mb-2">
            {voice.description}
          </p>

          {/* 标签 */}
          <div className="flex flex-wrap gap-1 mb-3">
            {voice.tags.map((tag) => (
              <Tag key={tag} className="!bg-bg-dark !border-border-dark !text-text-secondary !text-xs m-0">
                {tag}
              </Tag>
            ))}
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-2">
            <Button
              size="small"
              icon={previewing ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
              onClick={(e) => {
                e.stopPropagation()
                onPreview?.()
              }}
              disabled={previewing}
              className={previewing ? '' : '!text-primary'}
            >
              {previewing ? '暂停' : '试听5秒'}
            </Button>

            <Tooltip title="选择此音色">
              <Button
                size="small"
                type={isSelected ? 'default' : 'primary'}
                icon={<CheckOutlined />}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelect?.()
                }}
                className={isSelected ? '' : 'btn-gradient'}
              >
                {isSelected ? '已选' : '选择'}
              </Button>
            </Tooltip>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default VoiceCard
