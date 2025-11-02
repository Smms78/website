import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  phone: string;
  role: 'user' | 'admin';
  points: number;
  level: 'bronze' | 'silver' | 'gold';
  kycStatus: 'pending' | 'verified' | 'rejected' | 'none';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      match: /^09\d{9}$/,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    points: {
      type: Number,
      default: 0,
    },
    level: {
      type: String,
      enum: ['bronze', 'silver', 'gold'],
      default: 'bronze',
    },
    kycStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected', 'none'],
      default: 'none',
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.methods.updateLevel = function () {
  if (this.points >= 50000) {
    this.level = 'gold';
  } else if (this.points >= 20000) {
    this.level = 'silver';
  } else {
    this.level = 'bronze';
  }
};

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;

