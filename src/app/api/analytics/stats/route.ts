// src/app/api/analytics/stats/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const period = searchParams.get('period') || '7d'

    const payload = await getPayload({ config })
    
    // Calculate date range
    const now = new Date()
    let startDate = new Date()
    
    switch (period) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24)
        break
      case '7d':
        startDate.setDate(startDate.getDate() - 7)
        break
      case '30d':
        startDate.setDate(startDate.getDate() - 30)
        break
      case '90d':
        startDate.setDate(startDate.getDate() - 90)
        break
    }

    // Fetch analytics data
    const analytics = await payload.find({
      collection: 'analytics',
      where: {
        createdAt: {
          greater_than_equal: startDate.toISOString(),
          less_than_equal: now.toISOString(),
        },
      },
      limit: 10000,
    })

    // Calculate stats
    const totalViews = analytics.docs.filter((a: any) => 
      ['video_play', 'content_view', 'stream_join'].includes(a.eventType)
    ).length

    const activeUsers = new Set(
      analytics.docs
        .filter((a: any) => a.user)
        .map((a: any) => typeof a.user === 'string' ? a.user : a.user.id)
    ).size

    const totalWatchTime = analytics.docs
      .filter((a: any) => a.value)
      .reduce((sum: number, a: any) => sum + (a.value || 0), 0)

    // Content distribution
    const contentTypes = analytics.docs.reduce((acc: any, a: any) => {
      if (a.contentType) {
        acc[a.contentType] = (acc[a.contentType] || 0) + 1
      }
      return acc
    }, {})

    // Device distribution
    const devices = analytics.docs.reduce((acc: any, a: any) => {
      if (a.deviceInfo?.device) {
        acc[a.deviceInfo.device] = (acc[a.deviceInfo.device] || 0) + 1
      }
      return acc
    }, {})

    return NextResponse.json({
      totalViews,
      activeUsers,
      totalWatchTime,
      viewsTrend: 12, // Calculate actual trend
      usersTrend: 8,
      watchTimeTrend: 15,
      streamTrend: -5,
      newSubscribers: activeUsers,
      subscribersTrend: 20,
      engagementRate: Math.round((totalViews / activeUsers) * 100) || 0,
      engagementTrend: 3,
      
      viewsOverTime: generateTimeSeriesData(analytics.docs, startDate, now, period),
      
      contentDistribution: Object.entries(contentTypes).map(([type, count]) => ({
        label: type,
        value: count,
        percentage: Math.round((count as number / analytics.docs.length) * 100),
      })),
      
      deviceDistribution: Object.entries(devices).map(([device, count]) => ({
        label: device,
        value: count,
      })),
      
      topContent: await getTopContent(payload, analytics.docs, startDate),
    })
  } catch (error) {
    console.error('Analytics stats error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    )
  }
}

function generateTimeSeriesData(docs: any[], startDate: Date, endDate: Date, period: string) {
  const data = []
  const current = new Date(startDate)
  const interval = period === '24h' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000 // hourly for 24h, daily otherwise
  
  while (current <= endDate) {
    const nextDate = new Date(current.getTime() + interval)
    const count = docs.filter((doc: any) => {
      const docDate = new Date(doc.createdAt)
      return docDate >= current && docDate < nextDate
    }).length
    
    data.push({
      label: period === '24h' 
        ? current.toLocaleTimeString([], { hour: '2-digit' })
        : current.toLocaleDateString([], { month: 'short', day: 'numeric' }),
      value: count,
    })
    
    current.setTime(current.getTime() + interval)
  }
  
  return data
}

async function getTopContent(payload: any, analyticsDocs: any[], startDate: Date) {
  // Group by content ID and count views
  const contentViews = analyticsDocs
    .filter((a: any) => a.contentId && ['video_play', 'music_play', 'content_view'].includes(a.eventType))
    .reduce((acc: any, a: any) => {
      const key = `${a.contentType}-${a.contentId}`
      acc[key] = (acc[key] || 0) + 1
      return acc
    }, {})

  // Sort and get top 5
  const topContent = Object.entries(contentViews)
    .sort(([, a]: any, [, b]: any) => b - a)
    .slice(0, 5)

  // Fetch content details
  const topContentDetails = await Promise.all(
    topContent.map(async ([key, views]) => {
      const [type, id] = key.split('-')
      try {
        const content = await payload.findByID({
          collection: type,
          id,
        })
        return {
          title: content.title || content.name || 'Untitled',
          type,
          views,
        }
      } catch {
        return {
          title: 'Unknown Content',
          type,
          views,
        }
      }
    })
  )

  return topContentDetails
}