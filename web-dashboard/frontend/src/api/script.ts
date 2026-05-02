import apiClient from './client'

/**
 * 脚本生成与修改相关 API
 */

export interface Script {
  id: string
  parse_result_id: string
  content: string
  estimated_duration: number
  word_count: number
  tone_style: ToneStyle
  created_at: string
  updated_at: string
}

export type ToneStyle = '激昂' | '娓娓道来' | '幽默' | '专业' | '温暖' | '霸气'

export type EmotionTag = '激昂' | '停顿' | '反问' | '金句' | '故事' | '普通'

export interface GenerateScriptRequest {
  parse_result_id: string
  tone_style?: ToneStyle
  custom_instructions?: string
}

export interface ModifyScriptRequest {
  script_id: string
  instruction: ScriptModifyInstruction
  custom_prompt?: string
}

export type ScriptModifyInstruction = 
  | '开头更吸引人'
  | '结尾更有号召力'
  | '换一种表达方式'
  | '加故事案例'
  | '缩短到60秒'
  | '改得更口语化'
  | '自定义'

export interface ScriptDiff {
  original: string
  modified: string
  changes: {
    type: 'add' | 'remove' | 'replace'
    position: { start: number; end: number }
    oldText?: string
    newText?: string
  }[]
}

/**
 * 生成口播脚本
 * @param data 生成参数
 * @returns 生成的脚本
 */
export const generateScript = async (data: GenerateScriptRequest): Promise<Script> => {
  const response = await apiClient.post<Script>('/script/generate', data)
  return response.data
}

/**
 * 修改脚本
 * @param data 修改参数
 * @returns 修改后的脚本与差异对比
 */
export const modifyScript = async (data: ModifyScriptRequest): Promise<{
  script: Script
  diff: ScriptDiff
}> => {
  const response = await apiClient.post<{
    script: Script
    diff: ScriptDiff
  }>('/script/modify', data)
  return response.data
}

/**
 * 保存脚本
 * @param scriptId 脚本ID
 * @param content 脚本内容
 */
export const saveScript = async (scriptId: string, content: string): Promise<void> => {
  await apiClient.put(`/script/${scriptId}`, { content })
}

/**
 * 获取脚本详情
 * @param scriptId 脚本ID
 */
export const getScript = async (scriptId: string): Promise<Script> => {
  const response = await apiClient.get<Script>(`/script/${scriptId}`)
  return response.data
}

/**
 * 获取脚本列表
 * @param limit 每页数量
 * @param offset 偏移量
 */
export const getScriptList = async (limit = 10, offset = 0): Promise<{
  total: number
  items: Script[]
}> => {
  const response = await apiClient.get<{
    total: number
    items: Script[]
  }>('/script/list', { params: { limit, offset } })
  return response.data
}

/**
 * 调整脚本语气风格
 * @param scriptId 脚本ID
 * @param toneStyle 目标语气风格
 */
export const changeToneStyle = async (scriptId: string, toneStyle: ToneStyle): Promise<Script> => {
  const response = await apiClient.post<Script>(`/script/${scriptId}/tone`, { tone_style: toneStyle })
  return response.data
}

/**
 * 分析脚本情绪分布
 * @param content 脚本内容
 */
export const analyzeEmotions = async (content: string): Promise<{
  emotion: EmotionTag
  start: number
  end: number
}[]> => {
  const response = await apiClient.post<{
    emotion: EmotionTag
    start: number
    end: number
  }[]>('/script/analyze-emotions', { content })
  return response.data
}
