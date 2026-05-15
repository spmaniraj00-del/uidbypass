import mongoose, { Schema, model, models } from 'mongoose';

export interface IDiscordMember {
  discordId: string;
  username: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
}

const DiscordMemberSchema = new Schema<IDiscordMember>({
  discordId: { type: String, required: true, unique: true, index: true },
  username: { type: String, required: true },
  avatar: { type: String },
  accessToken: { type: String, required: true },
  refreshToken: { type: String },
  expiresAt: { type: Number },
  hasUsedFree: { type: Boolean, default: false },
  usedIp: { type: String },
  uidIdentifier: { type: String },
  trialExpiresAt: { type: Date },
}, {
  timestamps: true
});

const DiscordMember = models.DiscordMember || model<IDiscordMember>('DiscordMember', DiscordMemberSchema);
export default DiscordMember as mongoose.Model<IDiscordMember>;
