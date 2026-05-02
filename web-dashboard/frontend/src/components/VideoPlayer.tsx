import React, { useState, useRef } from 'react'
import { Card, Button, Empty, Spin } from 'antd'
import { PlayCircleOutlined, PauseCircleOutlined, RedoOutlined } from '@ant-design/icons'

interface VideoPlayerProps {
  videoUrl?: string | null
  thumbnailUrl?: string | null
  loading?: boolean
  onRetry?: () => void
}

/**
 * 视频播放器组件
 * 支持播放/暂停、封面显示、加载状态
 */
const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  thumbnailUrl,
  loading = false,
  onRetry,
}) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const videoRef = useRef<HTMLVideoElement>(null)

  // 播放/暂停
  const togglePlay = () => {
    if (!videoRef.current) return

    if (isPlaying) {
      videoRef.current.pause()
    } else {
      videoRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  // 时间更新
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime)
    }
  }

  // 元数据加载
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration)
    }
  }

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // 进度点击
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return

    const rect = e.currentTarget.getBoundingClientRect()
    const pos = (e.clientX - rect.left) / rect.width
    videoRef.current.currentTime = pos * duration
  }

  // 加载状态
  if (loading) {
    return (
      <Card className="!bg-bg-card border-border-dark">
        <div className="aspect-video flex items-center justify-center bg-bg-dark rounded-lg">
          <Spin size="large" tip="视频加载中..." />
        </div>
      </Card>
    )
  }

  // 无视频
  if (!videoUrl) {
    return (
      <Card className="!bg-bg-card border-border-dark">
        <div className="aspect-video flex items-center justify-center bg-bg-dark rounded-lg">
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <span className="text-text-secondary">
                暂无视频，请先生成视频
              </span>
            }
          >
            {onRetry && (
              <Button
                type="primary"
                icon={<RedoOutlined />}
                onClick={onRetry}
                className="btn-gradient"
              >
                重新生成
              </Button>
            )}
          </Empty>
        </div>
      </Card>
    )
  }

  return (
    <Card className="!bg-bg-card border-border-dark overflow-hidden">
      {/* 视频容器 */}
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden group">
        {/* 视频元素 */}
        <video
          ref={videoRef}
          src={videoUrl}
          poster={thumbnailUrl || undefined}
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => setIsPlaying(false)}
          onClick={togglePlay}
        />

        {/* 封面图 */}
        {!isPlaying && thumbnailUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${thumbnailUrl})` }}
          >
            {/* 遮罩 */}
            <div className="absolute inset-0 bg-black/30" />
          </div>
        )}

        {/* 播放按钮 */}
        <div
          className={`
            absolute inset-0 flex items-center justify-center
            transition-opacity duration-300
            ${isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}
          `}
        >
          <button
            onClick={togglePlay}
            className={`
              w-20 h-20 rounded-full flex items-center justify-center
              transition-transform duration-200 hover:scale-110
              ${isPlaying ? 'bg-white/20 backdrop-blur-sm' : 'bg-primary/80'}
            `}
          >
            {isPlaying ? (
              <PauseCircleOutlined className="text-white text-4xl" />
            ) : (
              <PlayCircleOutlined className="text-white text-4xl" />
            )}
          </button>
        </div>

        {/* 进度条 */}
        <div
          className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 cursor-pointer"
          onClick={handleProgressClick}
        >
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${(currentTime / duration) * 100}%` }}
          />
        </div>
      </div>

      {/* 时间显示 */}
      <div className="flex justify-between text-text-secondary text-sm mt-2 px-1">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </Card>
  )
}

export default VideoPlayer
