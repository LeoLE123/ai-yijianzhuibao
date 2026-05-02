import apiClient from './client'

/**
 * 视频合成相关 API
 */

export type VideoStatus = 'pending' | 'processing' | 'completed' | 'failed'

export type SubtitleStyle = 'handwriting' | 'variety' | 'minimal' | 'modern'

export interface VideoGenerateRequest {
  tts_id: string
  script_id: string
  subtitle_style?: SubtitleStyle
  add_effects?: boolean
  add_emoticons?: boolean
}

export interface VideoTask {
  id: string
  tts_id: string
  script_id: string
  status: VideoStatus
  progress: number
  current_step: string
  video_url?: string
  thumbnail_url?: string
  duration?: number
  error_message?: string
  created_at: string
  completed_at?: string
}

export interface VideoResult {
  task: VideoTask
  download_url: string
  share_text: string
}

/**
 * 生成视频
 * @param data 生成参数
 * @returns 视频任务信息
 */
export const generateVideo = async (data: VideoGenerateRequest): Promise<VideoTask> => {
  const response = await apiClient.post<VideoTask>('/video/generate', data)
  return response.data
}

/**
 * 获取视频生成进度
 * @param taskId 任务ID
 * @returns 任务状态
 */
export const getVideoTask = async (taskId: string): Promise<VideoTask> => {
  const response = await apiClient.get<VideoTask>(`/video/task/${taskId}`)
  return response.data
}

/**
 * 获取视频生成结果
 * @param taskId 任务ID
 * @returns 视频结果
 */
export const getVideoResult = async (taskId: string): Promise<VideoResult> => {
  const response = await apiClient.get<VideoResult>(`/video/result/${taskId}`)
  return response.data
}

/**
 * 下载视频
 * @param taskId 任务ID
 */
export const downloadVideo = async (taskId: string): Promise<Blob> => {
  const response = await apiClient.get(`/video/download/${taskId}`, {
    responseType: 'blob'
  })
  return response.data
}

/**
 * 获取历史视频列表
 */
export const getVideoHistory = async (limit = 20, offset = 0): Promise<{
  total: number
  items: VideoTask[]
}> => {
  const response = await apiClient.get<{
    total: number
    items: VideoTask[]
  }>('/video/history', { params: { limit, offset } })
  return response.data
}

/**
 * 删除视频记录
 */
export const deleteVideo = async (taskId: string): Promise<void> => {
  await apiClient.delete(`/video/${taskId}`)
}

// 字幕样式选项
export const SUBTITLE_STYLES: { value: SubtitleStyle; name: string; description: string }[] = [
  { value: 'handwriting', name: '网红手写体', description: '手写风格，贴近真人感' },
  { value: 'variety', name: '综艺花字体', description: '综艺效果，表情丰富' },
  { value: 'minimal', name: '简约白字', description: '简洁白字，低调不抢镜' },
  { value: 'modern', name: '现代科技', description: '科技感线条，适合知识类' },
]
