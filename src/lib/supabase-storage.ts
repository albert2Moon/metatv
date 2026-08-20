// src/lib/supabase-storage.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js'

let supabaseInstance: SupabaseClient | null = null

function getSupabaseClient(): SupabaseClient {
  if (supabaseInstance) return supabaseInstance

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://repdwvidgouhbfuppmed.supabase.co'
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for storage operations')
  }

  supabaseInstance = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return supabaseInstance
}

/**
 * Upload a single file to Supabase Storage
 */
export async function uploadToSupabase(
  file: Buffer | Blob,
  filename: string,
  mimeType: string,
  folder: string = 'media'
): Promise<string> {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  // Sanitize filename for production
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
  const filePath = `${folder}/${sanitizedFilename}`
  
  const { data, error } = await client.storage
    .from(bucket)
    .upload(filePath, file, {
      contentType: mimeType,
      upsert: true,
      cacheControl: '3600', // Cache for 1 hour
    })

  if (error) {
    console.error('Supabase upload error:', error)
    throw error
  }

  const { data: { publicUrl } } = client.storage
    .from(bucket)
    .getPublicUrl(filePath)

  return publicUrl
}

/**
 * Delete a single file from Supabase Storage
 */
export async function deleteFromSupabase(filename: string, folder: string = 'media'): Promise<void> {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
  const filePath = `${folder}/${sanitizedFilename}`
  
  const { error } = await client.storage
    .from(bucket)
    .remove([filePath])

  if (error) {
    console.error('Supabase delete error:', error)
    throw error
  }
}

/**
 * Upload multiple files in parallel
 */
export async function batchUploadToSupabase(
  files: Array<{ buffer: Buffer; filename: string; mimeType: string }>,
  folder: string = 'media'
): Promise<string[]> {
  const uploads = files.map(file => 
    uploadToSupabase(file.buffer, file.filename, file.mimeType, folder)
  )
  return Promise.all(uploads)
}

/**
 * Delete multiple files in batch
 */
export async function batchDeleteFromSupabase(
  filenames: string[],
  folder: string = 'media'
): Promise<void> {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  const filePaths = filenames.map(filename => {
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
    return `${folder}/${sanitizedFilename}`
  })
  
  const { error } = await client.storage
    .from(bucket)
    .remove(filePaths)

  if (error) {
    console.error('Supabase batch delete error:', error)
    throw error
  }
}

/**
 * Check if a file exists in the bucket
 */
export async function fileExistsInSupabase(
  filename: string,
  folder: string = 'media'
): Promise<boolean> {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
  
  try {
    const { data, error } = await client.storage
      .from(bucket)
      .list(folder, {
        search: sanitizedFilename,
        limit: 1,
      })

    if (error) {
      console.error('Supabase file check error:', error)
      return false
    }

    return data.some(file => file.name === sanitizedFilename)
  } catch (error) {
    console.error('Failed to check file existence:', error)
    return false
  }
}

/**
 * Generate a signed URL for temporary private access
 */
export async function getSignedSupabaseUrl(
  filename: string,
  folder: string = 'media',
  expiresIn: number = 3600 // 1 hour default
): Promise<string> {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
  const filePath = `${folder}/${sanitizedFilename}`
  
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUrl(filePath, expiresIn)

  if (error) {
    console.error('Supabase signed URL error:', error)
    throw error
  }

  return data.signedUrl
}

/**
 * Get file metadata from Supabase
 */
export async function getFileMetadataFromSupabase(
  filename: string,
  folder: string = 'media'
) {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
  
  try {
    const { data, error } = await client.storage
      .from(bucket)
      .list(folder, {
        search: sanitizedFilename,
        limit: 1,
      })

    if (error || !data.length) {
      return null
    }

    const file = data[0]
    return {
      name: file.name,
      size: file.metadata?.size || 0,
      mimeType: file.metadata?.mimetype || 'unknown',
      lastModified: file.metadata?.lastModified || file.created_at,
      createdAt: file.created_at,
      updatedAt: file.updated_at,
      id: file.id,
    }
  } catch (error) {
    console.error('Failed to get file metadata:', error)
    return null
  }
}

