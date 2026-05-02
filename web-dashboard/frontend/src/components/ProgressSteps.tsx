import React, { useState } from 'react'
import { Card, Progress, Steps, Button, Space } from 'antd'
import {
  CheckCircleOutlined,
  LoadingOutlined,
  LinkOutlined,
  EditOutlined,
  AudioOutlined,
  VideoCameraOutlined,
  RedoOutlined,
  DownloadOutlined,
  ShareAltOutlined,
} from '@ant-design/icons'

// 步骤配置
const STEPS = [
  { title: '解析文案', key: 'parse', icon: <LinkOutlined /> },
  { title: '生成脚本', key: 'script', icon: <EditOutlined /> },
  { title: '生成配音', key: 'tts', icon: <AudioOutlined /> },
  { title: '合成视频', key: 'video', icon: <VideoCameraOutlined /> },
]

interface VideoProgressProps {
  currentStep: string
  progress: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  onRedo?: () => void
  onDownload?: () => void
  onShare?: () => void
}

/**
 * 生成进度步骤条
 * 展示视频生成的整体进度
 */
const VideoProgress: React.FC<VideoProgressProps> = ({
  currentStep,
  progress,
  status,
  onRedo,
  onDownload,
  onShare,
}) => {
  // 计算当前步骤索引
  const getCurrentIndex = () => {
    if (status === 'completed') return STEPS.length
    if (status === 'failed') return -1
    const index = STEPS.findIndex((s) => s.key === currentStep)
    return index >= 0 ? index : 0
  }

  const currentIndex = getCurrentIndex()
  const isProcessing = status === 'processing'
  const isCompleted = status === 'completed'
  const isFailed = status === 'failed'

  return (
    <Card className="!bg-bg-card border-border-dark">
      {/* 步骤条 */}
      <Steps
        current={currentIndex}
        size="small"
        className="mb-6"
        items={STEPS.map((step, index) => ({
          title: step.title,
          icon: isProcessing && index === currentIndex ? (
            <LoadingOutlined className="text-primary" />
          ) : isCompleted || index < currentIndex ? (
            <CheckCircleOutlined className="text-green-500" />
          ) : (
            step.icon
          ),
          status: isFailed ? 'error' : isCompleted || index < currentIndex ? 'finish' : index === currentIndex ? 'process' : 'wait',
        }))}
      />

      {/* 进度条 */}
      {isProcessing && (
        <div className="mb-6">
          <Progress
            percent={progress}
            status="active"
            strokeColor={{
              '0%': '#7C5CFC',
              '100%': '#FF6B35',
            }}
            trailColor="#2A2A3E"
            format={(percent) => `${percent}%`}
          />
          <p className="text-text-secondary text-sm text-center mt-2">
            正在{STEPS[currentIndex]?.title || '处理'}中，请稍候...
          </p>
        </div>
      )}

      {/* 完成状态操作 */}
      {isCompleted && (
        <div className="text-center py-4">
          <div className="text-green-500 text-4xl mb-2">
            <CheckCircleOutlined />
          </div>
          <h3 className="text-white text-lg mb-4">视频生成完成！</h3>
          <Space size="middle">
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={onDownload}
              className="btn-gradient"
            >
              下载视频
            </Button>
            <Button
              icon={<ShareAltOutlined />}
              onClick={onShare}
              className="!bg-bg-dark !border-border-dark"
            >
              分享文案
            </Button>
            <Button
              icon={<RedoOutlined />}
              onClick={onRedo}
              className="!bg-bg-dark !border-border-dark"
            >
              重新生成
            </Button>
          </Space>
        </div>
      )}

      {/* 失败状态 */}
      {isFailed && (
        <div className="text-center py-4">
          <div className="text-red-500 text-4xl mb-2">😢</div>
          <h3 className="text-white text-lg mb-2">生成失败</h3>
          <p className="text-text-secondary text-sm mb-4">
            抱歉，视频生成过程中遇到了问题
          </p>
          <Button
            type="primary"
            icon={<RedoOutlined />}
            onClick={onRedo}
            className="btn-gradient"
          >
            重新生成
          </Button>
        </div>
      )}
    </Card>
  )
}

export default VideoProgress
