import type { CollectionConfig } from 'payload'

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: {
    useAsTitle: 'action',
    group: 'Admin',
    defaultColumns: ['action', 'user', 'collection', 'status', 'createdAt'],
    description: 'System audit trail for all administrative actions',
  },
  access: {
    read: ({ req: { user } }) => ['admin'].includes(user?.role || ''),
    create: () => true, 
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'action',
      type: 'select',
      options: [
        // CRUD Operations
        { label: 'Create', value: 'create' },
        { label: 'Update', value: 'update' },
        { label: 'Delete', value: 'delete' },
        { label: 'Read', value: 'read' },
        
        // Auth Operations
        { label: 'Login', value: 'login' },
        { label: 'Logout', value: 'logout' },
        { label: 'Failed Login', value: 'failed_login' },
        { label: 'Password Reset', value: 'password_reset' },
        
        // Content Operations
        { label: 'Publish', value: 'publish' },
        { label: 'Archive', value: 'archive' },
        { label: 'Unpublish', value: 'unpublish' },
        
        // User Operations
        { label: 'User Create', value: 'user_create' },
        { label: 'User Update', value: 'user_update' },
        { label: 'User Delete', value: 'user_delete' },
        { label: 'Role Change', value: 'role_change' },
        
        // Stream Operations
        { label: 'Stream Start', value: 'stream_start' },
        { label: 'Stream Stop', value: 'stream_stop' },
        { label: 'Stream Ban', value: 'stream_ban' },
        
        // System Operations
        { label: 'Config Change', value: 'config_change' },
        { label: 'System Error', value: 'system_error' },
        { label: 'Backup', value: 'backup' },
        { label: 'Import', value: 'import' },
        { label: 'Export', value: 'export' },
      ],
      required: true,
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      admin: {
        description: 'User who performed the action',
      },
    },
    {
      name: 'collection',
      type: 'select',
      options: [
        'users', 'media', 'music', 'videos', 
        'livestreams', 'programs', 'comments',
        'analytics', 'audit-logs'
      ].map(c => ({ label: c.charAt(0).toUpperCase() + c.slice(1), value: c })),
      admin: {
        description: 'Collection affected by the action',
      },
    },
    {
      name: 'documentId',
      type: 'text',
      admin: {
        description: 'ID of the affected document',
      },
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Success', value: 'success' },
        { label: 'Failed', value: 'failed' },
        { label: 'Warning', value: 'warning' },
      ],
      required: true,
      defaultValue: 'success',
    },
    {
      name: 'changes',
      type: 'json',
      admin: {
        description: 'Record of changes made (before/after)',
      },
    },
    {
      name: 'metadata',
      type: 'json',
      admin: {
        description: 'Additional context about the action',
      },
    },
    {
      name: 'reason',
      type: 'textarea',
      admin: {
        description: 'Reason or description for the action',
      },
    },
    {
      name: 'ipAddress',
      type: 'text',
      admin: {
        description: 'IP address of the user',
      },
    },
    {
      name: 'userAgent',
      type: 'textarea',
      admin: {
        description: 'Browser/device information',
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
      name: 'duration',
      type: 'number',
      admin: {
        description: 'Duration of the action in milliseconds',
      },
    },
  ],
  timestamps: true,
}