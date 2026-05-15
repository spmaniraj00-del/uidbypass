import mongoose, { Schema, model, models } from 'mongoose';

export interface IUid {
  identifier: string;
  name: string;
  status: 'active' | 'pending' | 'revoked' | 'expired';
  version: string;
  creator: string;
  expiresAt: Date;
  createdAt: Date;
  lastUsedAt?: Date;
}

const UidSchema = new Schema<IUid>({
  identifier: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  name: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'pending', 'revoked', 'expired'],
    default: 'active'
  },
  version: {
    type: String,
    default: '5.0.0'
  },
  creator: {
    type: String,
    default: 'ADMIN'
  },
  expiresAt: {
    type: Date,
    required: true
  },
  lastUsedAt: {
    type: Date
  }
}, {
  timestamps: true
});

const Uid = models.Uid || model<IUid>('Uid', UidSchema);

export default Uid;
