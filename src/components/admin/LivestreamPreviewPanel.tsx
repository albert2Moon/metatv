// src/components/admin/LivestreamPreviewPanel.tsx
'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

export default function LivestreamPreviewPanel() {
  const { data, initialData } = useDocumentInfo()
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('')

  const title = data?.title || initialData?.title
  const status = data?.status || initialData?.status
  const scheduledStart = data?.scheduledStart || initialData?.scheduledStart
  const category = data?.category || initialData?.category
  const isPremium = data?.isPremium || initialData?.isPremium
  const thumbnail = data?.thumbnail || initialData?.thumbnail

  useEffect(() => {
    if (thumbnail && typeof thumbnail === 'object' && 'url' in thumbnail) {
      setThumbnailUrl(thumbnail.url as string)
    }
  }, [thumbnail])

  const isLive = status === 'live'
  const isScheduled = status === 'scheduled'

  return (
    <div style={{
      padding: '24px',
      backgroundColor: '#1a1a1a',
      borderRadius: '8px',
      color: 'white',
      maxWidth: '800px'
    }}>
      <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 'bold' }}>
        Livestream Preview
      </h3>

      {/* Stream Player Preview */}
      <div style={{
        aspectRatio: '16/9',
        backgroundColor: '#000',
        borderRadius: '8px',
        overflow: 'hidden',
        marginBottom: '16px',
        position: 'relative'
      }}>
        {isLive ? (
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔴</div>
              <p style={{ fontSize: '18px', fontWeight: 'bold' }}>LIVE NOW</p>
            </div>
            {/* Live Badge */}
            <div style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              backgroundColor: '#ef4444',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold',
              animation: 'pulse 2s infinite'
            }}>
              LIVE
            </div>
          </div>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            position: 'relative'
          }}>
            {thumbnailUrl ? (
              <img 
                src={thumbnailUrl} 
                alt="Stream thumbnail"
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }}
              />
            ) : null}
            <div style={{
              position: 'absolute',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '48px', marginBottom: '8px' }}>
                {isScheduled ? '📅' : '📺'}
              </div>
              <p style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {isScheduled ? 'Starting Soon' : 'Offline'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Stream Info */}
      <div style={{ padding: '0 8px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
          {title || 'Untitled Stream'}
        </h2>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {status && (
            <span style={{
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold',
              backgroundColor: 
                status === 'live' ? '#ef4444' :
                status === 'scheduled' ? '#3b82f6' :
                status === 'ended' ? '#6b7280' :
                '#f59e0b',
              color: 'white'
            }}>
              {status.toUpperCase()}
            </span>
          )}
          {category && (
            <span style={{
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              backgroundColor: '#374151',
              color: '#d1d5db'
            }}>
              {category}
            </span>
          )}
          {isPremium && (
            <span style={{
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold',
              backgroundColor: '#8b5cf6',
              color: 'white'
            }}>
              PREMIUM
            </span>
          )}
        </div>

        {scheduledStart && (
          <div style={{
            backgroundColor: '#2a2a2a',
            padding: '12px',
            borderRadius: '8px',
            marginTop: '16px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af', fontSize: '14px' }}>
              <span>Scheduled Start</span>
              <span style={{ color: 'white', fontWeight: 'bold' }}>
                {new Date(scheduledStart).toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}