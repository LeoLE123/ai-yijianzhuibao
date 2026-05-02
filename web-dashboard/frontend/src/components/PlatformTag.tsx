import React from 'react'
import { Tag } from 'antd'
import { Platform } from '../api/video-parse'

// 平台配置
const platformConfig: Record<Platform, { name: string; color: string; icon: string }> = {
  douyin: {
    name: '抖音',
    color: '#00f2ea',
    icon: '🎵',
  },
  xiaohongshu: {
    name: '小红书',
    color: '#fe2c55',
    icon: '📕',
  },
  kuaishou: {
    name: '快手',
    color: '#ff4906',
    icon: '📱',
  },
  shipinhao: {
    name: '视频号',
    color: '#07c160',
    icon: '🎬',
  },
  unknown: {
    name: '未知平台',
    color: '#999',
    icon: '❓',
  },
}

interface PlatformTagProps {
  platform: Platform
  size?: 'small' | 'default' | 'large'
  showIcon?: boolean
}

/**
 * 平台标签组件
 * 显示视频来源平台（抖音/小红书/快手/视频号）
 */
const PlatformTag: React.FC<PlatformTagProps> = ({
  platform,
  size = 'default',
  showIcon = true,
}) => {
  const config = platformConfig[platform] || platformConfig.unknown

  const sizeStyles = {
    small: { fontSize: 10, padding: '2px 6px' },
    default: { fontSize: 12, padding: '4px 10px' },
    large: { fontSize: 14, padding: '6px 14px' },
  }

  return (
    <Tag
      style={{
        background: `linear-gradient(135deg, ${config.color}22, ${config.color}44)`,
        borderColor: config.color,
        color: config.color,
        borderRadius: 20,
        ...sizeStyles[size],
      }}
    >
      {showIcon && <span className="mr-1">{config.icon}</span>}
      {config.name}
    </Tag>
  )
}

export default PlatformTag
