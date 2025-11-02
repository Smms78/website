import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IKyc extends Document {
  userId: Types.ObjectId;
  cardImage: string;
  selfieImage: string;
  status: 'pending' | 'verified' | 'rejected';
  verificationScore?: number;
  verifiedAt?: Date;
  rejectedReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const KycSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    cardImage: {
      type: String,
      required: true,
    },
    selfieImage: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    verificationScore: Number,
    verifiedAt: Date,
    rejectedReason: String,
  },
  {
    timestamps: true,
  }
);

KycSchema.index({ userId: 1 });
KycSchema.index({ status: 1 });

const Kyc: Model<IKyc> = mongoose.models.Kyc || mongoose.model<IKyc>('Kyc', KycSchema);

export default Kyc;

