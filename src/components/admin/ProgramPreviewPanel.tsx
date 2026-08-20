'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

export default function ProgramPreviewPanel() {
  const { data, initialData } = useDocumentInfo()
  const [coverArtUrl, setCoverArtUrl] = useState<string>('')
  const [bannerArtUrl, setBannerArtUrl] = useState<string>('')

  const title = data?.title || initialData?.title
  const description = data?.description || initialData?.description
  const type = data?.type || initialData?.type
  const status = data?.status || initialData?.status
  const genres = data?.genres || initialData?.genres
  const ageRating = data?.ageRating || initialData?.ageRating
  const coverArt = data?.coverArt || initialData?.coverArt
  const bannerArt = data?.bannerArt || initialData?.bannerArt
  const totalSeasons = data?.totalSeasons || initialData?.totalSeasons
  const totalEpisodes = data?.totalEpisodes || initialData?.totalEpisodes
  const releaseSchedule = data?.releaseSchedule || initialData?.releaseSchedule

  useEffect(() => {
    if (coverArt && typeof coverArt === 'object' && 'url' in coverArt) {
      setCoverArtUrl(coverArt.url as string)
    }
    if (bannerArt && typeof bannerArt === 'object' && 'url' in bannerArt) {
      setBannerArtUrl(bannerArt.url as string)
    }
  }, [coverArt, bannerArt])

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      'tv-show': '📺',
      'podcast': '🎙️',
      'web-series': '🌐',
      'documentary': '📽️',
      'music-show': '🎵',
      'talk-show': '💬'
    }
    return icons[type] || '📺'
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
        {getTypeIcon(type)} Program Preview
      </h3>

      {/* Banner */}
      {bannerArtUrl && (
        <div style={{
          width: '100%',
          height: '200px',
          borderRadius: '8px',
          overflow: 'hidden',
          marginBottom: '16px'
        }}>
          <img 
            src={bannerArtUrl} 
            alt={`${title} banner`}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      )}

      <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
        {/* Cover Art */}
        <div style={{
          width: '150px',
          height: '225px',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#2a2a2a',
          flexShrink: 0
        }}>
          {coverArtUrl ? (
            <img 
              src={coverArtUrl} 
              alt={`${title} cover`}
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
              {getTypeIcon(type)}
            </div>
          )}
        </div>

        {/* Program Info */}
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>
            {title || 'Untitled Program'}
          </h2>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
            {type && (
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                backgroundColor: '#374151',
                color: '#d1d5db'
              }}>
                {type.replace('-', ' ').toUpperCase()}
              </span>
            )}
            {status && (
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 'bold',
                backgroundColor: 
                  status === 'published' ? '#10b981' :
                  status === 'hiatus' ? '#f59e0b' :
                  status === 'ended' ? '#6b7280' :
                  '#3b82f6',
                color: 'white'
              }}>
                {status.toUpperCase()}
              </span>
            )}
            {ageRating && (
              <span style={{
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '12px',
                fontWeight: 'bold',
                border: '1px solid #4b5563',
                color: '#d1d5db'
              }}>
                {ageRating}
              </span>
            )}
          </div>

          {/* Genres */}
          {genres && Array.isArray(genres) && genres.length > 0 && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {genres.map((genre: string, index: number) => (
                <span key={index} style={{
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  backgroundColor: '#374151',
                  color: '#9ca3af'
                }}>
                  {genre}
                </span>
              ))}
            </div>
          )}

          {description && (
            <p style={{ fontSize: '14px', color: '#9ca3af', lineHeight: '1.6', marginBottom: '16px' }}>
              {typeof description === 'string' 
                ? description.substring(0, 150) + (description.length > 150 ? '...' : '')
                : 'Description available'}
            </p>
          )}

          {/* Stats Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
            gap: '12px'
          }}>
            {totalSeasons !== undefined && totalSeasons !== null && (
              <div style={{ backgroundColor: '#2a2a2a', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981' }}>{totalSeasons}</div>
                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>Seasons</div>
              </div>
            )}
            {totalEpisodes !== undefined && totalEpisodes !== null && (
              <div style={{ backgroundColor: '#2a2a2a', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#3b82f6' }}>{totalEpisodes}</div>
                <div style={{ fontSize: '11px', color: '#9ca3af', marginTop: '4px' }}>Episodes</div>
              </div>
            )}
            {releaseSchedule && (
              <div style={{ backgroundColor: '#2a2a2a', padding: '12px', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#9ca3af' }}>Schedule</div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'white', marginTop: '4px' }}>
                  {releaseSchedule}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}