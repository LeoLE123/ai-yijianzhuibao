import React, { useState } from 'react'
import { Card, Form, Input, Button, Switch, Select, Divider, message, Tabs } from 'antd'
import {
  UserOutlined,
  KeyOutlined,
  BellOutlined,
  GlobalOutlined,
  SafetyOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '../store/useStore'

const { Option } = Select

/**
 * 设置页面
 * 用户个人设置和系统配置
 */
const Settings: React.FC = () => {
  const { nickname, quota, usedQuota } = useAuthStore()
  const [form] = Form.useForm()

  // 保存个人资料
  const handleSaveProfile = (values: any) => {
    message.success('个人资料已保存')
  }

  // 修改密码
  const handleChangePassword = (values: any) => {
    if (values.new_password !== values.confirm_password) {
      message.error('两次密码输入不一致')
      return
    }
    message.success('密码修改成功')
    form.resetFields()
  }

  // 通知设置
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true,
  })

  return (
    <div className="max-w-4xl space-y-6">
      {/* 账号信息 */}
      <Card className="!bg-bg-card border-border-dark">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-white text-2xl font-bold">
              {nickname?.charAt(0) || 'U'}
            </span>
          </div>
          <div>
            <h3 className="text-white text-xl font-medium m-0">{nickname}</h3>
            <p className="text-text-secondary m-0">
              账号额度：已用 {usedQuota} / {quota}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
            <div className="text-primary text-2xl font-bold">{quota - usedQuota}</div>
            <div className="text-text-secondary text-sm">剩余额度</div>
          </div>
          <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
            <div className="text-accent text-2xl font-bold">{usedQuota}</div>
            <div className="text-text-secondary text-sm">已使用</div>
          </div>
          <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
            <div className="text-green-400 text-2xl font-bold">{quota}</div>
            <div className="text-text-secondary text-sm">总额度</div>
          </div>
        </div>
      </Card>

      {/* 设置选项 */}
      <Tabs
        items={[
          {
            key: 'profile',
            label: (
              <span className="flex items-center gap-2">
                <UserOutlined />
                个人资料
              </span>
            ),
            children: (
              <Card className="!bg-bg-card border-border-dark">
                <Form
                  form={form}
                  layout="vertical"
                  initialValues={{ nickname }}
                  onFinish={handleSaveProfile}
                >
                  <Form.Item
                    name="nickname"
                    label={<span className="text-text-secondary">昵称</span>}
                    rules={[{ required: true, message: '请输入昵称' }]}
                  >
                    <Input placeholder="输入昵称" className="!bg-bg-dark !border-border-dark" />
                  </Form.Item>

                  <Form.Item
                    name="email"
                    label={<span className="text-text-secondary">邮箱</span>}
                  >
                    <Input placeholder="输入邮箱" className="!bg-bg-dark !border-border-dark" />
                  </Form.Item>

                  <Form.Item
                    name="bio"
                    label={<span className="text-text-secondary">个人简介</span>}
                  >
                    <Input.TextArea
                      rows={3}
                      placeholder="介绍一下自己..."
                      className="!bg-bg-dark !border-border-dark"
                    />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit" className="btn-gradient">
                      保存修改
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
          {
            key: 'security',
            label: (
              <span className="flex items-center gap-2">
                <KeyOutlined />
                账号安全
              </span>
            ),
            children: (
              <Card className="!bg-bg-card border-border-dark">
                <h4 className="text-white font-medium mb-4">修改密码</h4>
                <Form layout="vertical" onFinish={handleChangePassword}>
                  <Form.Item
                    name="current_password"
                    label={<span className="text-text-secondary">当前密码</span>}
                    rules={[{ required: true, message: '请输入当前密码' }]}
                  >
                    <Input.Password placeholder="输入当前密码" className="!bg-bg-dark !border-border-dark" />
                  </Form.Item>

                  <Form.Item
                    name="new_password"
                    label={<span className="text-text-secondary">新密码</span>}
                    rules={[{ required: true, message: '请输入新密码' }, { min: 6, message: '密码至少6位' }]}
                  >
                    <Input.Password placeholder="输入新密码" className="!bg-bg-dark !border-border-dark" />
                  </Form.Item>

                  <Form.Item
                    name="confirm_password"
                    label={<span className="text-text-secondary">确认新密码</span>}
                    rules={[{ required: true, message: '请确认新密码' }]}
                  >
                    <Input.Password placeholder="再次输入新密码" className="!bg-bg-dark !border-border-dark" />
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" htmlType="submit" className="btn-gradient">
                      修改密码
                    </Button>
                  </Form.Item>
                </Form>

                <Divider className="!border-border-dark" />

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-white font-medium mb-1">两步验证</h4>
                    <p className="text-text-secondary text-sm m-0">启用后登录需要输入验证码</p>
                  </div>
                  <Switch />
                </div>
              </Card>
            ),
          },
          {
            key: 'notifications',
            label: (
              <span className="flex items-center gap-2">
                <BellOutlined />
                通知设置
              </span>
            ),
            children: (
              <Card className="!bg-bg-card border-border-dark">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-bg-dark">
                    <div>
                      <h4 className="text-white font-medium mb-1">邮件通知</h4>
                      <p className="text-text-secondary text-sm m-0">接收创作完成、额度提醒等邮件</p>
                    </div>
                    <Switch
                      checked={notifications.email}
                      onChange={(checked) => setNotifications({ ...notifications, email: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-bg-dark">
                    <div>
                      <h4 className="text-white font-medium mb-1">短信通知</h4>
                      <p className="text-text-secondary text-sm m-0">接收重要提醒的短信通知</p>
                    </div>
                    <Switch
                      checked={notifications.sms}
                      onChange={(checked) => setNotifications({ ...notifications, sms: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg bg-bg-dark">
                    <div>
                      <h4 className="text-white font-medium mb-1">推送通知</h4>
                      <p className="text-text-secondary text-sm m-0">接收浏览器推送通知</p>
                    </div>
                    <Switch
                      checked={notifications.push}
                      onChange={(checked) => setNotifications({ ...notifications, push: checked })}
                    />
                  </div>
                </div>
              </Card>
            ),
          },
          {
            key: 'preferences',
            label: (
              <span className="flex items-center gap-2">
                <GlobalOutlined />
                偏好设置
              </span>
            ),
            children: (
              <Card className="!bg-bg-card border-border-dark">
                <Form layout="vertical">
                  <Form.Item label={<span className="text-text-secondary">界面语言</span>}>
                    <Select defaultValue="zh-CN" className="w-full">
                      <Option value="zh-CN">简体中文</Option>
                      <Option value="zh-TW">繁體中文</Option>
                      <Option value="en-US">English</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item label={<span className="text-text-secondary">默认语气风格</span>}>
                    <Select defaultValue="激昂" className="w-full">
                      <Option value="激昂">激昂</Option>
                      <Option value="娓娓道来">娓娓道来</Option>
                      <Option value="幽默">幽默</Option>
                      <Option value="专业">专业</Option>
                      <Option value="温暖">温暖</Option>
                      <Option value="霸气">霸气</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item label={<span className="text-text-secondary">默认音色</span>}>
                    <Select defaultValue="voice_female_sweet" className="w-full">
                      <Option value="voice_male_magnetic">磁性男声</Option>
                      <Option value="voice_male_calm">沉稳男声</Option>
                      <Option value="voice_male_youth">活力少年</Option>
                      <Option value="voice_female_sweet">甜美女声</Option>
                      <Option value="voice_female_intellectual">知性女声</Option>
                      <Option value="voice_female_warm">温柔女声</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item>
                    <Button type="primary" className="btn-gradient">
                      保存偏好
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            ),
          },
        ]}
      />

      {/* 危险区域 */}
      <Card className="!bg-bg-card border-red-500/30">
        <h4 className="text-red-400 font-medium mb-4 flex items-center gap-2">
          <SafetyOutlined />
          危险区域
        </h4>
        <div className="flex items-center justify-between">
          <div>
            <h5 className="text-white font-medium mb-1">注销账号</h5>
            <p className="text-text-secondary text-sm m-0">
              注销后所有数据将无法恢复，请谨慎操作
            </p>
          </div>
          <Button danger>
            注销账号
          </Button>
        </div>
      </Card>
    </div>
  )
}

export default Settings
