// src/components/admin/VideoPreviewPanel.tsx
'use client'

import { useDocumentInfo, useField } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

export default function VideoPreviewPanel() {
  const { data, initialData } = useDocumentInfo()
  const [videoUrl, setVideoUrl] = useState<string>('')
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('')
  
  // Get field values
  const title = data?.title || initialData?.title
  const description = data?.description || initialData?.description
  const status = data?.status || initialData?.status
  const premium = data?.premium || initialData?.premium
  const duration = data?.duration || initialData?.duration
  const videoFile = data?.videoFile || initialData?.videoFile
  const thumbnail = data?.thumbnail || initialData?.thumbnail

  useEffect(() => {
    // Get video URL
    if (videoFile && typeof videoFile === 'object' && 'url' in videoFile) {
      setVideoUrl(videoFile.url as string)
    }
    
    // Get thumbnail URL
    if (thumbnail && typeof thumbnail === 'object' && 'url' in thumbnail) {
      setThumbnailUrl(thumbnail.url as string)
    }
  }, [videoFile, thumbnail])

  const formatDuration = (seconds: number) => {
    if (!seconds) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="preview-container" style={{ 
      padding: '24px',
      backgroundColor: '#1a1a1a',
      borderRadius: '8px',
      color: 'white',
      maxWidth: '800px'
    }}>
      <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 'bold' }}>
        Video Preview
      </h3>

      {/* Video Player */}
      <div style={{
        aspectRatio: '16/9',
        backgroundColor: '#000',
        borderRadius: '8px',
        overflow: 'hidden',
        marginBottom: '16px',
        position: 'relative'
      }}>
        {videoUrl ? (
          <video
            controls
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            poster={thumbnailUrl}
          >
            <source src={videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        ) : (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            backgroundColor: '#2a2a2a'
          }}>
            {thumbnailUrl ? (
              <img 
                src={thumbnailUrl} 
                alt="Video thumbnail"
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }}
              />
            ) : (
              <div style={{ textAlign: 'center', color: '#666' }}>
                <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎬</div>
                <p>No video uploaded yet</p>
              </div>
            )}
            {!videoUrl && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                backgroundColor: 'rgba(0,0,0,0.8)',
                padding: '12px 24px',
                borderRadius: '8px'
              }}>
                <p style={{ margin: 0, fontSize: '14px' }}>Upload a video to see preview</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Video Info */}
      <div style={{ padding: '0 8px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
          {title || 'Untitled Video'}
        </h2>
        
        {/* Badges */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          {status && (
            <span style={{
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 'bold',
              backgroundColor: 
                status === 'published' ? '#10b981' :
                status === 'draft' ? '#f59e0b' :
                status === 'processing' ? '#3b82f6' :
                '#6b7280',
              color: 'white'
            }}>
              {status.toUpperCase()}
            </span>
          )}
          
          {premium && (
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
          
          {duration && (
            <span style={{
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              color: '#d1d5db',
              border: '1px solid #4b5563'
            }}>
              {formatDuration(duration)}
            </span>
          )}
        </div>

        {/* Description Preview */}
        {description && (
          <div style={{
            backgroundColor: '#2a2a2a',
            padding: '12px',
            borderRadius: '8px',
            marginBottom: '16px'
          }}>
            <p style={{ margin: 0, fontSize: '14px', lineHeight: '1.6', color: '#d1d5db' }}>
              {typeof description === 'string' 
                ? description.substring(0, 200) + (description.length > 200 ? '...' : '')
                : 'Description available'
              }
            </p>
          </div>
        )}

        {/* Quick Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
          gap: '12px',
          marginTop: '16px'
        }}>
          <div style={{ 
            backgroundColor: '#2a2a2a', 
            padding: '12px', 
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>0</div>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Views</div>
          </div>
          <div style={{ 
            backgroundColor: '#2a2a2a', 
            padding: '12px', 
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444' }}>0</div>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Likes</div>
          </div>
          <div style={{ 
            backgroundColor: '#2a2a2a', 
            padding: '12px', 
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>0</div>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '4px' }}>Comments</div>
          </div>
        </div>
      </div>
    </div>
  )
}