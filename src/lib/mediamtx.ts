import crypto from 'crypto'

export class MediaMTXManager {
  private apiUrl: string
  private apiToken: string

  constructor() {
    this.apiUrl = process.env.MEDIASMTX_API_URL || 'http://localhost:9997'
    this.apiToken = process.env.MEDIASMTX_API_TOKEN || ''
  }

  /**
   * Generate a secure stream key
   */
  generateStreamKey(): string {
    const timestamp = Date.now().toString(36)
    const random = crypto.randomBytes(16).toString('hex')
    return `stream_${timestamp}_${random}`
  }

  /**
   * Create a new stream configuration in MediaMTX
   */
  async createStream(streamKey: string, options?: {
    record?: boolean
    maxDuration?: number
  }): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/v3/config/paths/add/${streamKey}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source: `rtmp://localhost:1935/live/${streamKey}`,
          runOnDemand: true,
          runOnReady: '',
          record: options?.record || false,
        }),
      })
      
      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Failed to create stream: ${error}`)
      }

      console.log(`Stream created successfully: ${streamKey}`)
    } catch (error) {
      console.error('Error creating stream in MediaMTX:', error)
      throw error
    }
  }

  /**
   * Delete a stream configuration from MediaMTX
   */
  async deleteStream(streamKey: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/v3/config/paths/delete/${streamKey}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
        },
      })
      
      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Failed to delete stream: ${error}`)
      }

      console.log(`Stream deleted successfully: ${streamKey}`)
    } catch (error) {
      console.error('Error deleting stream in MediaMTX:', error)
      throw error
    }
  }

  /**
   * Get current stream status
   */
  async getStreamStatus(streamKey: string) {
    try {
      const response = await fetch(`${this.apiUrl}/v3/paths/get/${streamKey}`, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
        },
      })
      
      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Failed to get stream status: ${error}`)
      }
      
      const data = await response.json()
      
      return {
        isActive: data.ready,
        readers: data.readers || [],
        sourceReady: data.sourceReady || false,
        bytesReceived: data.bytesReceived || 0,
        bytesSent: data.bytesSent || 0,
        tracks: data.tracks || [],
      }
    } catch (error) {
      console.error('Error getting stream status:', error)
      throw error
    }
  }

  /**
   * List all active streams
   */
  async listActiveStreams() {
    try {
      const response = await fetch(`${this.apiUrl}/v3/paths/list`, {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
        },
      })
      
      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Failed to list streams: ${error}`)
      }
      
      const data = await response.json()
      return data.items || {}
    } catch (error) {
      console.error('Error listing streams:', error)
      throw error
    }
  }

  /**
   * Kick a viewer from a stream
   */
  async kickViewer(streamKey: string, viewerId: string): Promise<void> {
    try {
      const response = await fetch(
        `${this.apiUrl}/v3/paths/kick/${streamKey}/${viewerId}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
          },
        }
      )
      
      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Failed to kick viewer: ${error}`)
      }
    } catch (error) {
      console.error('Error kicking viewer:', error)
      throw error
    }
  }

  /**
   * Start recording a stream
   */
  async startRecording(streamKey: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/v3/config/paths/patch/${streamKey}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          record: true,
        }),
      })
      
      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Failed to start recording: ${error}`)
      }
    } catch (error) {
      console.error('Error starting recording:', error)
      throw error
    }
  }

  /**
   * Stop recording a stream
   */
  async stopRecording(streamKey: string): Promise<void> {
    try {
      const response = await fetch(`${this.apiUrl}/v3/config/paths/patch/${streamKey}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          record: false,
        }),
      })
      
      if (!response.ok) {
        const error = await response.text()
        throw new Error(`Failed to stop recording: ${error}`)
      }
    } catch (error) {
      console.error('Error stopping recording:', error)
      throw error
    }
  }

  /**
   * Get recording path
   */
  getRecordingPath(streamKey: string): string {
    return `recordings/${streamKey}/`
  }

  /**
   * Generate RTMP and HLS URLs for a stream
   */
  getStreamUrls(streamKey: string) {
    return {
      rtmpUrl: `rtmp://localhost:1935/live/${streamKey}`,
      hlsUrl: `http://localhost:8888/live/${streamKey}/index.m3u8`,
      webrtcUrl: `http://localhost:8889/${streamKey}`,
      rtspUrl: `rtsp://localhost:8554/${streamKey}`,
    }
  }
}