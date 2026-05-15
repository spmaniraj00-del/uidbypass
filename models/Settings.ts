import mongoose, { Schema, model, models } from 'mongoose';

export interface ISettings {
  key: string;
  value: string;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>({
  key: { type: String, required: true, unique: true, index: true },
  value: { type: String, required: true },
}, {
  timestamps: true
});

export async function getSetting(key: string): Promise<string | null> {
  const Settings = models.Settings || model<ISettings>('Settings', SettingsSchema);
  const doc = await Settings.findOne({ key });
  return doc?.value || null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const Settings = models.Settings || model<ISettings>('Settings', SettingsSchema);
  await Settings.findOneAndUpdate(
    { key },
    { value },
    { upsert: true, new: true }
  );
}

const Settings = models.Settings || model<ISettings>('Settings', SettingsSchema);
export default Settings as mongoose.Model<ISettings>;
