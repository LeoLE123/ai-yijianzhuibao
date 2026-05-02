import apiClient from './client'

/**
 * 配音相关 API
 */

export interface Voice {
  id: string
  name: string
  gender: 'male' | 'female'
  description: string
  preview_url: string
  tags: string[]
}

export interface Bgm {
  id: string
  name: string
  category: '励志' | '轻松' | '悬疑' | '温馨' | '动感' | '感人'
  preview_url: string
  duration: number
}

export interface TtsRequest {
  script_id: string
  voice_id: string
  speed?: number
  emotion_intensity?: number
  bgm_id?: string
  bgm_volume?: number
}

export interface TtsResult {
  id: string
  script_id: string
  voice_id: string
  audio_url: string
  duration: number
  word_count: number
  created_at: string
}

/**
 * 获取可用音色列表
 */
export const getVoiceList = async (): Promise<Voice[]> => {
  const response = await apiClient.get<Voice[]>('/tts/voices')
  return response.data
}

/**
 * 获取背景音乐列表
 */
export const getBgmList = async (category?: string): Promise<Bgm[]> => {
  const response = await apiClient.get<Bgm[]>('/tts/bgm', {
    params: category ? { category } : undefined
  })
  return response.data
}

/**
 * 生成配音
 */
export const generateTts = async (data: TtsRequest): Promise<TtsResult> => {
  const response = await apiClient.post<TtsResult>('/tts/generate', data)
  return response.data
}

/**
 * 获取配音结果
 */
export const getTtsResult = async (ttsId: string): Promise<TtsResult> => {
  const response = await apiClient.get<TtsResult>(`/tts/result/${ttsId}`)
  return response.data
}

/**
 * 试听配音（短片段）
 */
export const previewVoice = async (voiceId: string, text: string): Promise<string> => {
  const response = await apiClient.post<{ audio_url: string }>('/tts/preview', {
    voice_id: voiceId,
    text: text.slice(0, 50) // 限制预览文本长度
  })
  return response.data.audio_url
}

// 内置音色列表（前端展示用）
export const PRESET_VOICES: Voice[] = [
  {
    id: 'voice_male_magnetic',
    name: '磁性男声',
    gender: 'male',
    description: '低沉有磁性，适合情感、故事类内容',
    preview_url: '',
    tags: ['磁性', '情感', '故事']
  },
  {
    id: 'voice_male_calm',
    name: '沉稳男声',
    gender: 'male',
    description: '稳重踏实，适合知识科普、干货分享',
    preview_url: '',
    tags: ['沉稳', '专业', '知识']
  },
  {
    id: 'voice_male_youth',
    name: '活力少年',
    gender: 'male',
    description: '年轻活力，适合励志、种草类内容',
    preview_url: '',
    tags: ['活力', '年轻', '励志']
  },
  {
    id: 'voice_female_sweet',
    name: '甜美女声',
    gender: 'female',
    description: '甜美温柔，适合好物推荐、生活分享',
    preview_url: '',
    tags: ['甜美', '温柔', '种草']
  },
  {
    id: 'voice_female_intellectual',
    name: '知性女声',
    gender: 'female',
    description: '知性优雅，适合职场、情感话题',
    preview_url: '',
    tags: ['知性', '优雅', '职场']
  },
  {
    id: 'voice_female_warm',
    name: '温柔女声',
    gender: 'female',
    description: '温暖亲切，适合心灵鸡汤、育儿分享',
    preview_url: '',
    tags: ['温柔', '温暖', '治愈']
  }
]

// 内置背景音乐列表
export const PRESET_BGMS: Bgm[] = [
  { id: 'bgm_inspirational', name: '追梦之路', category: '励志', preview_url: '', duration: 180 },
  { id: 'bgm_uplifting', name: '阳光假日', category: '轻松', preview_url: '', duration: 200 },
  { id: 'bgm_mysterious', name: '迷雾森林', category: '悬疑', preview_url: '', duration: 150 },
  { id: 'bgm_warm', name: '午后时光', category: '温馨', preview_url: '', duration: 240 },
  { id: 'bgm_dynamic', name: '燃动青春', category: '动感', preview_url: '', duration: 160 },
  { id: 'bgm_touching', name: '往事情深', category: '感人', preview_url: '', duration: 220 },
]
