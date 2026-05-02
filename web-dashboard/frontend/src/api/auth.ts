import apiClient from './client'

/**
 * 用户登录
 */
export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: {
    id: string
    username: string
    nickname: string
    is_admin: boolean
    quota: number
    used_quota: number
  }
}

export const login = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>('/auth/login', data)
  return response.data
}

/**
 * 获取用户信息
 */
export interface UserInfo {
  id: string
  username: string
  nickname: string
  is_admin: boolean
  quota: number
  used_quota: number
  created_at: string
}

export const getUserInfo = async (): Promise<UserInfo> => {
  const response = await apiClient.get<UserInfo>('/auth/me')
  return response.data
}

/**
 * 用户注册
 */
export interface RegisterRequest {
  username: string
  password: string
  nickname: string
}

export const register = async (data: RegisterRequest): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>('/auth/register', data)
  return response.data
}

/**
 * 更新用户配额
 */
export interface UpdateQuotaRequest {
  user_id: string
  quota: number
}

export const updateQuota = async (data: UpdateQuotaRequest): Promise<void> => {
  await apiClient.post('/admin/quota', data)
}
