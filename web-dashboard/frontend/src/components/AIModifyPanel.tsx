import React, { useState, useCallback } from 'react'
import { Button, Input, Spin, message, Card } from 'antd'
import {
  ThunderboltOutlined,
  FlagOutlined,
  SwapOutlined,
  HeatMapOutlined,
  CompressOutlined,
  CommentOutlined,
  SendOutlined,
} from '@ant-design/icons'
import type { ScriptModifyInstruction } from '../api/script'
import { diffWords } from 'diff'

const { TextArea } = Input

interface AIModifyPanelProps {
  originalScript: string
  onModify: (instruction: ScriptModifyInstruction, customPrompt?: string) => Promise<string>
  onAccept: () => void
  onReject: () => void
  loading?: boolean
  modifiedScript?: string
}

/**
 * AI 修改面板
 * 提供多种预设修改选项和自定义修改功能
 */
const AIModifyPanel: React.FC<AIModifyPanelProps> = ({
  originalScript,
  onModify,
  onAccept,
  onReject,
  loading = false,
  modifiedScript = '',
}) => {
  const [customPrompt, setCustomPrompt] = useState('')
  const [hasModification, setHasModification] = useState(false)

  // 预设修改选项
  const presetOptions: { key: ScriptModifyInstruction; icon: React.ReactNode; title: string; description: string }[] = [
    {
      key: '开头更吸引人',
      icon: <ThunderboltOutlined />,
      title: '开头更吸引人',
      description: 'AI重写开头3秒钩子，抓住观众注意力',
    },
    {
      key: '结尾更有号召力',
      icon: <FlagOutlined />,
      title: '结尾更有号召力',
      description: '优化结尾CTA，提升互动和转化',
    },
    {
      key: '换一种表达方式',
      icon: <SwapOutlined />,
      title: '换一种表达',
      description: '保持结构不变，更换表达方式',
    },
    {
      key: '加故事案例',
      icon: <HeatMapOutlined />,
      title: '加故事案例',
      description: '插入相关故事或案例，增强说服力',
    },
    {
      key: '缩短到60秒',
      icon: <CompressOutlined />,
      title: '缩短到60秒',
      description: '精简内容，保持核心观点',
    },
    {
      key: '改得更口语化',
      icon: <CommentOutlined />,
      title: '改得更口语化',
      description: '调整语气，更亲切自然',
    },
  ]

  // 处理修改
  const handleModify = useCallback(async (instruction: ScriptModifyInstruction) => {
    setHasModification(true)
    await onModify(instruction)
  }, [onModify])

  // 处理自定义修改
  const handleCustomModify = useCallback(async () => {
    if (!customPrompt.trim()) {
      message.warning('请输入修改要求')
      return
    }
    setHasModification(true)
    await onModify('自定义', customPrompt)
  }, [customPrompt, onModify])

  // 计算差异
  const renderDiff = useCallback(() => {
    if (!modifiedScript) return null

    const differences = diffWords(originalScript, modifiedScript)
    return (
      <div className="mt-4 p-4 rounded-lg bg-bg-dark border border-border-dark">
        <div className="text-text-secondary text-sm mb-2">修改对比：</div>
        <div className="text-white leading-relaxed">
          {differences.map((part, index) => {
            const style = part.added
              ? { backgroundColor: 'rgba(74, 222, 128, 0.3)', color: '#4ADE80' }
              : part.removed
              ? { backgroundColor: 'rgba(255, 107, 53, 0.3)', color: '#FF6B35', textDecoration: 'line-through' }
              : {}
            return <span key={index} style={style}>{part.value}</span>
          })}
        </div>
      </div>
    )
  }, [originalScript, modifiedScript])

  return (
    <div className="space-y-4">
      {/* 预设修改选项 */}
      <div className="space-y-2">
        <h4 className="text-white font-medium">快速修改</h4>
        <div className="grid grid-cols-1 gap-2">
          {presetOptions.map((option) => (
            <Card
              key={option.key}
              size="small"
              className="!bg-bg-card border-border-dark cursor-pointer hover:border-primary transition-colors card-hover"
              onClick={() => handleModify(option.key)}
            >
              <div className="flex items-center gap-3">
                <div className="text-primary text-lg">
                  {option.icon}
                </div>
                <div>
                  <div className="text-white text-sm font-medium">{option.title}</div>
                  <div className="text-text-secondary text-xs">{option.description}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* 自定义修改 */}
      <div className="space-y-2">
        <h4 className="text-white font-medium">自定义修改</h4>
        <TextArea
          placeholder="输入你的修改要求，如：'让语气更激昂一些'、'加入一些网络热词'..."
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          rows={3}
          className="!bg-bg-dark !border-border-dark"
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleCustomModify}
          loading={loading}
          className="btn-gradient w-full"
        >
          发送修改指令
        </Button>
      </div>

      {/* 修改对比 */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <Spin tip="AI 正在思考中..." />
        </div>
      )}

      {hasModification && !loading && (
        <>
          {renderDiff()}

          {/* 接受/拒绝按钮 */}
          <div className="flex gap-3">
            <Button
              type="primary"
              icon={<CheckOutlined />}
              onClick={onAccept}
              className="flex-1 btn-gradient"
            >
              接受修改
            </Button>
            <Button
              danger
              icon={<CloseOutlined />}
              onClick={onReject}
              className="flex-1"
            >
              拒绝修改
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

// 图标组件
const CheckOutlined: React.FC = () => <span>✓</span>
const CloseOutlined: React.FC = () => <span>✕</span>

export default AIModifyPanel
