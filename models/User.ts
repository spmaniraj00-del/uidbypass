import mongoose, { Schema, model, models } from 'mongoose';

export interface IUser {
  username: string;
  password?: string;
  role: 'admin' | 'user' | 'operator';
  status: 'active' | 'banned';
  balance: number;
  apiKey?: string;
  apiEnabled: boolean;
  dailyUidLimit: number;
  maxUidLimit: number;
  lockedIp?: string;
  passwordResetRequest?: boolean;
  displayName?: string;
  profileImage?: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  username: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  displayName: {
    type: String,
    default: null
  },
  profileImage: {
    type: String,
    default: null
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'user', 'operator'],
    default: 'user'
  },
  status: {
    type: String,
    enum: ['active', 'banned'],
    default: 'active'
  },
  balance: {
    type: Number,
    default: 0
  },
  apiKey: {
    type: String,
    default: null,
    sparse: true
  },
  apiEnabled: {
    type: Boolean,
    default: true
  },
  dailyUidLimit: {
    type: Number,
    default: 200
  },
  maxUidLimit: {
    type: Number,
    default: 500
  },
  lockedIp: {
    type: String,
    default: null
  },
  passwordResetRequest: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,

  strict: false
});

const User = models.User || model<IUser>('User', UserSchema);
export default User as mongoose.Model<IUser>;
