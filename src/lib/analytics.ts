import { getPayload } from 'payload'
import config from '@payload-config'

export class AnalyticsTracker {
  private payload: any

  constructor() {
    this.initializePayload()
  }

  private async initializePayload() {
    this.payload = await getPayload({ config })
  }

  /**
   * Track a generic event
   */
  async trackEvent(params: {
    eventType: string
    userId?: string
    contentType?: string
    contentId?: string
    metadata?: Record<string, any>
    value?: number
    req?: any
  }) {
    try {
      const deviceInfo = params.req ? this.extractDeviceInfo(params.req) : {}

      await this.payload.create({
        collection: 'analytics',
        data: {
          eventType: params.eventType,
          user: params.userId,
          contentType: params.contentType,
          contentId: params.contentId,
          metadata: params.metadata || {},
          value: params.value,
          sessionId: params.req?.cookies?.get?.('session-id')?.value,
          ...deviceInfo,
          ipAddress: params.req?.headers?.get?.('x-forwarded-for') || params.req?.ip,
          userAgent: params.req?.headers?.get?.('user-agent'),
        },
      })
    } catch (error) {
      console.error('Analytics tracking error:', error)
    }
  }

  /**
   * Track video engagement
   */
  async trackVideoEngagement(params: {
    videoId: string
    userId?: string
    action: 'play' | 'pause' | 'complete' | 'seek'
    currentTime?: number
    duration?: number
    quality?: string
    playbackSpeed?: number
    req?: any
  }) {
    const eventType = `video_${params.action}`
    const watchPercentage = params.duration 
      ? Math.round((params.currentTime! / params.duration) * 100)
      : 0

    await this.trackEvent({
      eventType,
      userId: params.userId,
      contentType: 'videos',
      contentId: params.videoId,
      metadata: {
        currentTime: params.currentTime,
        duration: params.duration,
        watchPercentage,
        quality: params.quality,
        playbackSpeed: params.playbackSpeed,
      },
      value: params.currentTime,
      req: params.req,
    })
  }

  /**
   * Track music engagement
   */
  async trackMusicEngagement(params: {
    trackId: string
    userId?: string
    action: 'play' | 'pause' | 'complete' | 'skip'
    currentTime?: number
    duration?: number
    req?: any
  }) {
    const eventType = `music_${params.action}`
    const listenPercentage = params.duration
      ? Math.round((params.currentTime! / params.duration) * 100)
      : 0

    await this.trackEvent({
      eventType,
      userId: params.userId,
      contentType: 'music',
      contentId: params.trackId,
      metadata: {
        currentTime: params.currentTime,
        duration: params.duration,
        listenPercentage,
      },
      value: params.currentTime,
      req: params.req,
    })
  }

  /**
   * Track stream engagement
   */
  async trackStreamEngagement(params: {
    streamId: string
    userId?: string
    action: 'join' | 'leave' | 'chat'
    watchDuration?: number
    req?: any
  }) {
    const eventType = `stream_${params.action}`

    await this.trackEvent({
      eventType,
      userId: params.userId,
      contentType: 'livestreams',
      contentId: params.streamId,
      metadata: {
        watchDuration: params.watchDuration,
      },
      value: params.watchDuration,
      req: params.req,
    })
  }

  /**
   * Track content interaction
   */
  async trackContentInteraction(params: {
    contentId: string
    contentType: string
    userId?: string
    action: 'like' | 'share' | 'comment' | 'view'
    req?: any
  }) {
    const eventType = `content_${params.action}`

    await this.trackEvent({
      eventType,
      userId: params.userId,
      contentType: params.contentType,
      contentId: params.contentId,
      req: params.req,
    })
  }

  /**
   * Extract device info from request
   */
  private extractDeviceInfo(req: any) {
    const userAgent = req?.headers?.get?.('user-agent') || ''
    
    return {
      deviceInfo: {
        device: this.getDeviceType(userAgent),
        browser: this.getBrowser(userAgent),
        os: this.getOS(userAgent),
        screenResolution: req?.headers?.get?.('sec-ch-viewport-width') || 'unknown',
      },
    }
  }

  private getDeviceType(userAgent: string): string {
    if (/mobile/i.test(userAgent)) return 'mobile'
    if (/tablet/i.test(userAgent)) return 'tablet'
    return 'desktop'
  }

  private getBrowser(userAgent: string): string {
    if (/chrome/i.test(userAgent)) return 'Chrome'
    if (/firefox/i.test(userAgent)) return 'Firefox'
    if (/safari/i.test(userAgent)) return 'Safari'
    if (/edge/i.test(userAgent)) return 'Edge'
    return 'Unknown'
  }

  private getOS(userAgent: string): string {
    if (/windows/i.test(userAgent)) return 'Windows'
    if (/mac/i.test(userAgent)) return 'macOS'
    if (/linux/i.test(userAgent)) return 'Linux'
    if (/android/i.test(userAgent)) return 'Android'
    if (/ios/i.test(userAgent)) return 'iOS'
    return 'Unknown'
  }
}

// Singleton instance
export const analytics = new AnalyticsTracker()