/**
 * Copy a file within the bucket
 */
export async function copyFileInSupabase(
  sourceFilename: string,
  destinationFilename: string,
  sourceFolder: string = 'media',
  destinationFolder: string = 'media'
): Promise<string> {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  const sanitizedSource = sourceFilename.replace(/[^a-zA-Z0-9.-]/g, '_')
  const sanitizedDest = destinationFilename.replace(/[^a-zA-Z0-9.-]/g, '_')
  
  const sourcePath = `${sourceFolder}/${sanitizedSource}`
  const destPath = `${destinationFolder}/${sanitizedDest}`
  
  const { error } = await client.storage
    .from(bucket)
    .copy(sourcePath, destPath)

  if (error) {
    console.error('Supabase copy error:', error)
    throw error
  }

  const { data: { publicUrl } } = client.storage
    .from(bucket)
    .getPublicUrl(destPath)

  return publicUrl
}

/**
 * Move a file within the bucket (copy then delete)
 */
export async function moveFileInSupabase(
  sourceFilename: string,
  destinationFilename: string,
  sourceFolder: string = 'media',
  destinationFolder: string = 'media'
): Promise<string> {
  const newUrl = await copyFileInSupabase(
    sourceFilename,
    destinationFilename,
    sourceFolder,
    destinationFolder
  )
  
  await deleteFromSupabase(sourceFilename, sourceFolder)
  
  return newUrl
}

/**
 * List all files in a folder
 */
export async function listFilesInSupabase(
  folder: string = 'media',
  limit: number = 100,
  offset: number = 0
) {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  const { data, error } = await client.storage
    .from(bucket)
    .list(folder, {
      limit,
      offset,
      sortBy: { column: 'created_at', order: 'desc' },
    })

  if (error) {
    console.error('Supabase list files error:', error)
    throw error
  }

  return data
}

/**
 * Get the total size of files in a folder
 */
export async function getFolderSize(
  folder: string = 'media'
): Promise<number> {
  const files = await listFilesInSupabase(folder, 1000)
  
  return files.reduce((total, file) => {
    return total + (file.metadata?.size || 0)
  }, 0)
}

/**
 * Create a signed upload URL (for client-side direct uploads)
 */
export async function createSignedUploadUrl(
  filename: string,
  folder: string = 'media'
) {
  const client = getSupabaseClient()
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'media'
  
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.-]/g, '_')
  const filePath = `${folder}/${sanitizedFilename}`
  
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUploadUrl(filePath)

  if (error) {
    console.error('Supabase signed upload URL error:', error)
    throw error
  }

  return {
    signedUrl: data.signedUrl,
    token: data.token,
    path: filePath,
  }
}

/**
 * Generate a unique filename to prevent collisions
 */
export function generateUniqueFilename(originalFilename: string): string {
  const timestamp = Date.now()
  const randomStr = Math.random().toString(36).substring(2, 10)
  const sanitized = originalFilename.replace(/[^a-zA-Z0-9.-]/g, '_')
  const ext = sanitized.split('.').pop()
  const nameWithoutExt = sanitized.replace(`.${ext}`, '')
  
  return `${timestamp}-${randomStr}-${nameWithoutExt}.${ext}`
}

/**
 * Validate file before upload
 */
export function validateFile(
  file: { size: number; type: string },
  maxSizeInMB: number = 500
): { valid: boolean; error?: string } {
  const maxSize = maxSizeInMB * 1024 * 1024 // Convert to bytes
  
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeInMB}MB limit`,
    }
  }
  
  // Add more validation as needed (file type, dimensions for images, etc.)
  
  return { valid: true }
}