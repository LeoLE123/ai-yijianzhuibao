import React, { useState, useCallback } from 'react'
import { Card, Steps, Button, message, Result } from 'antd'
import { useNavigate } from 'react-router-dom'
import {
  LinkOutlined,
  CheckCircleOutlined,
  EditOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons'
import LinkInput from '../components/LinkInput'
import PlatformTag from '../components/PlatformTag'
import { useVideoParse } from '../hooks/useVideoParse'
import { useScriptStore, useParseStore } from '../store/useStore'
import { generateScript } from '../api/script'

/**
 * 链接解析页面
 * 核心入口：粘贴链接 → 解析文案 → 自动生成脚本
 */
const LinkParse: React.FC = () => {
  const navigate = useNavigate()
  const { parseUrl, submitManual, parseLoading, currentParseResult } = useVideoParse()
  const { setCurrentScript, setScriptContent, setScriptLoading } = useScriptStore()
  const { manualMode } = useParseStore()

  const [currentStep, setCurrentStep] = useState(0)
  const [autoGenerate, setAutoGenerate] = useState(true)

  // 处理链接解析
  const handleParse = useCallback(async (url: string) => {
    const result = await parseUrl(url)
    if (result) {
      setCurrentStep(1)
      
      // 如果开启自动生成脚本
      if (autoGenerate) {
        await generateScriptDirectly(result.id)
      }
    }
  }, [parseUrl, autoGenerate])

  // 处理手动提交
  const handleManualSubmit = useCallback(async (platform: string, text: string, title?: string) => {
    const result = await submitManual(platform as any, text, title)
    if (result) {
      setCurrentStep(1)
      
      if (autoGenerate) {
        await generateScriptDirectly(result.id)
      }
    }
  }, [submitManual, autoGenerate])

  // 直接生成脚本
  const generateScriptDirectly = async (parseResultId: string) => {
    setScriptLoading(true)
    try {
      const script = await generateScript({ parse_result_id: parseResultId })
      setCurrentScript(script)
      setCurrentStep(2)
      message.success('脚本生成成功！')
      navigate('/script')
    } catch (error: any) {
      message.error(error?.response?.data?.detail || '脚本生成失败')
      // 即使生成失败，也跳转到脚本编辑页手动编辑
      setCurrentStep(2)
      navigate('/script')
    } finally {
      setScriptLoading(false)
    }
  }

  // 跳过自动生成
  const handleSkip = () => {
    setCurrentStep(2)
    navigate('/script')
  }

  // 步骤配置
  const steps = [
    {
      title: '粘贴链接',
      description: '输入短视频链接',
      icon: <LinkOutlined />,
    },
    {
      title: '解析文案',
      description: '提取视频内容',
      icon: <EditOutlined />,
    },
    {
      title: '生成脚本',
      description: 'AI创作脚本',
      icon: <EditOutlined />,
    },
  ]

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 步骤指示器 */}
      <Card className="!bg-bg-card border-border-dark">
        <Steps
          current={currentStep}
          items={steps}
        />
      </Card>

      {/* 自动生成开关 */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="autoGenerate"
            checked={autoGenerate}
            onChange={(e) => setAutoGenerate(e.target.checked)}
            className="w-4 h-4 accent-primary"
          />
          <label htmlFor="autoGenerate" className="text-text-secondary cursor-pointer">
            解析成功后自动生成脚本
          </label>
        </div>
        {currentStep >= 1 && (
          <Button onClick={handleSkip} className="!text-primary">
            跳过自动生成
          </Button>
        )}
      </div>

      {/* 链接输入区域 */}
      <Card className="!bg-bg-card border-border-dark">
        <div className="text-center mb-6">
          <h2 className="text-xl font-bold text-white mb-2">
            {currentStep === 0 && '🎬 粘贴短视频链接'}
            {currentStep >= 1 && '✅ 链接解析成功'}
          </h2>
          <p className="text-text-secondary">
            {currentStep === 0 && '支持抖音、小红书、快手、视频号等平台'}
            {currentStep === 1 && '正在为你生成爆款口播脚本...'}
            {currentStep >= 2 && '脚本已生成，点击下方按钮开始编辑'}
          </p>
        </div>

        {/* 解析结果预览 */}
        {currentParseResult && (
          <Card className="!bg-bg-dark border-border-dark mb-6">
            <div className="flex items-start gap-4">
              {/* 视频封面 */}
              <div
                className="w-24 h-32 rounded-lg bg-cover bg-center flex-shrink-0"
                style={{ backgroundImage: currentParseResult.video_cover ? `url(${currentParseResult.video_cover})` : undefined }}
              >
                {!currentParseResult.video_cover && (
                  <div className="w-full h-full flex items-center justify-center bg-primary/20 rounded-lg">
                    <span className="text-3xl">🎬</span>
                  </div>
                )}
              </div>

              {/* 视频信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <PlatformTag platform={currentParseResult.platform} />
                  {currentParseResult.author_name && (
                    <span className="text-text-secondary text-sm">
                      @{currentParseResult.author_name}
                    </span>
                  )}
                </div>
                <h4 className="text-white font-medium mb-2 line-clamp-2">
                  {currentParseResult.video_title || '视频内容'}
                </h4>
                {currentParseResult.extracted_text && (
                  <p className="text-text-secondary text-sm line-clamp-3">
                    {currentParseResult.extracted_text.slice(0, 200)}...
                  </p>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* 输入区域 */}
        {currentStep === 0 && (
          <LinkInput
            onParse={handleParse}
            onManualSubmit={handleManualSubmit}
            loading={parseLoading}
          />
        )}

        {/* 操作按钮 */}
        {currentStep >= 1 && (
          <div className="flex gap-4">
            <Button
              type="primary"
              size="large"
              icon={<EditOutlined />}
              onClick={() => navigate('/script')}
              className="flex-1 btn-gradient h-12"
            >
              {autoGenerate ? '查看生成的脚本' : '开始编辑脚本'}
            </Button>
            <Button
              size="large"
              icon={<ArrowRightOutlined />}
              onClick={() => navigate('/voice')}
              className="flex-1 !bg-bg-dark !border-border-dark h-12"
            >
              继续配音
            </Button>
          </div>
        )}
      </Card>

      {/* 解析说明 */}
      <Card className="!bg-bg-card border-border-dark">
        <h3 className="text-white font-medium mb-4">📖 解析说明</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-bg-dark border border-border-dark">
            <h4 className="text-primary text-sm font-medium mb-2">支持的平台</h4>
            <ul className="text-text-secondary text-sm space-y-1">
              <li>• 抖音 / TikTok</li>
              <li>• 小红书</li>
              <li>• 快手</li>
              <li>• 视频号</li>
            </ul>
          </div>
          <div className="p-4 rounded-lg bg-bg-dark border border-border-dark">
            <h4 className="text-accent text-sm font-medium mb-2">解析失败怎么办？</h4>
            <ul className="text-text-secondary text-sm space-y-1">
              <li>• 点击"手动粘贴"标签页</li>
              <li>• 复制视频文案内容</li>
              <li>• 选择对应平台并提交</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default LinkParse
