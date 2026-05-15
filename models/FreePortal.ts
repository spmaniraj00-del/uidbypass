import mongoose, { Schema, model, models } from 'mongoose';

export interface IFreePortalEntry {
  uid: string;
  ip: string;
  duration: number;
  createdAt: Date;
  expiresAt: Date;
}

export interface IFreePortal {
  userId: mongoose.Types.ObjectId;
  username: string;
  token: string;
  title: string;
  entries: IFreePortalEntry[];
  maxDurationHours: number;
  status: 'active' | 'disabled' | 'banned' | 'expired';
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const FreePortalEntrySchema = new Schema<IFreePortalEntry>({
  uid: { type: String, required: true },
  ip: { type: String, required: true },
  duration: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true }
}, { _id: true });

const FreePortalSchema = new Schema<IFreePortal>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  token: { type: String, required: true, unique: true, index: true },
  title: { type: String, default: 'Free Portal' },
  entries: { type: [FreePortalEntrySchema], default: [] },
  maxDurationHours: { type: Number, default: 48, max: 48 },
  status: {
    type: String,
    enum: ['active', 'disabled', 'banned', 'expired'],
    default: 'active'
  },
  expiresAt: { type: Date, required: true }
}, {
  timestamps: true
});

FreePortalSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const FreePortal = models.FreePortal || model<IFreePortal>('FreePortal', FreePortalSchema);
export default FreePortal as mongoose.Model<IFreePortal>;
