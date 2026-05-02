import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Platform, ParseResult } from '../api/video-parse'
import type { Script, ToneStyle } from '../api/script'
import type { Voice, Bgm } from '../api/tts'
import type { SubtitleStyle } from '../api/video'

/**
 * 全局状态管理 - 使用 Zustand
 */

interface AuthState {
  token: string | null
  userId: string | null
  nickname: string | null
  isAdmin: boolean
  quota: number
  usedQuota: number
  isAuthenticated: boolean
  login: (token: string, user: { id: string; nickname: string; is_admin: boolean; quota: number; used_quota: number }) => void
  logout: () => void
  updateQuota: (quota: number, usedQuota: number) => void
}

interface ParseState {
  currentParseResult: ParseResult | null
  parseLoading: boolean
  parseError: string | null
  manualMode: boolean
  setParseResult: (result: ParseResult | null) => void
  setParseLoading: (loading: boolean) => void
  setParseError: (error: string | null) => void
  setManualMode: (manual: boolean) => void
}

interface ScriptState {
  currentScript: Script | null
  originalScript: string
  modifiedScript: string
  scriptLoading: boolean
  scriptError: string | null
  toneStyle: ToneStyle
  wordCount: number
  estimatedDuration: number
  setCurrentScript: (script: Script | null) => void
  setScriptContent: (content: string, isModified?: boolean) => void
  setScriptLoading: (loading: boolean) => void
  setScriptError: (error: string | null) => void
  setToneStyle: (style: ToneStyle) => void
  setWordCount: (count: number) => void
  setEstimatedDuration: (duration: number) => void
  acceptModification: () => void
  rejectModification: () => void
  reset: () => void
}

interface VoiceState {
  selectedVoice: Voice | null
  speed: number
  emotionIntensity: number
  selectedBgm: Bgm | null
  bgmVolume: number
  currentTtsId: string | null
  ttsLoading: boolean
  setSelectedVoice: (voice: Voice | null) => void
  setSpeed: (speed: number) => void
  setEmotionIntensity: (intensity: number) => void
  setSelectedBgm: (bgm: Bgm | null) => void
  setBgmVolume: (volume: number) => void
  setCurrentTtsId: (id: string | null) => void
  setTtsLoading: (loading: boolean) => void
}

interface VideoState {
  currentVideoTaskId: string | null
  videoStatus: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  currentStep: string
  videoUrl: string | null
  thumbnailUrl: string | null
  subtitleStyle: SubtitleStyle
  addEffects: boolean
  addEmoticons: boolean
  setVideoTask: (taskId: string) => void
  setVideoStatus: (status: 'pending' | 'processing' | 'completed' | 'failed') => void
  setProgress: (progress: number) => void
  setCurrentStep: (step: string) => void
  setVideoUrl: (url: string | null) => void
  setThumbnailUrl: (url: string | null) => void
  setSubtitleStyle: (style: SubtitleStyle) => void
  setAddEffects: (add: boolean) => void
  setAddEmoticons: (add: boolean) => void
  reset: () => void
}

