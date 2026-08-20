'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@payloadcms/ui'

export default function AnalyticsDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<any>(null)
  const [period, setPeriod] = useState('7d')

  useEffect(() => {
    fetchStats()
  }, [period])

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/analytics/stats?period=${period}`)
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  if (!['admin', 'content-manager'].includes(user?.role || '')) {
    return <div>Access denied</div>
  }

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold' }}>Platform Analytics</h2>
        <select 
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          style={{
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #ddd',
          }}
        >
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      {stats && (
        <>
          {/* Overview Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <StatCard
              title="Total Views"
              value={stats.totalViews}
              icon="👁"
              trend={stats.viewsTrend}
              color="#3b82f6"
            />
            <StatCard
              title="Active Users"
              value={stats.activeUsers}
              icon="👥"
              trend={stats.usersTrend}
              color="#10b981"
            />
            <StatCard
              title="Watch Time"
              value={stats.totalWatchTime}
              icon="⏱"
              format="time"
              trend={stats.watchTimeTrend}
              color="#f59e0b"
            />
            <StatCard
              title="Stream Hours"
              value={stats.totalStreamHours}
              icon="🔴"
              format="time"
              trend={stats.streamTrend}
              color="#ef4444"
            />
            <StatCard
              title="New Subscribers"
              value={stats.newSubscribers}
              icon="⭐"
              trend={stats.subscribersTrend}
              color="#8b5cf6"
            />
            <StatCard
              title="Content Engagement"
              value={stats.engagementRate}
              icon="💬"
              format="percentage"
              trend={stats.engagementTrend}
              color="#ec4899"
            />
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
            {/* Views Over Time */}
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Views Over Time</h3>
              <SimpleLineChart data={stats.viewsOverTime} />
            </div>

            {/* Top Content */}
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Top Content</h3>
              <TopContentList items={stats.topContent} />
            </div>

            {/* Content Distribution */}
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Content Distribution</h3>
              <SimplePieChart data={stats.contentDistribution} />
            </div>

            {/* Device Distribution */}
            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Device Distribution</h3>
              <SimpleBarChart data={stats.deviceDistribution} />
            </div>
          </div>
        </>
      )}

      {!stats && (
        <div style={{ textAlign: 'center', padding: '48px' }}>
          <p>Loading analytics...</p>
        </div>
      )}
    </div>
  )
}

function StatCard({ title, value, icon, trend, color, format }: any) {
  const formatValue = (val: any) => {
    if (format === 'time') {
      const hours = Math.floor(val / 3600)
      const minutes = Math.floor((val % 3600) / 60)
      return `${hours}h ${minutes}m`
    }
    if (format === 'percentage') {
      return `${val}%`
    }
    return val?.toLocaleString() || '0'
  }

  return (
    <div style={{
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${color}`,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>{title}</div>
          <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatValue(value)}</div>
        </div>
        <div style={{ fontSize: '24px' }}>{icon}</div>
      </div>
      {trend && (
        <div style={{ 
          marginTop: '12px', 
          fontSize: '12px', 
          color: trend > 0 ? '#10b981' : '#ef4444',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <span>{trend > 0 ? '↑' : '↓'}</span>
          <span>{Math.abs(trend)}% vs previous period</span>
        </div>
      )}
    </div>
  )
}

function SimpleLineChart({ data }: any) {
  if (!data?.length) return <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>No data available</div>
  
  const maxValue = Math.max(...data.map((d: any) => d.value))
  
  return (
    <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '4px', padding: '0 8px' }}>
      {data.map((point: any, index: number) => {
        const height = (point.value / maxValue) * 100
        return (
          <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <div style={{
              width: '100%',
              height: `${height}%`,
              backgroundColor: '#3b82f6',
              borderRadius: '4px 4px 0 0',
              minHeight: '4px',
              transition: 'height 0.3s',
            }} />
            <div style={{ fontSize: '10px', color: '#6b7280', writingMode: 'vertical-rl' }}>
              {point.label}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function SimplePieChart({ data }: any) {
  if (!data?.length) return <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>No data available</div>
  
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {data.map((item: any, index: number) => (
        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: colors[index % colors.length],
          }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '14px', fontWeight: '500' }}>{item.label}</span>
              <span style={{ fontSize: '14px', color: '#6b7280' }}>{item.percentage}%</span>
            </div>
            <div style={{
              width: '100%',
              height: '6px',
              backgroundColor: '#f3f4f6',
              borderRadius: '3px',
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${item.percentage}%`,
                height: '100%',
                backgroundColor: colors[index % colors.length],
                borderRadius: '3px',
                transition: 'width 0.3s',
              }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function SimpleBarChart({ data }: any) {
  if (!data?.length) return <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>No data available</div>
  
  const maxValue = Math.max(...data.map((d: any) => d.value))
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {data.map((item: any, index: number) => (
        <div key={index}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '14px' }}>{item.label}</span>
            <span style={{ fontSize: '14px', fontWeight: 'bold' }}>{item.value?.toLocaleString()}</span>
          </div>
          <div style={{
            width: '100%',
            height: '24px',
            backgroundColor: '#f3f4f6',
            borderRadius: '6px',
            overflow: 'hidden',
          }}>
            <div style={{
              width: `${(item.value / maxValue) * 100}%`,
              height: '100%',
              backgroundColor: colors[index % colors.length],
              borderRadius: '6px',
              transition: 'width 0.3s',
            }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function TopContentList({ items }: any) {
  if (!items?.length) return <div style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>No data available</div>
  
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {items.map((item: any, index: number) => (
        <div key={index} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px',
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
        }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            backgroundColor: index < 3 ? '#fbbf24' : '#e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '14px',
          }}>
            {index + 1}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: '500', marginBottom: '2px' }}>{item.title}</div>
            <div style={{ fontSize: '12px', color: '#6b7280' }}>
              {item.type} • {item.views?.toLocaleString()} views
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}