import React, { useState, useCallback, useEffect } from 'react'
import { Card, Row, Col, Button, Empty, message, Select, Switch, Tabs } from 'antd'
import {
  PlayCircleOutlined,
  DownloadOutlined,
  CopyOutlined,
  RedoOutlined,
  ShareAltOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import VideoPlayer from '../components/VideoPlayer'
import VideoProgress from '../components/ProgressSteps'
import { useVideoStore, useVoiceStore, useScriptStore } from '../store/useStore'
import { generateVideo, getVideoTask, SUBTITLE_STYLES, SubtitleStyle } from '../api/video'

const { Option } = Select

/**
 * 视频预览页面
 * 查看生成结果、调整参数、下载视频
 */
const VideoPreview: React.FC = () => {
  const navigate = useNavigate()
  const {
    currentVideoTaskId,
    videoStatus,
    progress,
    currentStep,
    videoUrl,
    thumbnailUrl,
    subtitleStyle,
    addEffects,
    addEmoticons,
    setVideoTask,
    setVideoStatus,
    setProgress,
    setCurrentStep,
    setVideoUrl,
    setThumbnailUrl,
    setSubtitleStyle,
    setAddEffects,
    setAddEmoticons,
    reset: resetVideoState,
  } = useVideoStore()

  const { currentTtsId } = useVoiceStore()
  const { currentScript } = useScriptStore()

  const [generating, setGenerating] = useState(false)
  const [copied, setCopied] = useState(false)

  // 轮询获取进度
  useEffect(() => {
    if (!currentVideoTaskId || videoStatus === 'completed' || videoStatus === 'failed') {
      return
    }

    const pollProgress = async () => {
      try {
        const task = await getVideoTask(currentVideoTaskId)
        setVideoStatus(task.status)
        setProgress(task.progress)
        setCurrentStep(task.current_step)
        
        if (task.status === 'completed') {
          setVideoUrl(task.video_url || null)
          setThumbnailUrl(task.thumbnail_url || null)
          message.success('视频生成完成！')
        } else if (task.status === 'failed') {
          message.error(`生成失败: ${task.error_message || '未知错误'}`)
        }
      } catch (error) {
        console.error('获取进度失败', error)
      }
    }

    // 立即执行一次
    pollProgress()

    // 每2秒轮询
    const interval = setInterval(pollProgress, 2000)

    return () => clearInterval(interval)
  }, [currentVideoTaskId, videoStatus, setVideoStatus, setProgress, setCurrentStep, setVideoUrl, setThumbnailUrl])

  // 生成视频
  const handleGenerate = useCallback(async () => {
    if (!currentScript || !currentTtsId) {
      message.warning('请先完成脚本和配音')
      navigate('/voice')
      return
    }

    setGenerating(true)
    try {
      const task = await generateVideo({
        tts_id: currentTtsId,
        script_id: currentScript.id,
        subtitle_style: subtitleStyle,
        add_effects: addEffects,
        add_emoticons: addEmoticons,
      })
      
      setVideoTask(task.id)
      setVideoStatus(task.status)
      setProgress(task.progress)
      setCurrentStep(task.current_step)
      
      message.info('视频生成中，请稍候...')
    } catch (error: any) {
      message.error(error?.response?.data?.detail || '生成失败')
      setVideoStatus('failed')
    } finally {
      setGenerating(false)
    }
  }, [currentScript, currentTtsId, subtitleStyle, addEffects, addEmoticons, navigate, setVideoTask, setVideoStatus, setProgress, setCurrentStep])

  // 重新生成
  const handleRedo = useCallback(() => {
    resetVideoState()
    handleGenerate()
  }, [resetVideoState, handleGenerate])

  // 下载视频
  const handleDownload = useCallback(() => {
    if (!videoUrl) {
      message.warning('暂无视频可下载')
      return
    }

    const link = document.createElement('a')
    link.href = videoUrl
    link.download = `AI一键追爆_${Date.now()}.mp4`
    link.click()
    message.success('开始下载')
  }, [videoUrl])

  // 复制发布文案
  const handleCopy = useCallback(() => {
    const shareText = `🔥 短视频文案创作神器 | AI一键追爆
    
✨ 自动提取视频精华
✍️ AI生成爆款脚本
🎙️ 多样音色配音
🎬 一键合成视频

立即体验：https://ai-quick-hit.com

#AI一键追爆 #短视频创作 #AI工具`

    navigator.clipboard.writeText(shareText).then(() => {
      setCopied(true)
      message.success('文案已复制到剪贴板')
      setTimeout(() => setCopied(false), 2000)
    })
  }, [])

  // 分享
  const handleShare = useCallback(() => {
    const shareText = `🔥 短视频文案创作神器 | AI一键追爆\n\n✨ 自动提取视频精华\n✍️ AI生成爆款脚本\n🎙️ 多样音色配音\n🎬 一键合成视频`
    
    if (navigator.share) {
      navigator.share({
        title: 'AI一键追爆',
        text: shareText,
        url: window.location.href,
      })
    } else {
      handleCopy()
    }
  }, [handleCopy])

  // 没有任何数据时的提示
  if (!currentScript) {
    return (
      <Card className="!bg-bg-card border-border-dark">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div className="text-text-secondary">
              <p>还没有创作内容</p>
              <p>请从链接解析开始完整流程</p>
            </div>
          }
        >
          <Button type="primary" onClick={() => navigate('/parse')} className="btn-gradient">
            开始创作
          </Button>
        </Empty>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 进度指示 */}
      <VideoProgress
        currentStep={currentStep}
        progress={progress}
        status={videoStatus}
        onRedo={handleRedo}
        onDownload={handleDownload}
        onShare={handleShare}
      />

      {/* 视频播放器 */}
      <Row gutter={16}>
        <Col xs={24} lg={16}>
          <VideoPlayer
            videoUrl={videoUrl}
            thumbnailUrl={thumbnailUrl}
            loading={generating || videoStatus === 'processing'}
            onRetry={handleRedo}
          />
        </Col>

        {/* 参数调整 */}
        <Col xs={24} lg={8}>
          <Card className="!bg-bg-card border-border-dark h-full">
            <h3 className="text-white font-medium mb-4">🎨 视频参数</h3>

            <div className="space-y-4">
              {/* 字幕样式 */}
              <div>
                <label className="text-text-secondary text-sm mb-2 block">字幕样式</label>
                <Select
                  value={subtitleStyle}
                  onChange={setSubtitleStyle}
                  className="w-full"
                  disabled={videoStatus === 'processing'}
                >
                  {SUBTITLE_STYLES.map((style) => (
                    <Option key={style.value} value={style.value}>
                      {style.name}
                    </Option>
                  ))}
                </Select>
              </div>

              {/* 特效开关 */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-bg-dark">
                <span className="text-white">✨ 添加转场特效</span>
                <Switch
                  checked={addEffects}
                  onChange={setAddEffects}
                  disabled={videoStatus === 'processing'}
                />
              </div>

              {/* 表情包开关 */}
              <div className="flex items-center justify-between p-3 rounded-lg bg-bg-dark">
                <span className="text-white">🎭 添加表情包</span>
                <Switch
                  checked={addEmoticons}
                  onChange={setAddEmoticons}
                  disabled={videoStatus === 'processing'}
                />
              </div>
            </div>

            {/* 生成按钮 */}
            <div className="mt-6 space-y-3">
              <Button
                type="primary"
                size="large"
                icon={<PlayCircleOutlined />}
                onClick={handleGenerate}
                loading={generating || videoStatus === 'processing'}
                className="w-full btn-gradient h-12"
              >
                {videoStatus === 'processing' ? '生成中...' : '重新生成视频'}
              </Button>

              {videoStatus === 'completed' && (
                <>
                  <Button
                    size="large"
                    icon={<DownloadOutlined />}
                    onClick={handleDownload}
                    className="w-full !bg-bg-dark !border-border-dark h-12"
                  >
                    下载视频
                  </Button>
                  <Button
                    size="large"
                    icon={<CopyOutlined />}
                    onClick={handleCopy}
                    className="w-full !bg-bg-dark !border-border-dark h-12"
                  >
                    {copied ? '已复制！' : '复制发布文案'}
                  </Button>
                </>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      {/* 字幕样式预览 */}
      <Card className="!bg-bg-card border-border-dark">
        <h3 className="text-white font-medium mb-4">📝 字幕样式预览</h3>
        <Row gutter={[16, 16]}>
          {SUBTITLE_STYLES.map((style) => (
            <Col xs={12} sm={6} key={style.value}>
              <div
                className={`
                  p-4 rounded-lg cursor-pointer transition-all text-center
                  ${subtitleStyle === style.value 
                    ? 'bg-primary/20 border border-primary' 
                    : 'bg-bg-dark border border-border-dark hover:border-primary/50'}
                `}
                onClick={() => setSubtitleStyle(style.value)}
              >
                <div className={`
                  mb-2 text-lg font-bold
                  ${style.value === 'handwriting' ? 'font-hanyi-handwriting' : ''}
                  ${style.value === 'variety' ? 'text-accent' : ''}
                  ${style.value === 'minimal' ? 'text-white' : ''}
                  ${style.value === 'modern' ? 'text-primary' : ''}
                `}>
                  示例文字
                </div>
                <div className="text-text-secondary text-xs">{style.name}</div>
              </div>
            </Col>
          ))}
        </Row>
      </Card>

      {/* 操作指南 */}
      <Card className="!bg-bg-card border-border-dark">
        <h3 className="text-white font-medium mb-4">📖 使用指南</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-bg-dark">
            <div className="text-primary font-bold mb-1">1. 链接解析</div>
            <div className="text-text-secondary text-xs">
              粘贴短视频链接，AI自动提取文案
            </div>
          </div>
          <div className="p-3 rounded-lg bg-bg-dark">
            <div className="text-accent font-bold mb-1">2. 脚本编辑</div>
            <div className="text-text-secondary text-xs">
              AI辅助修改，打造爆款脚本
            </div>
          </div>
          <div className="p-3 rounded-lg bg-bg-dark">
            <div className="text-green-500 font-bold mb-1">3. 配音选择</div>
            <div className="text-text-secondary text-xs">
              选择音色和背景音乐
            </div>
          </div>
          <div className="p-3 rounded-lg bg-bg-dark">
            <div className="text-yellow-500 font-bold mb-1">4. 视频预览</div>
            <div className="text-text-secondary text-xs">
              调整参数，下载成品
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default VideoPreview
