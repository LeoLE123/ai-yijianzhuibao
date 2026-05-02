import React, { useState, useEffect } from 'react'
import { Card, Button, Statistic, Row, Col, List, Empty, Tag, message } from 'antd'
import {
  VideoCameraOutlined,
  EditOutlined,
  PlayCircleOutlined,
  TrophyOutlined,
  FireOutlined,
  RiseOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/useStore'
import LinkInput from '../components/LinkInput'
import PlatformTag from '../components/PlatformTag'
import { useVideoParse } from '../hooks/useVideoParse'
import { getVideoHistory } from '../api/video'
import type { VideoTask } from '../api/video'

/**
 * 工作台首页
 */
const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const { nickname, quota, usedQuota } = useAuthStore()
  const { parseUrl, parseLoading } = useVideoParse()

  const [recentVideos, setRecentVideos] = useState<VideoTask[]>([])
  const [stats, setStats] = useState({
    totalCreated: 0,
    totalViews: 0,
    avgEngagement: 0,
  })

  // 获取最近创作
  useEffect(() => {
    fetchRecentVideos()
  }, [])

  const fetchRecentVideos = async () => {
    try {
      const { items } = await getVideoHistory(5, 0)
      setRecentVideos(items)
    } catch (error) {
      console.error('获取历史记录失败', error)
    }
  }

  // 处理链接解析
  const handleParse = async (url: string) => {
    const result = await parseUrl(url)
    if (result) {
      navigate('/script')
    }
  }

  // 快捷入口
  const quickActions = [
    {
      icon: <VideoCameraOutlined />,
      title: '链接解析',
      description: '粘贴短视频链接，AI自动提取文案',
      color: '#7C5CFC',
      path: '/parse',
    },
    {
      icon: <EditOutlined />,
      title: '脚本编辑',
      description: 'AI辅助修改，打造爆款脚本',
      color: '#FF6B35',
      path: '/script',
    },
    {
      icon: <PlayCircleOutlined />,
      title: '视频预览',
      description: '预览生成效果，下载成品',
      color: '#4ADE80',
      path: '/preview',
    },
  ]

  return (
    <div className="space-y-6">
      {/* 欢迎区域 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">
            你好，{nickname || '创作者'} 👋
          </h2>
          <p className="text-text-secondary">今天准备创作什么精彩内容？</p>
        </div>
        <div className="text-right">
          <div className="text-text-secondary text-sm">今日剩余额度</div>
          <div className="text-3xl font-bold text-primary">{quota - usedQuota}</div>
        </div>
      </div>

      {/* 快速入口卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {quickActions.map((action) => (
          <Card
            key={action.path}
            className="!bg-bg-card border-border-dark cursor-pointer hover:border-primary/50 transition-all card-hover"
            onClick={() => navigate(action.path)}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                style={{ backgroundColor: `${action.color}22` }}
              >
                <span style={{ color: action.color }}>{action.icon}</span>
              </div>
              <div>
                <h3 className="text-white font-medium m-0">{action.title}</h3>
                <p className="text-text-secondary text-sm m-0">{action.description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* 主输入区域 */}
      <Card className="!bg-bg-card border-border-dark gradient-border">
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-white mb-2">
            🚀 粘贴链接，开始创作
          </h3>
          <p className="text-text-secondary">
            支持抖音、小红书、快手、视频号等平台
          </p>
        </div>
        <LinkInput onParse={handleParse} loading={parseLoading} />
      </Card>

      {/* 统计和历史 */}
      <Row gutter={16}>
        {/* 统计数据 */}
        <Col xs={24} lg={14}>
          <Card title={<span className="text-white">📊 创作数据</span>} className="!bg-bg-card border-border-dark h-full">
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title={<span className="text-text-secondary">总创作数</span>}
                  value={stats.totalCreated}
                  prefix={<VideoCameraOutlined className="text-primary mr-2" />}
                  valueStyle={{ color: '#FFFFFF' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title={<span className="text-text-secondary">总播放量</span>}
                  value={stats.totalViews}
                  prefix={<PlayCircleOutlined className="text-accent mr-2" />}
                  valueStyle={{ color: '#FFFFFF' }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title={<span className="text-text-secondary">平均互动</span>}
                  value={stats.avgEngagement}
                  suffix="%"
                  prefix={<TrophyOutlined className="text-yellow-500 mr-2" />}
                  valueStyle={{ color: '#FFFFFF' }}
                />
              </Col>
            </Row>

            {/* 数据增长提示 */}
            <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
              <div className="flex items-center gap-2 text-text-secondary">
                <RiseOutlined className="text-green-500" />
                <span>较上周增长 23.5%</span>
              </div>
            </div>
          </Card>
        </Col>

        {/* 最近创作 */}
        <Col xs={24} lg={10}>
          <Card 
            title={<span className="text-white">🔥 最近创作</span>} 
            className="!bg-bg-card border-border-dark h-full"
            extra={
              <Button type="link" onClick={() => navigate('/history')} className="!text-primary">
                查看全部
              </Button>
            }
          >
            {recentVideos.length > 0 ? (
              <List
                dataSource={recentVideos}
                renderItem={(item) => (
                  <List.Item
                    className="!border-border-dark cursor-pointer hover:bg-bg-dark/50 px-2 py-3 rounded-lg transition-colors"
                    onClick={() => navigate('/preview')}
                  >
                    <List.Item.Meta
                      avatar={
                        <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                          <PlayCircleOutlined className="text-2xl text-primary" />
                        </div>
                      }
                      title={<span className="text-white text-sm">视频创作</span>}
                      description={
                        <div className="flex items-center gap-2">
                          <Tag color={item.status === 'completed' ? 'green' : 'orange'} className="m-0">
                            {item.status === 'completed' ? '已完成' : '处理中'}
                          </Tag>
                          <span className="text-text-secondary text-xs">
                            {new Date(item.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <span className="text-text-secondary">
                    暂无创作记录，开始你的第一次创作吧！
                  </span>
                }
              >
                <Button type="primary" onClick={() => navigate('/parse')} className="btn-gradient">
                  立即创作
                </Button>
              </Empty>
            )}
          </Card>
        </Col>
      </Row>

      {/* 技巧提示 */}
      <Card className="!bg-bg-card border-border-dark">
        <h3 className="text-white font-medium mb-4 flex items-center gap-2">
          <FireOutlined className="text-accent" />
          爆款创作技巧
        </h3>
        <Row gutter={[16, 16]}>
          {[
            { title: '开头3秒法则', content: '前3秒必须有强吸引力的内容，抓住观众注意力' },
            { title: '情绪共鸣', content: '在关键节点使用情绪标注，让配音更有感染力' },
            { title: '结尾CTA', content: '结尾要有明确的行动号召，引导点赞关注' },
            { title: '金句提炼', content: '提取视频中的金句，让内容更精彩' },
          ].map((tip, index) => (
            <Col xs={24} sm={12} key={index}>
              <div className="p-4 rounded-lg bg-bg-dark border border-border-dark">
                <h4 className="text-primary text-sm font-medium mb-1">{tip.title}</h4>
                <p className="text-text-secondary text-sm m-0">{tip.content}</p>
              </div>
            </Col>
          ))}
        </Row>
      </Card>
    </div>
  )
}

export default Dashboard
