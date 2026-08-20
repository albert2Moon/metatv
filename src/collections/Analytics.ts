import type { CollectionConfig } from 'payload'

export const Analytics: CollectionConfig = {
  slug: 'analytics',
  admin: {
    useAsTitle: 'eventType',
    group: 'Analytics',
    defaultColumns: ['eventType', 'user', 'contentType', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => ['admin', 'content-manager'].includes(user?.role || ''),
    create: () => true, 
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'eventType',
      type: 'select',
      options: [
        // Video Events
        { label: 'Video Play', value: 'video_play' },
        { label: 'Video Pause', value: 'video_pause' },
        { label: 'Video Complete', value: 'video_complete' },
        { label: 'Video Seek', value: 'video_seek' },
        
        // Music Events
        { label: 'Music Play', value: 'music_play' },
        { label: 'Music Pause', value: 'music_pause' },
        { label: 'Music Complete', value: 'music_complete' },
        { label: 'Music Skip', value: 'music_skip' },
        
        // Stream Events
        { label: 'Stream Join', value: 'stream_join' },
        { label: 'Stream Leave', value: 'stream_leave' },
        { label: 'Stream Chat', value: 'stream_chat' },
        
        // User Events
        { label: 'User Sign Up', value: 'user_signup' },
        { label: 'User Login', value: 'user_login' },
        { label: 'User Logout', value: 'user_logout' },
        { label: 'User Subscribe', value: 'user_subscribe' },
        
        // Content Events
        { label: 'Content Like', value: 'content_like' },
        { label: 'Content Share', value: 'content_share' },
        { label: 'Content Comment', value: 'content_comment' },
        { label: 'Content View', value: 'content_view' },
        
        // System Events
        { label: 'Error', value: 'error' },
        { label: 'Performance', value: 'performance' },
        { label: 'Admin Action', value: 'admin_action' },
      ],
      required: true,
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: 'User who triggered the event',
      },
    },
    {
      name: 'contentType',
      type: 'select',
      options: [
        { label: 'Video', value: 'videos' },
        { label: 'Music', value: 'music' },
        { label: 'Livestream', value: 'livestreams' },
        { label: 'Program', value: 'programs' },
        { label: 'User', value: 'users' },
        { label: 'System', value: 'system' },
      ],
    },
    {
      name: 'contentId',
      type: 'text',
      admin: {
        description: 'ID of the related content',
      },
    },
    {
      name: 'metadata',
      type: 'json',
      admin: {
        description: 'Additional event data (duration, quality, device, etc.)',
      },
    },
    {
      name: 'sessionId',
      type: 'text',
      admin: {
        description: 'User session identifier',
      },
    },
    {
      name: 'deviceInfo',
      type: 'group',
      fields: [
        {
          name: 'device',
          type: 'select',
          options: ['desktop', 'mobile', 'tablet', 'unknown'].map(d => ({
            label: d.charAt(0).toUpperCase() + d.slice(1),
            value: d,
          })),
        },
        {
          name: 'browser',
          type: 'text',
        },
        {
          name: 'os',
          type: 'text',
        },
        {
          name: 'screenResolution',
          type: 'text',
        },
      ],
    },
    {
      name: 'ipAddress',
      type: 'text',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'userAgent',
      type: 'textarea',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'value',
      type: 'number',
      admin: {
        description: 'Numeric value associated with event (watch time, etc.)',
      },
    },
  ],
  timestamps: true,
}