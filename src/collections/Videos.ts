import type { CollectionConfig } from 'payload'

export const Videos: CollectionConfig = {
  slug: 'videos',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'status', 'premium', 'createdAt'],
    preview: (doc) => `/admin/preview/video/${doc.id}`, 
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => ['admin', 'content-manager', 'creator'].includes(user?.role || ''),
    update: ({ req: { user } }) => ['admin', 'content-manager', 'creator'].includes(user?.role || ''),
    delete: ({ req: { user } }) => ['admin', 'content-manager'].includes(user?.role || ''),
  },
  fields: [
    // --- Preview Section (appears first in admin) ---
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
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
              name: 'videoFile',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                description: 'Upload or select a video file',
              },
            },
            {
              name: 'thumbnail',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                description: 'Video thumbnail image',
              },
            },
            {
              name: 'duration',
              type: 'number',
              required: true,
              admin: {
                description: 'Duration in seconds',
                placeholder: 'e.g., 120 for 2 minutes',
              },
            },
            {
              name: 'status',
              type: 'select',
              options: [
                { label: 'Draft', value: 'draft' },
                { label: 'Processing', value: 'processing' },
                { label: 'Published', value: 'published' },
                { label: 'Archived', value: 'archived' },
              ],
              defaultValue: 'draft',
              required: true,
            },
            {
              name: 'premium',
              type: 'checkbox',
              defaultValue: false,
            },
          ],
        },
        {
          label: 'Metadata',
          fields: [
            {
              name: 'program',
              type: 'relationship',
              relationTo: 'programs',
              admin: {
                description: 'Related TV show or program',
              },
            },
            {
              name: 'season',
              type: 'number',
              admin: {
                condition: (data, siblingData) => !!siblingData?.program,
              },
            },
            {
              name: 'episode',
              type: 'number',
              admin: {
                condition: (data, siblingData) => !!siblingData?.program,
              },
            },
            {
              name: 'tags',
              type: 'array',
              fields: [
                {
                  name: 'tag',
                  type: 'text',
                },
              ],
            },
            {
              name: 'cast',
              type: 'array',
              fields: [
                {
                  name: 'name',
                  type: 'text',
                },
                {
                  name: 'role',
                  type: 'text',
                },
              ],
            },
            {
              name: 'releaseDate',
              type: 'date',
            },
            {
              name: 'ageRating',
              type: 'select',
              options: ['G', 'PG', 'PG-13', 'R', '18+'].map(rating => ({
                label: rating,
                value: rating,
              })),
            },
          ],
        },
        {
          label: 'Preview',
          description: 'See how this video will look to users',
          fields: [
            {
              name: 'previewPanel',
              type: 'ui',
              admin: {
                components: {
                  Field: {
                    path: '@/components/admin/VideoPreviewPanel',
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