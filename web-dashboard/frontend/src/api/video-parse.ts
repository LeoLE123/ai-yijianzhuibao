import apiClient from './client'

/**
 * 视频链接解析相关 API
 */

export type Platform = 'douyin' | 'xiaohongshu' | 'kuaishou' | 'shipinhao' | 'unknown'

export interface ParseResult {
  id: string
  platform: Platform
  original_url: string
  video_title: string
  video_cover: string
  video_duration: number
  author_name: string
  author_avatar: string
  extracted_text: string
  raw_data: Record<string, unknown>
  created_at: string
}

export interface ParseRequest {
  url: string
}

export interface ManualTextRequest {
  platform: Platform
  text: string
  title?: string
}

/**
 * 解析视频链接
 * @param url 视频链接
 * @returns 解析结果
 */
export const parseVideoUrl = async (url: string): Promise<ParseResult> => {
  const response = await apiClient.post<ParseResult>('/video-parse/parse', { url })
  return response.data
}

/**
 * 手动提交文案（当自动解析失败时使用）
 * @param data 包含平台和文案内容
 * @returns 解析结果
 */
export const submitManualText = async (data: ManualTextRequest): Promise<ParseResult> => {
  const response = await apiClient.post<ParseResult>('/video-parse/manual', data)
  return response.data
}

/**
 * 获取解析任务状态
 * @param taskId 任务ID
 * @returns 解析结果
 */
export const getParseResult = async (taskId: string): Promise<ParseResult> => {
  const response = await apiClient.get<ParseResult>(`/video-parse/result/${taskId}`)
  return response.data
}

/**
 * 获取支持的平台列表
 */
export const getSupportedPlatforms = async (): Promise<{ platform: Platform; name: string; icon: string }[]> => {
  const response = await apiClient.get<{ platform: Platform; name: string; icon: string }[]>('/video-parse/platforms')
  return response.data
}

/**
 * 根据URL识别平台
 * @param url 视频链接
 * @returns 平台类型
 */
export const detectPlatform = (url: string): Platform => {
  const lowerUrl = url.toLowerCase()
  
  if (lowerUrl.includes('douyin.com') || lowerUrl.includes('v.douyin.com')) {
    return 'douyin'
  }
  if (lowerUrl.includes('xiaohongshu.com') || lowerUrl.includes('xhslink.com')) {
    return 'xiaohongshu'
  }
  if (lowerUrl.includes('kuaishou.com') || lowerUrl.includes('v.kuaishou.com')) {
    return 'kuaishou'
  }
  if (lowerUrl.includes('channels.weixin.qq.com') || lowerUrl.includes('weixin.qq.com')) {
    return 'shipinhao'
  }
  
  return 'unknown'
}
