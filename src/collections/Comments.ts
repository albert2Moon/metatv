import type { CollectionConfig } from 'payload'

export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    useAsTitle: 'id',
    group: 'Interactions',
    defaultColumns: ['author', 'contentType', 'createdAt', 'isFlagged'],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => {
      if (!user) return false
      return true
    },
    update: ({ req: { user } }) => {
      if (user?.role === 'admin' || user?.role === 'moderator') return true
      return {
        author: {
          equals: user?.id,
        },
      }
    },
    delete: ({ req: { user } }) => ['admin', 'moderator'].includes(user?.role || ''),
  },
  fields: [
    {
      name: 'content',
      type: 'textarea',
      required: true,
      maxLength: 1000,
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'contentType',
      type: 'select',
      options: [
        { label: 'Video', value: 'videos' },
        { label: 'Music', value: 'music' },
        { label: 'Livestream', value: 'livestreams' },
        { label: 'Program', value: 'programs' },
      ],
      required: true,
    },
    {
      name: 'contentId',
      type: 'text',
      required: true,
    },
    {
      name: 'parentComment',
      type: 'relationship',
      relationTo: 'comments',
    },
    {
      name: 'isPinned',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'isFlagged',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'flagReason',
      type: 'select',
      options: ['spam', 'harassment', 'inappropriate', 'other'].map(reason => ({
        label: reason.charAt(0).toUpperCase() + reason.slice(1),
        value: reason,
      })),
    },
    {
      name: 'likes',
      type: 'number',
      defaultValue: 0,
    },
    {
      name: 'likedBy',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
    },
  ],
}