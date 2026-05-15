import dbConnect from '@/lib/db';
import AuditLog from '@/models/AuditLog';

interface LogParams {
  action: string;
  category: 'uid' | 'user' | 'settings' | 'auth' | 'portal' | 'system';
  actor: string;
  target?: string;
  details?: string;
  ip?: string;
}

export async function audit(params: LogParams) {
  try {
    await dbConnect();
    await AuditLog.create(params);
  } catch (e) {
    // Never let audit logging break the main flow
    console.error('[AUDIT] Failed to write log:', e);
  }
}
