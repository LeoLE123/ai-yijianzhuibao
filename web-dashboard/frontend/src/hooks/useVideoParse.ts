import { useState, useCallback } from 'react'
import { message } from 'antd'
import { parseVideoUrl, submitManualText, ParseResult, Platform } from '../api/video-parse'
import { useParseStore } from '../store/useStore'

/**
 * 视频解析 Hook
 * 封装视频解析相关的状态和逻辑
 */
export function useVideoParse() {
  const [parsing, setParsing] = useState(false)
  const [taskId, setTaskId] = useState<string | null>(null)
  
  const {
    currentParseResult,
    parseLoading,
    parseError,
    manualMode,
    setParseResult,
    setParseLoading,
    setParseError,
    setManualMode,
  } = useParseStore()

  /**
   * 解析视频链接
   * @param url 视频链接
   */
  const parseUrl = useCallback(async (url: string): Promise<ParseResult | null> => {
    if (!url.trim()) {
      message.warning('请输入视频链接')
      return null
    }

    setParsing(true)
    setParseLoading(true)
    setParseError(null)

    try {
      const result = await parseVideoUrl(url)
      setParseResult(result)
      setTaskId(result.id)
      message.success('解析成功！')
      return result
    } catch (error: any) {
      const errorMsg = error?.response?.data?.detail || '解析失败，请尝试手动粘贴文案'
      setParseError(errorMsg)
      message.error(errorMsg)
      
      // 解析失败时自动切换到手动模式
      setManualMode(true)
      return null
    } finally {
      setParsing(false)
      setParseLoading(false)
    }
  }, [setParseResult, setParseLoading, setParseError, setManualMode])

  /**
   * 手动提交文案
   * @param platform 平台类型
   * @param text 文案内容
   * @param title 标题（可选）
   */
  const submitManual = useCallback(async (
    platform: Platform,
    text: string,
    title?: string
  ): Promise<ParseResult | null> => {
    if (!text.trim()) {
      message.warning('请输入视频文案内容')
      return null
    }

    setParsing(true)
    setParseLoading(true)
    setParseError(null)

    try {
      const result = await submitManualText({ platform, text, title })
      setParseResult(result)
      setTaskId(result.id)
      message.success('文案提交成功！')
      return result
    } catch (error: any) {
      const errorMsg = error?.response?.data?.detail || '提交失败，请重试'
      setParseError(errorMsg)
      message.error(errorMsg)
      return null
    } finally {
      setParsing(false)
      setParseLoading(false)
    }
  }, [setParseResult, setParseLoading, setParseError])

  /**
   * 切换手动/自动模式
   */
  const toggleManualMode = useCallback((manual: boolean) => {
    setManualMode(manual)
    if (manual) {
      setParseError(null)
    }
  }, [setManualMode])

  /**
   * 重置解析状态
   */
  const reset = useCallback(() => {
    setParsing(false)
    setTaskId(null)
    setParseResult(null)
    setParseLoading(false)
    setParseError(null)
    setManualMode(false)
  }, [setParseResult, setParseLoading, setParseError, setManualMode])

  return {
    // 状态
    parsing,
    taskId,
    currentParseResult,
    parseLoading: parseLoading || parsing,
    parseError,
    manualMode,
    
    // 方法
    parseUrl,
    submitManual,
    toggleManualMode,
    reset,
  }
}

export default useVideoParse
