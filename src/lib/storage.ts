export const getStorageConfig = () => {
  const requiredEnvVars = [
    'SUPABASE_STORAGE_BUCKET',
    'SUPABASE_STORAGE_ENDPOINT',
    'SUPABASE_STORAGE_ACCESS_KEY',
    'SUPABASE_STORAGE_SECRET_KEY',
  ]

  // Check for missing environment variables in development
  if (process.env.NODE_ENV !== 'production') {
    for (const envVar of requiredEnvVars) {
      if (!process.env[envVar]) {
        console.warn(`Missing environment variable: ${envVar}`)
      }
    }
  }

  return {
    bucket: process.env.SUPABASE_STORAGE_BUCKET || 'media',
    config: {
      endpoint: process.env.SUPABASE_STORAGE_ENDPOINT || '',
      credentials: {
        accessKeyId: process.env.SUPABASE_STORAGE_ACCESS_KEY || '',
        secretAccessKey: process.env.SUPABASE_STORAGE_SECRET_KEY || '',
      },
      region: process.env.SUPABASE_STORAGE_REGION || 'eu-north-1',
      forcePathStyle: true,
    },
  }
}