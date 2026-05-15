import mongoose, { Schema, model, models } from 'mongoose';

export interface IDiscordFreeUsage {
  discordId: string;
  username: string;
  usedAt: Date;
  uidIdentifier: string;
  expiresAt: Date;
}

const DiscordFreeUsageSchema = new Schema<IDiscordFreeUsage>({
  discordId: { type: String, required: true, unique: true, index: true },
  username: { type: String, required: true },
  usedAt: { type: Date, default: Date.now },
  uidIdentifier: { type: String, required: true },
  expiresAt: { type: Date, required: true }
}, {
  timestamps: true
});

const DiscordFreeUsage = models.DiscordFreeUsage || model<IDiscordFreeUsage>('DiscordFreeUsage', DiscordFreeUsageSchema);
export default DiscordFreeUsage as mongoose.Model<IDiscordFreeUsage>;
