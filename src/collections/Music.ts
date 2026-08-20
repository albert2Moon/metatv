import type { CollectionConfig } from 'payload'

export const Music: CollectionConfig = {
  slug: 'music',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'artist', 'genre', 'status', 'createdAt'],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => ['admin', 'content-manager', 'creator'].includes(user?.role || ''),
    update: ({ req: { user } }) => ['admin', 'content-manager', 'creator'].includes(user?.role || ''),
    delete: ({ req: { user } }) => ['admin', 'content-manager'].includes(user?.role || ''),
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Track Details',
          description: 'Music track information and metadata',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
            },
            {
              name: 'artist',
              type: 'text',
              required: true,
            },
            {
              name: 'album',
              type: 'text',
            },
            {
              name: 'genre',
              type: 'select',
              options: [
                'Pop', 'Rock', 'Hip Hop', 'R&B', 'Jazz', 'Classical',
                'Electronic', 'Country', 'Folk', 'Latin', 'Reggae',
                'Afrobeats', 'Amapiano', 'Gospel', 'Alternative', 'Indie'
              ].map(genre => ({ label: genre, value: genre.toLowerCase() })),
            },
            {
              name: 'audioFile',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                description: 'Upload the audio track (MP3, WAV, etc.)',
              },
            },
            {
              name: 'coverArt',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                description: 'Album or track cover art',
              },
            },
            {
              name: 'duration',
              type: 'number',
              required: true,
              admin: {
                description: 'Duration in seconds',
                placeholder: 'e.g., 240 for 4 minutes',
              },
            },
            {
              name: 'explicit',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Does this track contain explicit content?',
              },
            },
            {
              name: 'status',
              type: 'select',
              options: [
                { label: 'Draft', value: 'draft' },
                { label: 'Published', value: 'published' },
                { label: 'Archived', value: 'archived' },
              ],
              defaultValue: 'draft',
              required: true,
            },
            {
              name: 'releaseDate',
              type: 'date',
              admin: {
                description: 'Official release date of the track',
              },
            },
            {
              name: 'lyrics',
              type: 'textarea',
              admin: {
                description: 'Song lyrics (optional)',
              },
            },
          ],
        },
        {
          label: 'Metadata & Relations',
          description: 'Tags, featured artists, and related programs',
          fields: [
            {
              name: 'tags',
              type: 'array',
              admin: {
                description: 'Add tags to categorize the track',
              },
              fields: [
                {
                  name: 'tag',
                  type: 'text',
                },
              ],
            },
            {
              name: 'featuredArtists',
              type: 'relationship',
              relationTo: 'users',
              hasMany: true,
              admin: {
                description: 'Featured artists on this track',
              },
            },
            {
              name: 'relatedPrograms',
              type: 'relationship',
              relationTo: 'programs',
              hasMany: true,
              admin: {
                description: 'TV shows or programs this track is associated with',
              },
            },
          ],
        },
        {
          label: 'Preview',
          description: 'See how this track will appear to users',
          fields: [
            {
              name: 'previewPanel',
              type: 'ui',
              admin: {
                components: {
                  Field: {
                    path: '@/components/admin/MusicPreviewPanel',
                    clientProps: {},
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
}