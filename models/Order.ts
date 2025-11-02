import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IOrderItem {
  productId: Types.ObjectId;
  title: string;
  price: number;
  quantity: number;
  image: string;
  variantId?: string; // ID of selected variant
  variantName?: string; // Name of selected variant (for display)
  formData?: Record<string, any>; // Custom form data for this item
}

export interface IOrder extends Document {
  userId: Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  discountCode?: string;
  discountAmount: number;
  shippingCost: number;
  finalAmount: number;
  status: 'pending' | 'processing' | 'completed' | 'shipped' | 'delivered' | 'cancelled';
  shippingAddress: {
    name: string;
    phone: string;
    city: string;
    address: string;
    postalCode: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema: Schema = new Schema({
  productId: {
    type: Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  image: {
    type: String,
    default: '',
  },
  variantId: String,
  variantName: String,
  formData: {
    type: Map,
    of: Schema.Types.Mixed,
    default: {},
  },
});

const OrderSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [OrderItemSchema],
    totalAmount: {
      type: Number,
      required: true,
    },
    discountCode: String,
    discountAmount: {
      type: Number,
      default: 0,
    },
    shippingCost: {
      type: Number,
      default: 50000, // 50,000 Toman default shipping
    },
    finalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    shippingAddress: {
      name: {
        type: String,
        default: '',
      },
      phone: {
        type: String,
        default: '',
      },
      city: {
        type: String,
        default: '',
      },
      address: {
        type: String,
        default: '',
      },
      postalCode: {
        type: String,
        default: '',
      },
    },
  },
  {
    timestamps: true,
  }
);

OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ status: 1 });

const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export default Order;

