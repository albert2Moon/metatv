import type { CollectionConfig } from 'payload'
import { uploadToSupabase, deleteFromSupabase } from '../lib/supabase-storage'
import fs from 'fs'
import path from 'path'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  upload: {
    staticDir: 'media',
    disableLocalStorage: false,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
      },
      {
        name: 'card',
        width: 768,
        height: 1024,
        position: 'centre',
      },
      {
        name: 'tablet',
        width: 1024,
        height: undefined,
        position: 'centre',
      },
    ],
    mimeTypes: ['image/*', 'audio/*', 'video/*'],
    adminThumbnail: 'thumbnail',
  },
  hooks: {
    beforeChange: [
      async ({ data, req, operation }) => {
        if (operation !== 'create') return data
        
        if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return data
        
        if (!data.filename || data.supabaseUrl) return data

        try {
          const filePath = path.join(process.cwd(), 'media', data.filename)
          
          if (!fs.existsSync(filePath)) {
            console.warn('File not found locally:', filePath)
            return data
          }

          const fileBuffer = fs.readFileSync(filePath)
          const supabaseFilename = `${Date.now()}-${data.filename}`
          
          const supabaseUrl = await uploadToSupabase(
            fileBuffer,
            supabaseFilename,
            data.mimeType || 'application/octet-stream'
          )
          
          console.log('Successfully uploaded to Supabase:', supabaseUrl)
          
          return {
            ...data,
            supabaseUrl,
          }
        } catch (error) {
          console.error('Failed to upload to Supabase:', error)
          return data
        }
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        if (process.env.SUPABASE_SERVICE_ROLE_KEY && doc.supabaseUrl) {
          try {
            const urlParts = doc.supabaseUrl.split('/')
            const supabaseFilename = urlParts[urlParts.length - 1]
            await deleteFromSupabase(supabaseFilename)
            console.log('Successfully deleted from Supabase:', supabaseFilename)
          } catch (error) {
            console.error('Failed to delete from Supabase:', error)
          }
        }
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'text',
    },
    {
      name: 'credit',
      type: 'text',
    },
    {
      name: 'supabaseUrl',
      type: 'text',
      admin: {
        readOnly: true,
        description: 'Automatically synced to Supabase storage',
      },
    },
  ],
}