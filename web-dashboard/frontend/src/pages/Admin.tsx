import React, { useState, useEffect } from 'react'
import { Card, Table, Button, Tag, Modal, Form, Input, InputNumber, message, Select, Tabs, Statistic, Row, Col } from 'antd'
import {
  UserOutlined,
  VideoCameraOutlined,
  SettingOutlined,
  BarChartOutlined,
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { Layout } from 'antd'

const { Content, Sider } = Layout

// 模拟用户数据
const mockUsers = [
  { id: '1', username: 'admin', nickname: '管理员', is_admin: true, quota: 9999, used_quota: 100, created_at: '2024-01-01' },
  { id: '2', username: 'user1', nickname: '创作者A', is_admin: false, quota: 100, used_quota: 45, created_at: '2024-01-15' },
  { id: '3', username: 'user2', nickname: '创作者B', is_admin: false, quota: 50, used_quota: 12, created_at: '2024-02-01' },
]

// 模拟统计数据
const mockStats = {
  totalUsers: 1523,
  activeUsers: 428,
  totalVideos: 8654,
  todayVideos: 127,
}

/**
 * 管理后台页面
 */
const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState(mockUsers)
  const [loading, setLoading] = useState(false)
  const [editUser, setEditUser] = useState<typeof mockUsers[0] | null>(null)
  const [form] = Form.useForm()

  // 用户管理列配置
  const userColumns: ColumnsType<typeof mockUsers[0]> = [
    {
      title: '用户ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '昵称',
      dataIndex: 'nickname',
      key: 'nickname',
    },
    {
      title: '角色',
      dataIndex: 'is_admin',
      key: 'is_admin',
      render: (isAdmin: boolean) => (
        <Tag color={isAdmin ? 'purple' : 'blue'}>
          {isAdmin ? '管理员' : '普通用户'}
        </Tag>
      ),
    },
    {
      title: '额度',
      key: 'quota',
      render: (_, record) => (
        <span>
          已用 {record.used_quota} / {record.quota}
        </span>
      ),
    },
    {
      title: '注册时间',
      dataIndex: 'created_at',
      key: 'created_at',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setEditUser(record)
              form.setFieldsValue(record)
            }}
            className="!text-primary"
          >
            编辑
          </Button>
          <Button
            type="text"
            size="small"
            icon={<DeleteOutlined />}
            className="!text-red-500"
          >
            删除
          </Button>
        </div>
      ),
    },
  ]

  // 保存用户编辑
  const handleSaveUser = () => {
    form.validateFields().then((values) => {
      message.success('用户信息已更新')
      setEditUser(null)
      form.resetFields()
    })
  }

  return (
    <Layout className="min-h-screen bg-bg-dark">
      {/* 侧边栏 */}
      <Sider width={240} className="!bg-bg-dark border-r border-border-dark">
        <div className="p-4">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <span className="text-white font-semibold">管理后台</span>
          </div>

          <div className="space-y-2">
            <div
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors
                ${activeTab === 'users' ? 'bg-primary/20 text-primary' : 'text-text-secondary hover:bg-bg-card'}
              `}
              onClick={() => setActiveTab('users')}
            >
              <UserOutlined />
              <span>用户管理</span>
            </div>
            <div
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors
                ${activeTab === 'videos' ? 'bg-primary/20 text-primary' : 'text-text-secondary hover:bg-bg-card'}
              `}
              onClick={() => setActiveTab('videos')}
            >
              <VideoCameraOutlined />
              <span>创作记录</span>
            </div>
            <div
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors
                ${activeTab === 'stats' ? 'bg-primary/20 text-primary' : 'text-text-secondary hover:bg-bg-card'}
              `}
              onClick={() => setActiveTab('stats')}
            >
              <BarChartOutlined />
              <span>数据统计</span>
            </div>
            <div
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-colors
                ${activeTab === 'settings' ? 'bg-primary/20 text-primary' : 'text-text-secondary hover:bg-bg-card'}
              `}
              onClick={() => setActiveTab('settings')}
            >
              <SettingOutlined />
              <span>系统设置</span>
            </div>
          </div>
        </div>
      </Sider>

      {/* 内容区域 */}
      <Content className="p-6">
        {/* 统计概览 */}
        <Row gutter={16} className="mb-6">
          <Col span={6}>
            <Card className="!bg-bg-card border-border-dark">
              <Statistic
                title={<span className="text-text-secondary">总用户数</span>}
                value={mockStats.totalUsers}
                prefix={<UserOutlined className="text-primary mr-2" />}
                valueStyle={{ color: '#FFFFFF' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card className="!bg-bg-card border-border-dark">
              <Statistic
                title={<span className="text-text-secondary">活跃用户</span>}
                value={mockStats.activeUsers}
                prefix={<UserOutlined className="text-green-500 mr-2" />}
                valueStyle={{ color: '#FFFFFF' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card className="!bg-bg-card border-border-dark">
              <Statistic
                title={<span className="text-text-secondary">总创作数</span>}
                value={mockStats.totalVideos}
                prefix={<VideoCameraOutlined className="text-accent mr-2" />}
                valueStyle={{ color: '#FFFFFF' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card className="!bg-bg-card border-border-dark">
              <Statistic
                title={<span className="text-text-secondary">今日创作</span>}
                value={mockStats.todayVideos}
                prefix={<VideoCameraOutlined className="text-yellow-500 mr-2" />}
                valueStyle={{ color: '#FFFFFF' }}
              />
            </Card>
          </Col>
        </Row>

        {/* 用户管理 */}
        {activeTab === 'users' && (
          <Card
            title={<span className="text-white">用户管理</span>}
            extra={
              <Button type="primary" icon={<PlusOutlined />} className="btn-gradient">
                添加用户
              </Button>
            }
            className="!bg-bg-card border-border-dark"
          >
            <Table
              columns={userColumns}
              dataSource={users}
              rowKey="id"
              loading={loading}
              pagination={{ pageSize: 10 }}
            />
          </Card>
        )}

        {/* 创作记录 */}
        {activeTab === 'videos' && (
          <Card
            title={<span className="text-white">创作记录</span>}
            className="!bg-bg-card border-border-dark"
          >
            <div className="text-center py-12 text-text-secondary">
              创作记录列表（可按用户、时间筛选）
            </div>
          </Card>
        )}

        {/* 数据统计 */}
        {activeTab === 'stats' && (
          <Card
            title={<span className="text-white">数据统计</span>}
            className="!bg-bg-card border-border-dark"
          >
            <div className="text-center py-12 text-text-secondary">
              数据可视化图表区域
            </div>
          </Card>
        )}

        {/* 系统设置 */}
        {activeTab === 'settings' && (
          <Card
            title={<span className="text-white">系统设置</span>}
            className="!bg-bg-card border-border-dark"
          >
            <Form layout="vertical" className="max-w-xl">
              <Form.Item label={<span className="text-text-secondary">AI 模型选择</span>}>
                <Select defaultValue="gpt-4">
                  <Select.Option value="gpt-4">GPT-4</Select.Option>
                  <Select.Option value="gpt-3.5">GPT-3.5</Select.Option>
                  <Select.Option value="claude">Claude</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label={<span className="text-text-secondary">TTS 服务</span>}>
                <Select defaultValue="azure">
                  <Select.Option value="azure">Azure TTS</Select.Option>
                  <Select.Option value="火山引擎">火山引擎</Select.Option>
                  <Select.Option value="阿里云">阿里云</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label={<span className="text-text-secondary">新用户默认额度</span>}>
                <InputNumber min={1} max={1000} defaultValue={100} />
              </Form.Item>
              <Form.Item>
                <Button type="primary" className="btn-gradient">
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </Card>
        )}
      </Content>

      {/* 编辑用户弹窗 */}
      <Modal
        title="编辑用户"
        open={!!editUser}
        onCancel={() => {
          setEditUser(null)
          form.resetFields()
        }}
        onOk={handleSaveUser}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="nickname" label="昵称">
            <Input />
          </Form.Item>
          <Form.Item name="quota" label="额度">
            <InputNumber min={0} max={9999} />
          </Form.Item>
          <Form.Item name="is_admin" label="角色">
            <Select>
              <Select.Option value={false}>普通用户</Select.Option>
              <Select.Option value={true}>管理员</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  )
}

export default Admin
