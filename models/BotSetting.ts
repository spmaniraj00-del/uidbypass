import mongoose, { Schema, model, models } from 'mongoose';

export interface IBotSetting {
  userId: mongoose.Types.ObjectId;
  botToken: string;
  clientId: string;
  guildId: string;
  status: 'online' | 'offline';
  lastStartedAt?: Date;
  commandsCount?: number;
}

const BotSettingSchema = new Schema<IBotSetting>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  botToken: {
    type: String,
    required: true
  },
  clientId: {
    type: String,
    required: true
  },
  guildId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['online', 'offline'],
    default: 'offline'
  },
  lastStartedAt: {
    type: Date
  },
  commandsCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const BotSetting = models.BotSetting || model<IBotSetting>('BotSetting', BotSettingSchema);

export default BotSetting;
