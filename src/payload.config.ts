import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Music } from './collections/Music'
import { Videos } from './collections/Videos'
import { Livestreams } from './collections/Livestreams'
import { Programs } from './collections/Programs'
import { Comments } from './collections/Comments'
import { Analytics } from './collections/Analytics'
import { AuditLogs } from './collections/AuditLogs'
import CustomIcon from './components/admin/Icon'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      title: 'MetaTV Admin Panel',
      description: '',
      icons: [
        {
          rel: 'icon',
          type: 'image/png',
          url: '/favicon.ico',
        },
        {
          rel: 'apple-touch-icon',
          type: 'image/png',
          url: '/apple-touch-icon.png',
        },
      ],
    },
    components: {
      graphics: {
        Icon: CustomIcon as any,
      },
    },
    livePreview: {
      url: ({ data, collectionConfig }) => {
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
        
        if (collectionConfig?.slug === 'videos') {
          return `${baseUrl}/preview/video/${data.id}`
        }
        if (collectionConfig?.slug === 'music') {
          return `${baseUrl}/preview/music/${data.id}`
        }
        if (collectionConfig?.slug === 'livestreams') {
          return `${baseUrl}/preview/livestream/${data.id}`
        }
        if (collectionConfig?.slug === 'programs') {
          return `${baseUrl}/preview/program/${data.id}`
        }
        if (collectionConfig?.slug === 'users') {
          return `${baseUrl}/preview/user/${data.id}`
        }
        
        return `${baseUrl}/preview/${data.id}`
      },
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ],
    },
  },
  collections: [Users, Media, Music, Videos, Livestreams, Programs, Comments, Analytics, AuditLogs],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      ssl: {
        rejectUnauthorized: false, 
      },
    },
    push: true,
  }),
  sharp,
  plugins: [],
})