import { getPayload } from 'payload'
import config from '@payload-config'

export class AuditLogger {
  private payload: any

  constructor() {
    this.initializePayload()
  }

  private async initializePayload() {
    this.payload = await getPayload({ config })
  }

  /**
   * Log an audit event
   */
  async log(params: {
    action: string
    userId: string
    collection?: string
    documentId?: string
    status?: 'success' | 'failed' | 'warning'
    changes?: any
    metadata?: any
    reason?: string
    req?: any
    duration?: number
  }) {
    try {
      await this.payload.create({
        collection: 'audit-logs',
        data: {
          action: params.action,
          user: params.userId,
          collection: params.collection,
          documentId: params.documentId,
          status: params.status || 'success',
          changes: params.changes,
          metadata: params.metadata,
          reason: params.reason,
          ipAddress: params.req?.headers?.get?.('x-forwarded-for') || params.req?.ip,
          userAgent: params.req?.headers?.get?.('user-agent'),
          sessionId: params.req?.cookies?.get?.('session-id')?.value,
          duration: params.duration,
        },
      })
    } catch (error) {
      console.error('Audit logging error:', error)
    }
  }

  /**
   * Log CRUD operations
   */
  async logCrudOperation(params: {
    action: 'create' | 'update' | 'delete' | 'read'
    userId: string
    collection: string
    documentId: string
    before?: any
    after?: any
    req?: any
  }) {
    const changes = params.before && params.after 
      ? this.getChanges(params.before, params.after)
      : undefined

    await this.log({
      action: params.action,
      userId: params.userId,
      collection: params.collection,
      documentId: params.documentId,
      changes,
      req: params.req,
    })
  }

  /**
   * Log authentication events
   */
  async logAuthEvent(params: {
    action: 'login' | 'logout' | 'failed_login' | 'password_reset'
    userId?: string
    status: 'success' | 'failed'
    req?: any
    metadata?: any
  }) {
    await this.log({
      action: params.action,
      userId: params.userId || 'anonymous',
      status: params.status,
      metadata: params.metadata,
      req: params.req,
    })
  }

  /**
   * Log admin actions
   */
  async logAdminAction(params: {
    action: string
    userId: string
    details: string
    severity?: 'low' | 'medium' | 'high'
    req?: any
  }) {
    await this.log({
      action: 'config_change',
      userId: params.userId,
      metadata: {
        details: params.details,
        severity: params.severity || 'low',
      },
      status: 'success',
      req: params.req,
    })
  }

  /**
   * Calculate changes between two objects
   */
  private getChanges(before: any, after: any) {
    const changes: any = {
      before: {},
      after: {},
    }

    // Get all unique keys
    const allKeys = new Set([
      ...Object.keys(before || {}),
      ...Object.keys(after || {}),
    ])

    allKeys.forEach(key => {
      const beforeValue = before?.[key]
      const afterValue = after?.[key]

      if (JSON.stringify(beforeValue) !== JSON.stringify(afterValue)) {
        changes.before[key] = beforeValue
        changes.after[key] = afterValue
      }
    })

    return Object.keys(changes.before).length > 0 ? changes : undefined
  }
}

export const auditLogger = new AuditLogger()