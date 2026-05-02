import React, { useState, useCallback, useEffect } from 'react'
import { Card, Button, Select, Row, Col, message, Empty, Spin } from 'antd'
import {
  SaveOutlined,
  AudioOutlined,
  ThunderboltOutlined,
  UndoOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import ScriptEditor from '../components/ScriptEditor'
import AIModifyPanel from '../components/AIModifyPanel'
import PlatformTag from '../components/PlatformTag'
import { useScriptStore, useParseStore } from '../store/useStore'
import { modifyScript, generateScript, saveScript, ToneStyle, ScriptModifyInstruction } from '../api/script'

const { Option } = Select

/**
 * 脚本编辑页面
 * 核心工作区：编辑脚本 + AI辅助修改
 */
const ScriptEdit: React.FC = () => {
  const navigate = useNavigate()
  const {
    currentScript,
    originalScript,
    modifiedScript,
    scriptLoading,
    toneStyle,
    wordCount,
    estimatedDuration,
    setCurrentScript,
    setScriptContent,
    setScriptLoading,
    setToneStyle,
    acceptModification,
    rejectModification,
    reset,
  } = useScriptStore()
  const { currentParseResult } = useParseStore()

  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  // 监听脚本变化
  useEffect(() => {
    if (modifiedScript && modifiedScript !== originalScript) {
      setHasChanges(true)
    }
  }, [modifiedScript, originalScript])

  // 处理脚本内容变化
  const handleScriptChange = useCallback((content: string) => {
    setScriptContent(content)
    setHasChanges(true)
  }, [setScriptContent])

  // 保存脚本
  const handleSave = useCallback(async () => {
    if (!currentScript) {
      message.warning('没有可保存的脚本')
      return
    }

    setSaving(true)
    try {
      await saveScript(currentScript.id, originalScript)
      message.success('脚本保存成功')
      setHasChanges(false)
    } catch (error) {
      message.error('保存失败')
    } finally {
      setSaving(false)
    }
  }, [currentScript, originalScript])

  // AI 修改脚本
  const handleModify = useCallback(async (instruction: ScriptModifyInstruction, customPrompt?: string) => {
    if (!currentScript) {
      message.warning('请先生成脚本')
      return
    }

    setScriptLoading(true)
    try {
      const result = await modifyScript({
        script_id: currentScript.id,
        instruction,
        custom_prompt: customPrompt,
      })
      setScriptContent(result.script.content, true)
      message.success('AI 修改完成')
    } catch (error: any) {
      message.error(error?.response?.data?.detail || '修改失败')
    } finally {
      setScriptLoading(false)
    }
  }, [currentScript, setScriptContent, setScriptLoading])

  // 接受修改
  const handleAccept = useCallback(() => {
    acceptModification()
    setHasChanges(true)
    message.success('已应用修改')
  }, [acceptModification])

  // 拒绝修改
  const handleReject = useCallback(() => {
    rejectModification()
    message.info('已拒绝修改')
  }, [rejectModification])

  // 调整语气风格
  const handleToneChange = useCallback(async (newTone: ToneStyle) => {
    if (!currentScript) return

    setToneStyle(newTone)
    setScriptLoading(true)
    try {
      const result = await generateScript({
        parse_result_id: currentScript.parse_result_id,
        tone_style: newTone,
      })
      setCurrentScript(result)
      message.success('语气风格已调整')
    } catch (error) {
      message.error('调整失败')
    } finally {
      setScriptLoading(false)
    }
  }, [currentScript, setToneStyle, setCurrentScript, setScriptLoading])

  // 生成配音
  const handleGenerateVoice = useCallback(() => {
    if (!hasChanges) {
      navigate('/voice')
      return
    }

    // 先保存再跳转
    handleSave().then(() => {
      navigate('/voice')
    })
  }, [hasChanges, navigate, handleSave])

  // 一键成片
  const handleOneClickVideo = useCallback(async () => {
    if (!currentScript) {
      message.warning('请先生成脚本')
      return
    }

    // 保存后跳转到配音页
    if (hasChanges) {
      await handleSave()
    }
    navigate('/voice')
  }, [currentScript, hasChanges, handleSave, navigate])

  // 没有脚本时的提示
  if (!currentScript && !scriptLoading) {
    return (
      <Card className="!bg-bg-card border-border-dark">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div className="text-text-secondary">
              <p>还没有脚本内容</p>
              <p>请先从链接解析页开始创作</p>
            </div>
          }
        >
          <Button type="primary" onClick={() => navigate('/parse')} className="btn-gradient">
            去解析链接
          </Button>
        </Empty>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* 顶部工具栏 */}
      <Card className="!bg-bg-card border-border-dark">
        <div className="flex items-center justify-between">
          {/* 左侧信息 */}
          <div className="flex items-center gap-4">
            {currentParseResult && (
              <PlatformTag platform={currentParseResult.platform} />
            )}
            <div className="text-text-secondary text-sm">
              {wordCount} 字 · 约 {estimatedDuration} 秒
            </div>
          </div>

          {/* 右侧操作 */}
          <div className="flex items-center gap-3">
            <Select
              value={toneStyle}
              onChange={handleToneChange}
              className="w-32"
              disabled={scriptLoading}
            >
              {(['激昂', '娓娓道来', '幽默', '专业', '温暖', '霸气'] as ToneStyle[]).map((tone) => (
                <Option key={tone} value={tone}>
                  {tone}
                </Option>
              ))}
            </Select>

            <Button
              icon={<SaveOutlined />}
              onClick={handleSave}
              loading={saving}
              disabled={!hasChanges}
              className="!bg-bg-dark !border-border-dark"
            >
              保存
            </Button>
          </div>
        </div>
      </Card>

      {/* 主要编辑区域 */}
      <Row gutter={16}>
        {/* 左侧：脚本编辑器 */}
        <Col xs={24} lg={16}>
          <Card className="!bg-bg-card border-border-dark h-full">
            <h3 className="text-white font-medium mb-4 flex items-center gap-2">
              <EditOutlined className="text-primary" />
              脚本内容
              {scriptLoading && <Spin size="small" className="ml-2" />}
            </h3>

            <ScriptEditor
              value={modifiedScript || originalScript}
              onChange={handleScriptChange}
              readOnly={scriptLoading}
              estimatedDuration={estimatedDuration}
            />

            {/* 底部操作栏 */}
            <div className="flex gap-3 mt-4">
              <Button
                type="primary"
                size="large"
                icon={<AudioOutlined />}
                onClick={handleGenerateVoice}
                className="flex-1 btn-gradient h-12"
              >
                生成配音
              </Button>
              <Button
                type="primary"
                size="large"
                icon={<ThunderboltOutlined />}
                onClick={handleOneClickVideo}
                className="flex-1 btn-accent h-12"
              >
                一键成片
              </Button>
            </div>
          </Card>
        </Col>

        {/* 右侧：AI 修改面板 */}
        <Col xs={24} lg={8}>
          <Card className="!bg-bg-card border-border-dark h-full">
            <h3 className="text-white font-medium mb-4 flex items-center gap-2">
              <ThunderboltOutlined className="text-accent" />
              AI 辅助修改
            </h3>

            <AIModifyPanel
              originalScript={originalScript}
              modifiedScript={modifiedScript}
              onModify={handleModify}
              onAccept={handleAccept}
              onReject={handleReject}
              loading={scriptLoading}
            />
          </Card>
        </Col>
      </Row>

      {/* 脚本提示 */}
      <Card className="!bg-bg-card border-border-dark">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 rounded-lg bg-primary/10 border border-primary/20">
            <div className="text-primary text-sm font-medium mb-1">💡 开头技巧</div>
            <div className="text-text-secondary text-xs">
              前3秒用疑问句或惊人数据抓住注意力
            </div>
          </div>
          <div className="p-3 rounded-lg bg-accent/10 border border-accent/20">
            <div className="text-accent text-sm font-medium mb-1">🎯 内容结构</div>
            <div className="text-text-secondary text-xs">
              痛点引入 → 解决方案 → 案例证明 → CTA号召
            </div>
          </div>
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="text-green-400 text-sm font-medium mb-1">✨ 金句打造</div>
            <div className="text-text-secondary text-xs">
              使用【金句】标注突出亮点内容
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default ScriptEdit
