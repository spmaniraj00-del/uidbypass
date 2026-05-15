import mongoose, { Schema, model, models } from 'mongoose';

export interface IWhitelistEntry {
  uid: string;
  ip: string;
  label?: string;
  createdAt: Date;
}

export interface IPortal {
  userId: mongoose.Types.ObjectId;
  username: string;
  token: string;
  whitelist: IWhitelistEntry[];
  maxSlots: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WhitelistEntrySchema = new Schema<IWhitelistEntry>({
  uid: { type: String, required: true },
  ip: { type: String, required: true },
  label: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const PortalSchema = new Schema<IPortal>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  username: { type: String, required: true },
  token: { type: String, required: true, unique: true, index: true },
  whitelist: { type: [WhitelistEntrySchema], default: [] },
  maxSlots: { type: Number, default: 50 },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

const Portal = models.Portal || model<IPortal>('Portal', PortalSchema);
export default Portal as mongoose.Model<IPortal>;
