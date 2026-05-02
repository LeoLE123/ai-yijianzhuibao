import React, { useState, useCallback, useEffect } from 'react'
import { Card, Row, Col, Slider, Button, Empty, Spin, message, Select } from 'antd'
import {
  AudioOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  ShoppingOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import VoiceCard from '../components/VoiceCard'
import { useVoiceStore, useScriptStore } from '../store/useStore'
import { PRESET_VOICES, PRESET_BGMS, generateTts, getVoiceList, getBgmList, Voice, Bgm } from '../api/tts'

const { Option } = Select

/**
 * 配音选择页面
 * 选择音色、调整语速、选择背景音乐
 */
const VoiceSelect: React.FC = () => {
  const navigate = useNavigate()
  const {
    selectedVoice,
    speed,
    emotionIntensity,
    selectedBgm,
    bgmVolume,
    ttsLoading,
    setSelectedVoice,
    setSpeed,
    setEmotionIntensity,
    setSelectedBgm,
    setBgmVolume,
    setTtsLoading,
  } = useVoiceStore()
  const { currentScript } = useScriptStore()

  const [previewingVoice, setPreviewingVoice] = useState<string | null>(null)
  const [previewingBgm, setPreviewingBgm] = useState<string | null>(null)
  const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null)

  // 试听音色
  const handlePreviewVoice = useCallback((voice: Voice) => {
    setPreviewingVoice(voice.id)
    message.info(`正在播放 ${voice.name} 试听片段...`)
    
    // 模拟试听
    setTimeout(() => {
      setPreviewingVoice(null)
    }, 5000)
  }, [])

  // 试听背景音乐
  const handlePreviewBgm = useCallback((bgm: Bgm) => {
    setPreviewingBgm(bgm.id)
    message.info(`正在播放 ${bgm.name}...`)
    
    setTimeout(() => {
      setPreviewingBgm(null)
    }, 10000)
  }, [])

  // 生成配音
  const handleGenerate = useCallback(async () => {
    if (!selectedVoice) {
      message.warning('请先选择音色')
      return
    }

    if (!currentScript) {
      message.warning('请先生成脚本')
      navigate('/script')
      return
    }

    setTtsLoading(true)
    try {
      const result = await generateTts({
        script_id: currentScript.id,
        voice_id: selectedVoice.id,
        speed,
        emotion_intensity: emotionIntensity,
        bgm_id: selectedBgm?.id,
        bgm_volume: bgmVolume,
      })
      message.success('配音生成成功！')
      navigate('/preview')
    } catch (error: any) {
      message.error(error?.response?.data?.detail || '生成失败')
    } finally {
      setTtsLoading(false)
    }
  }, [selectedVoice, currentScript, speed, emotionIntensity, selectedBgm, bgmVolume, navigate, setTtsLoading])

  // 清理音频
  useEffect(() => {
    return () => {
      if (previewAudio) {
        previewAudio.pause()
      }
    }
  }, [previewAudio])

  // 没有脚本时的提示
  if (!currentScript) {
    return (
      <Card className="!bg-bg-card border-border-dark">
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <div className="text-text-secondary">
              <p>还没有脚本内容</p>
              <p>请先创建或加载脚本</p>
            </div>
          }
        >
          <Button type="primary" onClick={() => navigate('/script')} className="btn-gradient">
            去编辑脚本
          </Button>
        </Empty>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* 音色选择 */}
      <Card className="!bg-bg-card border-border-dark">
        <h3 className="text-white font-medium mb-4 flex items-center gap-2">
          <AudioOutlined className="text-primary" />
          选择音色
        </h3>

        {/* 男声 */}
        <div className="mb-6">
          <h4 className="text-text-secondary text-sm mb-3">🎤 男声</h4>
          <Row gutter={[16, 16]}>
            {PRESET_VOICES.filter(v => v.gender === 'male').map((voice) => (
              <Col xs={24} sm={12} lg={8} key={voice.id}>
                <VoiceCard
                  voice={voice}
                  isSelected={selectedVoice?.id === voice.id}
                  onSelect={() => setSelectedVoice(voice)}
                  onPreview={() => handlePreviewVoice(voice)}
                  previewing={previewingVoice === voice.id}
                />
              </Col>
            ))}
          </Row>
        </div>

        {/* 女声 */}
        <div>
          <h4 className="text-text-secondary text-sm mb-3">🎀 女声</h4>
          <Row gutter={[16, 16]}>
            {PRESET_VOICES.filter(v => v.gender === 'female').map((voice) => (
              <Col xs={24} sm={12} lg={8} key={voice.id}>
                <VoiceCard
                  voice={voice}
                  isSelected={selectedVoice?.id === voice.id}
                  onSelect={() => setSelectedVoice(voice)}
                  onPreview={() => handlePreviewVoice(voice)}
                  previewing={previewingVoice === voice.id}
                />
              </Col>
            ))}
          </Row>
        </div>
      </Card>

      {/* 参数调整 */}
      <Row gutter={16}>
        {/* 语速和情感 */}
        <Col xs={24} lg={12}>
          <Card className="!bg-bg-card border-border-dark h-full">
            <h3 className="text-white font-medium mb-4">🎛️ 声音参数</h3>

            <div className="space-y-6">
              {/* 语速 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-text-secondary">语速</span>
                  <span className="text-primary font-medium">{speed.toFixed(1)}x</span>
                </div>
                <Slider
                  min={0.8}
                  max={1.5}
                  step={0.1}
                  value={speed}
                  onChange={setSpeed}
                  marks={{
                    0.8: '慢',
                    1.0: '正常',
                    1.2: '较快',
                    1.5: '快',
                  }}
                  className="text-text-secondary"
                />
              </div>

              {/* 情感强度 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-text-secondary">情感强度</span>
                  <span className="text-accent font-medium">
                    {emotionIntensity < 0.3 ? '平淡' : emotionIntensity < 0.7 ? '适中' : '强烈'}
                  </span>
                </div>
                <Slider
                  min={0}
                  max={1}
                  step={0.1}
                  value={emotionIntensity}
                  onChange={setEmotionIntensity}
                  marks={{
                    0: '平淡',
                    0.5: '适中',
                    1: '强烈',
                  }}
                />
              </div>
            </div>
          </Card>
        </Col>

        {/* 背景音乐 */}
        <Col xs={24} lg={12}>
          <Card className="!bg-bg-card border-border-dark h-full">
            <h3 className="text-white font-medium mb-4">🎵 背景音乐</h3>

            {/* 背景音乐分类 */}
            <Select
              placeholder="选择音乐类型"
              className="w-full mb-4"
              onChange={(value) => {
                const bgm = PRESET_BGMS.find(b => b.id === value)
                if (bgm) setSelectedBgm(bgm)
              }}
            >
              {PRESET_BGMS.map((bgm) => (
                <Option key={bgm.id} value={bgm.id}>
                  {bgm.name} ({bgm.category})
                </Option>
              ))}
            </Select>

            {/* 背景音乐列表 */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {PRESET_BGMS.slice(0, 4).map((bgm) => (
                <div
                  key={bgm.id}
                  className={`
                    p-3 rounded-lg cursor-pointer transition-all
                    ${selectedBgm?.id === bgm.id 
                      ? 'bg-primary/20 border border-primary' 
                      : 'bg-bg-dark border border-border-dark hover:border-primary/50'}
                  `}
                  onClick={() => setSelectedBgm(bgm)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-white text-sm">{bgm.name}</span>
                    <Button
                      type="text"
                      size="small"
                      icon={previewingBgm === bgm.id ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
                      onClick={(e) => {
                        e.stopPropagation()
                        handlePreviewBgm(bgm)
                      }}
                      className={previewingBgm === bgm.id ? 'text-accent' : '!text-primary'}
                    />
                  </div>
                  <span className="text-text-secondary text-xs">{bgm.category}</span>
                </div>
              ))}
            </div>

            {/* 音量控制 */}
            {selectedBgm && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-text-secondary">背景音量</span>
                  <span className="text-primary font-medium">{Math.round(bgmVolume * 100)}%</span>
                </div>
                <Slider
                  min={0}
                  max={1}
                  step={0.1}
                  value={bgmVolume}
                  onChange={setBgmVolume}
                />
              </div>
            )}

            {/* 无背景音乐选项 */}
            <Button
              type="text"
              onClick={() => setSelectedBgm(null)}
              className="!text-text-secondary mt-2"
            >
              {selectedBgm ? '取消背景音乐' : '不使用背景音乐'}
            </Button>
          </Card>
        </Col>
      </Row>

      {/* 生成按钮 */}
      <Card className="!bg-bg-card border-border-dark">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-text-secondary text-sm mb-1">已选择</div>
            <div className="text-white font-medium">
              {selectedVoice ? selectedVoice.name : '请选择音色'}
              {selectedBgm && ` + ${selectedBgm.name}`}
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              size="large"
              onClick={() => navigate('/script')}
              className="!bg-bg-dark !border-border-dark"
            >
              返回编辑
            </Button>
            <Button
              type="primary"
              size="large"
              icon={<AudioOutlined />}
              onClick={handleGenerate}
              loading={ttsLoading}
              className="btn-gradient"
            >
              {ttsLoading ? '生成中...' : '生成配音并合成'}
            </Button>
          </div>
        </div>
      </Card>

      {/* 提示信息 */}
      <Card className="!bg-bg-card border-border-dark">
        <div className="text-text-secondary text-sm">
          <p>💡 提示：</p>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>语速建议 0.9-1.1x，过快可能影响清晰度</li>
            <li>情感强度根据内容类型调整，励志类可偏强</li>
            <li>背景音乐音量建议 20-40%，不要盖过人声</li>
          </ul>
        </div>
      </Card>
    </div>
  )
}

export default VoiceSelect
