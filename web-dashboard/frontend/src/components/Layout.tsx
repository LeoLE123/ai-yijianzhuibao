import React, { useState } from 'react'
import { Layout, Menu, Avatar, Dropdown, Badge } from 'antd'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  HomeOutlined,
  VideoCameraOutlined,
  EditOutlined,
  AudioOutlined,
  PlayCircleOutlined,
  HistoryOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined,
  CrownOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '../store/useStore'

const { Header, Sider, Content } = Layout

/**
 * 页面布局组件
 * 左侧导航栏 + 右侧内容区
 */
const LayoutComponent: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { nickname, isAdmin, quota, usedQuota, logout } = useAuthStore()

  // 导航菜单配置
  const menuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: '工作台',
    },
    {
      key: '/parse',
      icon: <VideoCameraOutlined />,
      label: '链接解析',
    },
    {
      key: '/script',
      icon: <EditOutlined />,
      label: '脚本编辑',
    },
    {
      key: '/voice',
      icon: <AudioOutlined />,
      label: '配音选择',
    },
    {
      key: '/preview',
      icon: <PlayCircleOutlined />,
      label: '视频预览',
    },
    {
      key: '/history',
      icon: <HistoryOutlined />,
      label: '历史记录',
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: '设置',
    },
  ]

  // 用户下拉菜单
  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
    },
  ]

  // 处理菜单点击
  const handleMenuClick = (e: { key: string }) => {
    navigate(e.key)
  }

  // 处理用户菜单点击
  const handleUserMenuClick = (e: { key: string }) => {
    if (e.key === 'logout') {
      logout()
      navigate('/login')
    }
  }

  // 剩余额度
  const remainingQuota = quota - usedQuota

  return (
    <Layout className="min-h-screen bg-bg-dark">
      {/* 侧边栏 */}
      <Sider
        width={240}
        className="!bg-bg-dark border-r border-border-dark"
        theme="dark"
      >
        {/* Logo 区域 */}
        <div className="h-16 flex items-center justify-center border-b border-border-dark">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <span className="text-white font-bold text-sm">AI</span>
            </div>
            <span className="text-white font-semibold text-lg">一键追爆</span>
          </div>
        </div>

        {/* 导航菜单 */}
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={isAdmin ? [...menuItems, {
            key: '/admin',
            icon: <CrownOutlined />,
            label: '管理后台',
          }] : menuItems}
          onClick={handleMenuClick}
          className="!bg-transparent border-r-0 mt-2"
        />

        {/* 额度信息 */}
        <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-bg-card border border-border-dark">
          <div className="flex items-center justify-between mb-2">
            <span className="text-text-secondary text-sm">今日剩余额度</span>
            <Badge
              count={remainingQuota}
              showZero
              style={{
                backgroundColor: remainingQuota > 0 ? '#52c41a' : '#ff4d4f',
              }}
            />
          </div>
          <div className="w-full h-2 bg-bg-dark rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
              style={{ width: `${(remainingQuota / quota) * 100}%` }}
            />
          </div>
          <div className="text-xs text-text-secondary mt-2">
            已使用 {usedQuota} / {quota} 次
          </div>
        </div>
      </Sider>

      <Layout>
        {/* 顶部 Header */}
        <Header className="!bg-bg-card !h-16 !px-6 flex items-center justify-between border-b border-border-dark">
          {/* 左侧标题 */}
          <div className="text-lg font-medium text-white">
            {menuItems.find(item => item.key === location.pathname)?.label || 'AI一键追爆'}
          </div>

          {/* 右侧用户信息 */}
          <Dropdown
            menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
            placement="bottomRight"
          >
            <div className="flex items-center gap-3 cursor-pointer hover:bg-bg-dark px-3 py-2 rounded-lg transition-colors">
              <Avatar
                size={36}
                style={{ backgroundColor: '#7C5CFC' }}
                icon={<UserOutlined />}
              />
              <div className="hidden md:block">
                <div className="text-white text-sm font-medium">
                  {nickname || '用户'}
                </div>
                <div className="text-text-secondary text-xs">
                  {isAdmin ? '管理员' : '普通用户'}
                </div>
              </div>
            </div>
          </Dropdown>
        </Header>

        {/* 内容区域 */}
        <Content className="!bg-bg-dark !m-4 !p-6 rounded-xl overflow-auto">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default LayoutComponent
