import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProduct extends Document {
  title: string;
  slug: string;
  category: string;
  subcategory?: string;
  price: number;
  discount?: number;
  discountExpiry?: Date;
  stock: number;
  description: string;
  specifications: Record<string, string>;
  images: string[];
  rating: number;
  reviewsCount: number;
  brand?: string;
  isFlashSale: boolean;
  flashSaleExpiry?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    category: {
      type: String,
      required: true,
    },
    subcategory: String,
    price: {
      type: Number,
      required: true,
    },
    discount: Number,
    discountExpiry: Date,
    stock: {
      type: Number,
      required: true,
      default: 0,
    },
    description: {
      type: String,
      required: true,
    },
    specifications: {
      type: Map,
      of: String,
    },
    images: [String],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
    brand: String,
    isFlashSale: {
      type: Boolean,
      default: false,
    },
    flashSaleExpiry: Date,
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ category: 1, subcategory: 1 });
ProductSchema.index({ slug: 1 });
ProductSchema.index({ isFlashSale: 1 });

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;

