import mongoose, { Schema, model, models } from 'mongoose';

export interface IAuditLog {
  action: string;
  category: 'uid' | 'user' | 'settings' | 'auth' | 'portal' | 'system';
  actor: string;
  target?: string;
  details?: string;
  ip?: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>({
  action: { type: String, required: true },
  category: { type: String, required: true, enum: ['uid', 'user', 'settings', 'auth', 'portal', 'system'] },
  actor: { type: String, required: true },
  target: { type: String },
  details: { type: String },
  ip: { type: String },
}, {
  timestamps: true,
});

// Auto-expire logs after 90 days
AuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
AuditLogSchema.index({ category: 1 });
AuditLogSchema.index({ actor: 1 });

const AuditLog = models.AuditLog || model<IAuditLog>('AuditLog', AuditLogSchema);
export default AuditLog as mongoose.Model<IAuditLog>;
