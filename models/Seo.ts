import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISeo extends Document {
  page: string;
  title: string;
  description: string;
  keywords: string[];
  createdAt: Date;
  updatedAt: Date;
}

const SeoSchema: Schema = new Schema(
  {
    page: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    keywords: [String],
  },
  {
    timestamps: true,
  }
);

SeoSchema.index({ page: 1 });

const Seo: Model<ISeo> = mongoose.models.Seo || mongoose.model<ISeo>('Seo', SeoSchema);

export default Seo;