// 认证状态
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      nickname: null,
      isAdmin: false,
      quota: 0,
      usedQuota: 0,
      isAuthenticated: false,
      
      login: (token, user) => set({
        token,
        userId: user.id,
        nickname: user.nickname,
        isAdmin: user.is_admin,
        quota: user.quota,
        usedQuota: user.used_quota,
        isAuthenticated: true,
      }),
      
      logout: () => set({
        token: null,
        userId: null,
        nickname: null,
        isAdmin: false,
        quota: 0,
        usedQuota: 0,
        isAuthenticated: false,
      }),
      
      updateQuota: (quota, usedQuota) => set({ quota, usedQuota }),
    }),
    {
      name: 'ai-quick-hit-auth',
      partialize: (state) => ({
        token: state.token,
        userId: state.userId,
        nickname: state.nickname,
        isAdmin: state.isAdmin,
        quota: state.quota,
        usedQuota: state.usedQuota,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)

// 解析状态
export const useParseStore = create<ParseState>((set) => ({
  currentParseResult: null,
  parseLoading: false,
  parseError: null,
  manualMode: false,
  
  setParseResult: (result) => set({ currentParseResult: result }),
  setParseLoading: (loading) => set({ parseLoading: loading }),
  setParseError: (error) => set({ parseError: error }),
  setManualMode: (manual) => set({ manualMode: manual }),
}))

// 脚本状态
export const useScriptStore = create<ScriptState>((set, get) => ({
  currentScript: null,
  originalScript: '',
  modifiedScript: '',
  scriptLoading: false,
  scriptError: null,
  toneStyle: '激昂',
  wordCount: 0,
  estimatedDuration: 0,
  
  setCurrentScript: (script) => set({
    currentScript: script,
    originalScript: script?.content || '',
    modifiedScript: '',
    wordCount: script?.word_count || 0,
    estimatedDuration: script?.estimated_duration || 0,
  }),
  
  setScriptContent: (content, isModified = false) => {
    const wordCount = content.replace(/\s/g, '').length
    const estimatedDuration = Math.ceil(wordCount / 5) // 约5字/秒
    if (isModified) {
      set({ modifiedScript: content, wordCount, estimatedDuration })
    } else {
      set({ originalScript: content, modifiedScript: '', wordCount, estimatedDuration })
    }
  },
  
  setScriptLoading: (loading) => set({ scriptLoading: loading }),
  setScriptError: (error) => set({ scriptError: error }),
  setToneStyle: (style) => set({ toneStyle: style }),
  setWordCount: (count) => set({ wordCount: count }),
  setEstimatedDuration: (duration) => set({ estimatedDuration: duration }),
  
  acceptModification: () => set((state) => ({
    originalScript: state.modifiedScript,
    modifiedScript: '',
  })),
  
  rejectModification: () => set({ modifiedScript: '' }),
  
  reset: () => set({
    currentScript: null,
    originalScript: '',
    modifiedScript: '',
    scriptLoading: false,
    scriptError: null,
    toneStyle: '激昂',
    wordCount: 0,
    estimatedDuration: 0,
  }),
}))

// 配音状态
export const useVoiceStore = create<VoiceState>((set) => ({
  selectedVoice: null,
  speed: 1.0,
  emotionIntensity: 0.5,
  selectedBgm: null,
  bgmVolume: 0.3,
  currentTtsId: null,
  ttsLoading: false,
  
  setSelectedVoice: (voice) => set({ selectedVoice: voice }),
  setSpeed: (speed) => set({ speed }),
  setEmotionIntensity: (intensity) => set({ emotionIntensity: intensity }),
  setSelectedBgm: (bgm) => set({ selectedBgm: bgm }),
  setBgmVolume: (volume) => set({ bgmVolume: volume }),
  setCurrentTtsId: (id) => set({ currentTtsId: id }),
  setTtsLoading: (loading) => set({ ttsLoading: loading }),
}))

// 视频状态
export const useVideoStore = create<VideoState>((set) => ({
  currentVideoTaskId: null,
  videoStatus: 'pending',
  progress: 0,
  currentStep: '',
  videoUrl: null,
  thumbnailUrl: null,
  subtitleStyle: 'handwriting',
  addEffects: true,
  addEmoticons: true,
  
  setVideoTask: (taskId) => set({ currentVideoTaskId: taskId }),
  setVideoStatus: (status) => set({ videoStatus: status }),
  setProgress: (progress) => set({ progress }),
  setCurrentStep: (step) => set({ currentStep: step }),
  setVideoUrl: (url) => set({ videoUrl: url }),
  setThumbnailUrl: (url) => set({ thumbnailUrl: url }),
  setSubtitleStyle: (style) => set({ subtitleStyle: style }),
  setAddEffects: (add) => set({ addEffects: add }),
  setAddEmoticons: (add) => set({ addEmoticons: add }),
  reset: () => set({
    currentVideoTaskId: null,
    videoStatus: 'pending',
    progress: 0,
    currentStep: '',
    videoUrl: null,
    thumbnailUrl: null,
  }),
}))
