import type { CollectionConfig } from 'payload'

export const Programs: CollectionConfig = {
  slug: 'programs',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'type', 'status', 'createdAt'],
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
          label: 'Program Details',
          description: 'Core program information and artwork',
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
              name: 'type',
              type: 'select',
              options: [
                { label: 'TV Show', value: 'tv-show' },
                { label: 'Podcast', value: 'podcast' },
                { label: 'Web Series', value: 'web-series' },
                { label: 'Documentary', value: 'documentary' },
                { label: 'Music Show', value: 'music-show' },
                { label: 'Talk Show', value: 'talk-show' },
              ],
              required: true,
              admin: {
                description: 'Select the type of program',
              },
            },
            {
              name: 'status',
              type: 'select',
              options: [
                { label: 'Draft', value: 'draft' },
                { label: 'Published', value: 'published' },
                { label: 'Hiatus', value: 'hiatus' },
                { label: 'Ended', value: 'ended' },
              ],
              defaultValue: 'draft',
              admin: {
                description: 'Current status of the program',
              },
            },
            {
              name: 'coverArt',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Program poster/cover image (portrait orientation)',
              },
            },
            {
              name: 'bannerArt',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Program banner image (landscape orientation)',
              },
            },
            {
              name: 'genres',
              type: 'select',
              hasMany: true,
              options: [
                'Drama', 'Comedy', 'Action', 'Horror', 'Sci-Fi', 'Fantasy',
                'Reality', 'News', 'Sports', 'Music', 'Education', 'Lifestyle'
              ].map(genre => ({ label: genre, value: genre.toLowerCase() })),
              admin: {
                description: 'Select one or more genres',
              },
            },
          ],
        },
        {
          label: 'Schedule & Details',
          description: 'Release schedule, hosts, and additional metadata',
          fields: [
            {
              name: 'releaseSchedule',
              type: 'text',
              admin: {
                description: 'e.g., "Every Monday at 8 PM" or "Weekly on Fridays"',
                placeholder: 'Describe the release schedule',
              },
            },
            {
              name: 'hosts',
              type: 'relationship',
              relationTo: 'users',
              hasMany: true,
              admin: {
                description: 'Hosts or presenters of this program',
              },
            },
            {
              name: 'totalSeasons',
              type: 'number',
              admin: {
                description: 'Total number of seasons (if applicable)',
                condition: (data) => ['tv-show', 'web-series', 'documentary'].includes(data?.type || ''),
              },
            },
            {
              name: 'totalEpisodes',
              type: 'number',
              admin: {
                description: 'Total number of episodes (if applicable)',
                condition: (data) => ['tv-show', 'web-series', 'documentary', 'podcast'].includes(data?.type || ''),
              },
            },
            {
              name: 'ageRating',
              type: 'select',
              options: ['G', 'PG', 'PG-13', 'R', '18+'].map(rating => ({
                label: rating,
                value: rating,
              })),
              admin: {
                description: 'Age rating for the content',
              },
            },
            {
              name: 'language',
              type: 'text',
              defaultValue: 'en',
              admin: {
                description: 'Primary language of the program (ISO 639-1 code)',
                placeholder: 'e.g., en, es, fr, de',
              },
            },
          ],
        },
        {
          label: 'Preview',
          description: 'See how this program will appear to viewers',
          fields: [
            {
              name: 'previewPanel',
              type: 'ui',
              admin: {
                components: {
                  Field: {
                    path: '@/components/admin/ProgramPreviewPanel',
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