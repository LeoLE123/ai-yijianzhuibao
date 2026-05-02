import React, { useState, useEffect } from 'react'
import { Card, Table, Tag, Button, Empty, Modal, message, DatePicker } from 'antd'
import {
  PlayCircleOutlined,
  DeleteOutlined,
  EyeOutlined,
  DownloadOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { ColumnsType } from 'antd/es/table'
import { getVideoHistory, deleteVideo, VideoTask } from '../api/video'

/**
 * 历史记录页面
 * 查看和管理创作历史
 */
const History: React.FC = () => {
  const navigate = useNavigate()
  const [videos, setVideos] = useState<VideoTask[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [current, setCurrent] = useState(1)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [previewVideo, setPreviewVideo] = useState<VideoTask | null>(null)

  // 加载历史记录
  const loadHistory = async (page = 1) => {
    setLoading(true)
    try {
      const result = await getVideoHistory(10, (page - 1) * 10)
      setVideos(result.items)
      setTotal(result.total)
      setCurrent(page)
    } catch (error) {
      message.error('加载历史记录失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadHistory()
  }, [])

  // 查看视频
  const handleView = (record: VideoTask) => {
    setPreviewVideo(record)
  }

  // 继续创作
  const handleContinue = (record: VideoTask) => {
    navigate('/preview')
  }

  // 删除记录
  const handleDelete = async (record: VideoTask) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这条创作记录吗？',
      onOk: async () => {
        try {
          await deleteVideo(record.id)
          message.success('删除成功')
          loadHistory(current)
        } catch (error) {
          message.error('删除失败')
        }
      },
    })
  }

  // 批量删除
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要删除的记录')
      return
    }

    Modal.confirm({
      title: '确认批量删除',
      content: `确定要删除选中的 ${selectedRowKeys.length} 条记录吗？`,
      onOk: async () => {
        try {
          await Promise.all(
            selectedRowKeys.map((id) => deleteVideo(id as string))
          )
          message.success('批量删除成功')
          setSelectedRowKeys([])
          loadHistory(current)
        } catch (error) {
          message.error('删除失败')
        }
      },
    })
  }

  // 下载视频
  const handleDownload = (record: VideoTask) => {
    if (!record.video_url) {
      message.warning('视频还未生成完成')
      return
    }

    const link = document.createElement('a')
    link.href = record.video_url
    link.download = `AI一键追爆_${record.id}.mp4`
    link.click()
    message.success('开始下载')
  }

  // 表格列配置
  const columns: ColumnsType<VideoTask> = [
    {
      title: '视频预览',
      dataIndex: 'thumbnail_url',
      key: 'thumbnail',
      width: 100,
      render: (url: string) => (
        <div
          className="w-16 h-12 rounded bg-primary/20 flex items-center justify-center cursor-pointer"
          onClick={() => setPreviewVideo(videos.find(v => v.thumbnail_url === url) || null)}
        >
          {url ? (
            <img src={url} alt="" className="w-full h-full object-cover rounded" />
          ) : (
            <PlayCircleOutlined className="text-primary text-xl" />
          )}
        </div>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const config: Record<string, { color: string; text: string }> = {
          pending: { color: 'default', text: '等待中' },
          processing: { color: 'processing', text: '处理中' },
          completed: { color: 'success', text: '已完成' },
          failed: { color: 'error', text: '失败' },
        }
        const { color, text } = config[status] || config.pending
        return <Tag color={color}>{text}</Tag>
      },
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      width: 150,
      render: (progress: number, record: VideoTask) => (
        <div className="w-full">
          <div className="h-2 bg-bg-dark rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-text-secondary text-xs">{progress}%</span>
        </div>
      ),
    },
    {
      title: '当前步骤',
      dataIndex: 'current_step',
      key: 'step',
      width: 100,
      render: (step: string) => (
        <span className="text-text-secondary capitalize">
          {step || '-'}
        </span>
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (time: string) => (
        <span className="text-text-secondary">
          {new Date(time).toLocaleString('zh-CN')}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            type="text"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleView(record)}
            className="!text-primary"
          >
            查看
          </Button>
          {record.status === 'completed' && (
            <>
              <Button
                type="text"
                size="small"
                icon={<DownloadOutlined />}
                onClick={() => handleDownload(record)}
                className="!text-accent"
              >
                下载
              </Button>
            </>
          )}
          <Button
            type="text"
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
            className="!text-red-500"
          >
            删除
          </Button>
        </div>
      ),
    },
  ]

  // 表格选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
  }

  return (
    <div className="space-y-4">
      {/* 顶部操作栏 */}
      <Card className="!bg-bg-card border-border-dark">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-white font-medium m-0">创作历史</h3>
            <p className="text-text-secondary text-sm m-0">共 {total} 条记录</p>
          </div>
          <div className="flex gap-3">
            <Button
              icon={<ReloadOutlined />}
              onClick={() => loadHistory(current)}
              className="!bg-bg-dark !border-border-dark"
            >
              刷新
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={handleBatchDelete}
              disabled={selectedRowKeys.length === 0}
            >
              批量删除
            </Button>
          </div>
        </div>
      </Card>

      {/* 历史记录表格 */}
      <Card className="!bg-bg-card border-border-dark">
        {videos.length > 0 ? (
          <Table
            columns={columns}
            dataSource={videos}
            rowKey="id"
            rowSelection={rowSelection}
            loading={loading}
            pagination={{
              current,
              total,
              pageSize: 10,
              showTotal: (total) => `共 ${total} 条`,
              showSizeChanger: false,
              onChange: loadHistory,
            }}
            className="text-white"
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

      {/* 视频预览弹窗 */}
      <Modal
        title="视频预览"
        open={!!previewVideo}
        onCancel={() => setPreviewVideo(null)}
        footer={null}
        width={800}
        className="video-preview-modal"
      >
        {previewVideo && (
          <div>
            {previewVideo.video_url ? (
              <video
                src={previewVideo.video_url}
                controls
                className="w-full rounded-lg"
                poster={previewVideo.thumbnail_url || undefined}
              />
            ) : (
              <div className="aspect-video bg-bg-dark rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <PlayCircleOutlined className="text-4xl text-text-secondary mb-2" />
                  <p className="text-text-secondary">视频还未生成完成</p>
                  <p className="text-text-secondary text-sm">请等待处理完成</p>
                </div>
              </div>
            )}
            <div className="mt-4 flex justify-between">
              <div className="text-text-secondary text-sm">
                创建时间：{new Date(previewVideo.created_at).toLocaleString('zh-CN')}
              </div>
              {previewVideo.status === 'completed' && previewVideo.video_url && (
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownload(previewVideo)}
                  className="btn-gradient"
                >
                  下载
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default History
