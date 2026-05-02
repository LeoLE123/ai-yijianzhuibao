import React, { useState } from 'react'
import { Form, Input, Button, Card, message, Tabs } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useStore'
import { login, register } from '../api/auth'

/**
 * 登录页面
 */
const Login: React.FC = () => {
  const navigate = useNavigate()
  const { login: setAuth } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('login')

  // 处理登录
  const handleLogin = async (values: { username: string; password: string }) => {
    setLoading(true)
    try {
      const response = await login(values)
      setAuth(response.token, {
        id: response.user.id,
        nickname: response.user.nickname,
        is_admin: response.user.is_admin,
        quota: response.user.quota,
        used_quota: response.user.used_quota,
      })
      message.success('登录成功！')
      navigate('/')
    } catch (error: any) {
      message.error(error?.response?.data?.detail || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  // 处理注册
  const handleRegister = async (values: { username: string; password: string; nickname: string }) => {
    setLoading(true)
    try {
      await register(values)
      message.success('注册成功，请登录！')
      setActiveTab('login')
    } catch (error: any) {
      message.error(error?.response?.data?.detail || '注册失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-dark flex items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      </div>

      {/* 登录卡片 */}
      <Card className="!bg-bg-card/80 !backdrop-blur-sm border-border-dark w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-4 animate-pulse-glow">
            <span className="text-white text-2xl font-bold">AI</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">AI一键追爆</h1>
          <p className="text-text-secondary">短视频文案创作神器，让爆款触手可及</p>
        </div>

        {/* 登录/注册切换 */}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          centered
          items={[
            {
              key: 'login',
              label: '登录',
              children: (
                <Form onFinish={handleLogin} layout="vertical" className="mt-4">
                  <Form.Item
                    name="username"
                    rules={[{ required: true, message: '请输入用户名' }]}
                  >
                    <Input
                      size="large"
                      prefix={<UserOutlined />}
                      placeholder="用户名"
                      className="!bg-bg-dark !border-border-dark"
                    />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: '请输入密码' }]}
                  >
                    <Input.Password
                      size="large"
                      prefix={<LockOutlined />}
                      placeholder="密码"
                      className="!bg-bg-dark !border-border-dark"
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      block
                      loading={loading}
                      className="btn-gradient h-12"
                    >
                      登录
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
            {
              key: 'register',
              label: '注册',
              children: (
                <Form onFinish={handleRegister} layout="vertical" className="mt-4">
                  <Form.Item
                    name="nickname"
                    rules={[{ required: true, message: '请输入昵称' }]}
                  >
                    <Input
                      size="large"
                      prefix={<UserOutlined />}
                      placeholder="昵称"
                      className="!bg-bg-dark !border-border-dark"
                    />
                  </Form.Item>
                  <Form.Item
                    name="username"
                    rules={[{ required: true, message: '请输入用户名' }]}
                  >
                    <Input
                      size="large"
                      prefix={<UserOutlined />}
                      placeholder="用户名"
                      className="!bg-bg-dark !border-border-dark"
                    />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少6位' }]}
                  >
                    <Input.Password
                      size="large"
                      prefix={<LockOutlined />}
                      placeholder="密码"
                      className="!bg-bg-dark !border-border-dark"
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      block
                      loading={loading}
                      className="btn-gradient h-12"
                    >
                      注册
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
          ]}
        />

        {/* 底部提示 */}
        <div className="text-center text-text-secondary text-sm mt-4">
          <p>登录即表示同意我们的服务条款和隐私政策</p>
        </div>
      </Card>
    </div>
  )
}

export default Login
