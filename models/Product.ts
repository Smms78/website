import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProductVariant {
  name: string; // مثل "یک ماهه", "دو ماهه"
  price: number;
  stock?: number;
  sku?: string;
  isDefault?: boolean;
}

export interface IProductFormField {
  type: 'text' | 'textarea' | 'email' | 'password' | 'number' | 'select' | 'checkbox' | 'file';
  label: string;
  name: string;
  placeholder?: string;
  required: boolean;
  options?: string[]; // برای select
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  order: number;
}

export interface IProductFormConfig {
  enabled: boolean;
  title?: string;
  description?: string;
  fields: IProductFormField[];
}

export interface IProductSeo {
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
}

export interface IProduct extends Document {
  title: string;
  slug: string;
  category: mongoose.Types.ObjectId; // Reference to Category
  subcategory?: string;
  price?: number; // Base price (optional when hasVariants is true)
  discount?: number;
  discountExpiry?: Date;
  stock?: number; // Base stock (optional when hasVariants is true)
  description: string;
  specifications: Record<string, string>;
  images: string[];
  rating: number;
  reviewsCount: number;
  brand?: string;
  isFlashSale: boolean;
  flashSaleExpiry?: Date;
  // New fields
  variants?: IProductVariant[];
  hasVariants: boolean;
  formConfig?: IProductFormConfig;
  seo?: IProductSeo;
  createdAt: Date;
  updatedAt: Date;
}

const ProductVariantSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    stock: Number,
    sku: String,
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const ProductFormFieldSchema: Schema = new Schema(
  {
    type: {
      type: String,
      enum: ['text', 'textarea', 'email', 'password', 'number', 'select', 'checkbox', 'file'],
      required: true,
    },
    label: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    placeholder: String,
    required: {
      type: Boolean,
      default: false,
    },
    options: [String], // for select
    validation: {
      min: Number,
      max: Number,
      pattern: String,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { _id: true }
);

const ProductFormConfigSchema: Schema = new Schema(
  {
    enabled: {
      type: Boolean,
      default: false,
    },
    title: String,
    description: String,
    fields: [ProductFormFieldSchema],
  },
  { _id: false }
);

const ProductSeoSchema: Schema = new Schema(
  {
    metaTitle: String,
    metaDescription: String,
    metaKeywords: [String],
    ogTitle: String,
    ogDescription: String,
    ogImage: String,
    canonicalUrl: String,
  },
  { _id: false }
);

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
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    subcategory: String,
    price: Number,
    discount: Number,
    discountExpiry: Date,
    stock: {
      type: Number,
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
    // New fields
    variants: [ProductVariantSchema],
    hasVariants: {
      type: Boolean,
      default: false,
    },
    formConfig: ProductFormConfigSchema,
    seo: ProductSeoSchema,
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ category: 1, subcategory: 1 });
ProductSchema.index({ slug: 1 });
ProductSchema.index({ isFlashSale: 1 });

// Pre-save validation
ProductSchema.pre('save', function(next) {
  // If hasVariants is true, variants must exist
  if (this.hasVariants) {
    if (!this.variants || !Array.isArray(this.variants) || this.variants.length === 0) {
      return next(new Error('محصول با variant باید حداقل یک variant داشته باشد'));
    }
  } else {
    // If hasVariants is false, base price and stock are required
    if (!this.price && this.price !== 0) {
      return next(new Error('محصول بدون variant باید قیمت داشته باشد'));
    }
    if (this.stock === undefined || this.stock === null) {
      return next(new Error('محصول بدون variant باید موجودی داشته باشد'));
    }
  }
  next();
});

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
