import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 7200, 
    verify: true,
    maxLoginAttempts: 5,
    lockTime: 600 * 1000, 
  },
  admin: {
    useAsTitle: 'email',
    group: 'Admin',
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => {
      if (user?.role === 'admin') return true
      return {
        id: {
          equals: user?.id,
        },
      }
    },
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Content Manager', value: 'content-manager' },
        { label: 'Creator', value: 'creator' },
        { label: 'Moderator', value: 'moderator' },
        { label: 'Subscriber', value: 'subscriber' },
      ],
      defaultValue: 'subscriber',
      required: true,
      saveToJWT: true,
    },
    {
      name: 'displayName',
      type: 'text',
      required: true,
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'bio',
      type: 'textarea',
    },
    {
      name: 'subscriptionTier',
      type: 'select',
      options: [
        { label: 'Free', value: 'free' },
        { label: 'Premium', value: 'premium' },
        { label: 'VIP', value: 'vip' },
      ],
      defaultValue: 'free',
    },
    {
      name: 'watchlist',
      type: 'relationship',
      relationTo: ['videos', 'music', 'programs'],
      hasMany: true,
    },
    {
      name: 'likedContent',
      type: 'relationship',
      relationTo: ['videos', 'music'],
      hasMany: true,
    },
  ],
}