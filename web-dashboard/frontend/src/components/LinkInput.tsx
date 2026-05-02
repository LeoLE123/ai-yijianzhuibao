import React, { useState, useCallback } from 'react'
import { Input, Button, Card, Spin, message, Tabs, Empty } from 'antd'
import { LinkOutlined, VideoCameraOutlined, EditOutlined } from '@ant-design/icons'
import PlatformTag from './PlatformTag'
import { detectPlatform, Platform } from '../api/video-parse'

const { TextArea } = Input

interface LinkInputProps {
  onParse: (url: string) => Promise<void>
  onManualSubmit?: (platform: Platform, text: string, title?: string) => Promise<void>
  loading?: boolean
  initialUrl?: string
}

/**
 * 链接输入组件
 * 支持多平台视频链接解析，也支持手动粘贴文案
 */
const LinkInput: React.FC<LinkInputProps> = ({
  onParse,
  onManualSubmit,
  loading = false,
  initialUrl = '',
}) => {
  const [url, setUrl] = useState(initialUrl)
  const [manualText, setManualText] = useState('')
  const [manualTitle, setManualTitle] = useState('')
  const [activeTab, setActiveTab] = useState('link')

  // 识别到的平台
  const detectedPlatform = url ? detectPlatform(url) : null

  // 处理链接解析
  const handleParse = useCallback(async () => {
    if (!url.trim()) {
      message.warning('请输入视频链接')
      return
    }
    await onParse(url)
  }, [url, onParse])

  // 处理回车键
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleParse()
    }
  }, [handleParse])

  // 处理手动提交
  const handleManualSubmit = useCallback(async () => {
    if (!manualText.trim()) {
      message.warning('请输入视频文案内容')
      return
    }
    if (onManualSubmit) {
      await onManualSubmit(detectedPlatform === 'unknown' ? 'douyin' : detectedPlatform, manualText, manualTitle || undefined)
    }
  }, [manualText, manualTitle, detectedPlatform, onManualSubmit])

  // 支持的平台列表
  const supportedPlatforms = [
    { platform: 'douyin' as Platform, name: '抖音', example: 'v.douyin.com/xxx' },
    { platform: 'xiaohongshu' as Platform, name: '小红书', example: 'xhslink.com/xxx' },
    { platform: 'kuaishou' as Platform, name: '快手', example: 'v.kuaishou.com/xxx' },
    { platform: 'shipinhao' as Platform, name: '视频号', example: 'channels.weixin.qq.com/xxx' },
  ]

  return (
    <div className="space-y-6">
      {/* 链接输入区域 */}
      <Card className="!bg-bg-card border-border-dark">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'link',
              label: (
                <span className="flex items-center gap-2">
                  <LinkOutlined />
                  链接解析
                </span>
              ),
              children: (
                <div className="space-y-4">
                  {/* 输入框 */}
                  <div className="relative">
                    <Input
                      size="large"
                      placeholder="粘贴抖音、小红书、快手或视频号链接..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      onKeyPress={handleKeyPress}
                      prefix={<LinkOutlined className="text-text-secondary" />}
                      suffix={
                        detectedPlatform && (
                          <PlatformTag platform={detectedPlatform} size="small" />
                        )
                      }
                      disabled={loading}
                      className="!bg-bg-dark !border-border-dark"
                    />
                  </div>

                  {/* 快捷平台入口 */}
                  <div className="flex flex-wrap gap-2">
                    {supportedPlatforms.map(({ platform, name, example }) => (
                      <Button
                        key={platform}
                        type="text"
                        size="small"
                        onClick={() => message.info(`请粘贴${name}视频链接：${example}`)}
                        className="text-text-secondary hover:text-white"
                      >
                        {name}
                      </Button>
                    ))}
                  </div>

                  {/* 解析按钮 */}
                  <Button
                    type="primary"
                    size="large"
                    icon={<VideoCameraOutlined />}
                    onClick={handleParse}
                    loading={loading}
                    className="btn-gradient w-full h-12 text-base font-medium"
                  >
                    {loading ? '解析中...' : '解析文案'}
                  </Button>

                  {/* 提示信息 */}
                  <p className="text-text-secondary text-sm text-center">
                    解析成功后，将自动跳转到脚本编辑页面
                  </p>
                </div>
              ),
            },
            {
              key: 'manual',
              label: (
                <span className="flex items-center gap-2">
                  <EditOutlined />
                  手动粘贴
                </span>
              ),
              children: (
                <div className="space-y-4">
                  {/* 平台选择 */}
                  <div>
                    <label className="text-text-secondary text-sm mb-2 block">选择平台</label>
                    <div className="flex flex-wrap gap-2">
                      {supportedPlatforms.map(({ platform, name }) => (
                        <Button
                          key={platform}
                          type={detectedPlatform === platform ? 'primary' : 'default'}
                          onClick={() => message.info(`已选择${name}平台`)}
                          className={detectedPlatform === platform ? 'btn-gradient' : ''}
                        >
                          {name}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* 标题输入 */}
                  <div>
                    <label className="text-text-secondary text-sm mb-2 block">视频标题（可选）</label>
                    <Input
                      placeholder="输入视频标题"
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      className="!bg-bg-dark !border-border-dark"
                    />
                  </div>

                  {/* 文案输入 */}
                  <div>
                    <label className="text-text-secondary text-sm mb-2 block">视频文案内容</label>
                    <TextArea
                      rows={8}
                      placeholder="将视频中的口播文案粘贴到这里，AI会自动分析并生成新的口播脚本..."
                      value={manualText}
                      onChange={(e) => setManualText(e.target.value)}
                      className="!bg-bg-dark !border-border-dark"
                    />
                    <div className="text-text-secondary text-xs mt-1 text-right">
                      {manualText.length} 字
                    </div>
                  </div>

                  {/* 提交按钮 */}
                  <Button
                    type="primary"
                    size="large"
                    icon={<EditOutlined />}
                    onClick={handleManualSubmit}
                    loading={loading}
                    className="btn-gradient w-full h-12 text-base font-medium"
                  >
                    {loading ? '提交中...' : '生成脚本'}
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* 使用提示 */}
      <Card className="!bg-bg-card border-border-dark">
        <div className="space-y-3">
          <h4 className="text-white font-medium flex items-center gap-2">
            <span className="text-primary">💡</span> 使用提示
          </h4>
          <ul className="text-text-secondary text-sm space-y-2">
            <li>• 支持抖音、小红书、快手、视频号等主流短视频平台</li>
            <li>• 如果自动解析失败，可以切换到"手动粘贴"模式</li>
            <li>• 建议复制完整的视频文案，包括关键观点和金句</li>
            <li>• AI会自动保留文案中的精华部分</li>
          </ul>
        </div>
      </Card>
    </div>
  )
}

export default LinkInput
