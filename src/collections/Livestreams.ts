import type { CollectionConfig } from 'payload'

export const Livestreams: CollectionConfig = {
  slug: 'livestreams',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'status', 'streamer', 'scheduledStart', 'viewerCount'],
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
          label: 'Stream Details',
          description: 'Basic stream information and scheduling',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
            },
            {
              name: 'description',
              type: 'richText',
            },
            {
              name: 'streamer',
              type: 'relationship',
              relationTo: 'users',
              required: true,
              admin: {
                description: 'The user who will be streaming',
              },
            },
            {
              name: 'thumbnail',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Thumbnail image for the stream',
              },
            },
            {
              name: 'status',
              type: 'select',
              options: [
                { label: 'Scheduled', value: 'scheduled' },
                { label: 'Live', value: 'live' },
                { label: 'Ended', value: 'ended' },
                { label: 'Cancelled', value: 'cancelled' },
              ],
              defaultValue: 'scheduled',
              required: true,
            },
            {
              name: 'category',
              type: 'select',
              options: [
                'Music', 'Gaming', 'Sports', 'News', 'Entertainment',
                'Education', 'Talk Show', 'Podcast', 'Event', 'Other'
              ].map(cat => ({ label: cat, value: cat.toLowerCase() })),
              admin: {
                description: 'Select the stream category',
              },
            },
            {
              name: 'isPremium',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Require premium subscription to watch',
              },
            },
          ],
        },
        {
          label: 'Schedule & Timing',
          description: 'Stream schedule and actual run times',
          fields: [
            {
              name: 'scheduledStart',
              type: 'date',
              required: true,
              admin: {
                description: 'When the stream is scheduled to begin',
                date: {
                  pickerAppearance: 'dayAndTime',
                },
              },
            },
            {
              name: 'scheduledEnd',
              type: 'date',
              admin: {
                description: 'Expected end time (optional)',
                date: {
                  pickerAppearance: 'dayAndTime',
                },
              },
            },
            {
              name: 'actualStart',
              type: 'date',
              admin: {
                description: 'When the stream actually started',
                readOnly: true,
                date: {
                  pickerAppearance: 'dayAndTime',
                },
              },
            },
            {
              name: 'actualEnd',
              type: 'date',
              admin: {
                description: 'When the stream actually ended',
                readOnly: true,
                date: {
                  pickerAppearance: 'dayAndTime',
                },
              },
            },
            {
              name: 'maxViewers',
              type: 'number',
              admin: {
                description: 'Maximum concurrent viewers allowed (optional)',
                placeholder: 'Leave empty for unlimited',
              },
            },
            {
              name: 'viewerCount',
              type: 'number',
              defaultValue: 0,
              admin: {
                description: 'Current viewer count',
                readOnly: true,
              },
            },
          ],
        },
        {
          label: 'Stream Configuration',
          description: 'Technical stream settings and URLs',
          fields: [
            {
              name: 'streamKey',
              type: 'text',
              unique: true,
              admin: {
                readOnly: true,
                description: 'Unique stream key for broadcasting',
              },
            },
            {
              name: 'rtmpUrl',
              type: 'text',
              admin: {
                readOnly: true,
                description: 'RTMP ingest URL for the streamer',
              },
            },
            {
              name: 'hlsUrl',
              type: 'text',
              admin: {
                readOnly: true,
                description: 'HLS playback URL for viewers',
              },
            },
            {
              name: 'recordingEnabled',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Record this stream for later viewing',
              },
            },
            {
              name: 'recordingUrl',
              type: 'text',
              admin: {
                readOnly: true,
                description: 'URL to the recording after stream ends',
                condition: (data) => data?.recordingEnabled === true,
              },
            },
          ],
        },
        {
          label: 'Moderation & Chat',
          description: 'Chat settings and moderation tools',
          fields: [
            {
              name: 'chatEnabled',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                description: 'Enable live chat during the stream',
              },
            },
            {
              name: 'moderators',
              type: 'relationship',
              relationTo: 'users',
              hasMany: true,
              admin: {
                description: 'Users with moderation privileges for this stream',
                condition: (data) => data?.chatEnabled === true,
              },
            },
            {
              name: 'bannedWords',
              type: 'array',
              admin: {
                description: 'Words that will be filtered from chat',
                condition: (data) => data?.chatEnabled === true,
              },
              fields: [
                {
                  name: 'word',
                  type: 'text',
                },
              ],
            },
            {
              name: 'tags',
              type: 'array',
              admin: {
                description: 'Tags to help viewers find this stream',
              },
              fields: [
                {
                  name: 'tag',
                  type: 'text',
                },
              ],
            },
          ],
        },
        {
          label: 'Preview',
          description: 'See how this stream will appear to viewers',
          fields: [
            {
              name: 'previewPanel',
              type: 'ui',
              admin: {
                components: {
                  Field: {
                    path: '@/components/admin/LivestreamPreviewPanel',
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
  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        if (operation === 'create') {
          // Generate unique stream key
          data.streamKey = `stream_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          data.rtmpUrl = `rtmp://localhost:1935/live/${data.streamKey}`
          data.hlsUrl = `http://localhost:8888/live/${data.streamKey}/index.m3u8`
        }
      },
    ],
  },
}