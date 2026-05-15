import mongoose, { Schema, model, models } from 'mongoose';

export interface IClientPortal {
  token: string;
  name: string;
  assignedUid?: string;
  assignedIp?: string;
  status: 'active' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

const ClientPortalSchema = new Schema<IClientPortal>({
  token: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  assignedUid: { type: String, default: null },
  assignedIp: { type: String, default: null },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' }
}, {
  timestamps: true
});

const ClientPortal = models.ClientPortal || model<IClientPortal>('ClientPortal', ClientPortalSchema);
export default ClientPortal;
