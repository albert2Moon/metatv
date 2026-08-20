// src/components/admin/MusicPreviewPanel.tsx
'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

export default function MusicPreviewPanel() {
  const { data, initialData } = useDocumentInfo()
  const [audioUrl, setAudioUrl] = useState<string>('')
  const [coverArtUrl, setCoverArtUrl] = useState<string>('')

  const title = data?.title || initialData?.title
  const artist = data?.artist || initialData?.artist
  const album = data?.album || initialData?.album
  const genre = data?.genre || initialData?.genre
  const duration = data?.duration || initialData?.duration
  const explicit = data?.explicit || initialData?.explicit
  const status = data?.status || initialData?.status
  const audioFile = data?.audioFile || initialData?.audioFile
  const coverArt = data?.coverArt || initialData?.coverArt

  useEffect(() => {
    if (audioFile && typeof audioFile === 'object' && 'url' in audioFile) {
      setAudioUrl(audioFile.url as string)
    }
    if (coverArt && typeof coverArt === 'object' && 'url' in coverArt) {
      setCoverArtUrl(coverArt.url as string)
    }
  }, [audioFile, coverArt])

  const formatDuration = (seconds: number) => {
    if (!seconds) return '0:00'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div style={{
      padding: '24px',
      backgroundColor: '#1a1a1a',
      borderRadius: '8px',
      color: 'white',
      maxWidth: '800px'
    }}>
      <h3 style={{ marginBottom: '16px', fontSize: '18px', fontWeight: 'bold' }}>
        Music Preview
      </h3>

      {/* Album Art + Player */}
      <div style={{
        display: 'flex',
        gap: '24px',
        marginBottom: '24px',
        alignItems: 'center'
      }}>
        {/* Cover Art */}
        <div style={{
          width: '200px',
          height: '200px',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#2a2a2a',
          flexShrink: 0
        }}>
          {coverArtUrl ? (
            <img 
              src={coverArtUrl} 
              alt={`${title} cover art`}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              fontSize: '48px'
            }}>
              
            </div>
          )}
        </div>

        {/* Track Info */}
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '4px' }}>
            {title || 'Untitled Track'}
          </h2>
          <p style={{ fontSize: '18px', color: '#9ca3af', marginBottom: '8px' }}>
            {artist || 'Unknown Artist'}
          </p>
          {album && (
            <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
              Album: {album}
            </p>
          )}
          
          {/* Badges */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
            {genre && (
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                backgroundColor: '#374151',
                color: '#d1d5db'
              }}>
                {genre}
              </span>
            )}
            {status && (
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 'bold',
                backgroundColor: status === 'published' ? '#10b981' : '#f59e0b',
                color: 'white'
              }}>
                {status.toUpperCase()}
              </span>
            )}
            {explicit && (
              <span style={{
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '10px',
                fontWeight: 'bold',
                backgroundColor: '#ef4444',
                color: 'white'
              }}>
                E
              </span>
            )}
          </div>

          {/* Audio Player */}
          {audioUrl && (
            <div style={{
              backgroundColor: '#2a2a2a',
              padding: '12px',
              borderRadius: '8px'
            }}>
              <audio controls style={{ width: '100%' }}>
                <source src={audioUrl} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          )}
          {!audioUrl && (
            <div style={{
              backgroundColor: '#2a2a2a',
              padding: '12px',
              borderRadius: '8px',
              textAlign: 'center',
              color: '#6b7280'
            }}>
              <p style={{ margin: 0 }}>No audio file uploaded</p>
            </div>
          )}
        </div>
      </div>

      {duration && (
        <div style={{
          backgroundColor: '#2a2a2a',
          padding: '12px',
          borderRadius: '8px',
          marginTop: '16px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9ca3af', fontSize: '14px' }}>
            <span>Duration</span>
            <span style={{ color: 'white', fontWeight: 'bold' }}>{formatDuration(duration)}</span>
          </div>
        </div>
      )}
    </div>
  )
}