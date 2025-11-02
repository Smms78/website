import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ITicketMessage {
  _id?: Types.ObjectId;
  senderId: Types.ObjectId;
  senderRole: 'user' | 'admin';
  senderName: string;
  message: string;
  attachments?: string[]; // URLs to attached files
  createdAt: Date;
}

export interface ITicket extends Document {
  userId: Types.ObjectId;
  title: string;
  description: string;
  category: 'technical' | 'payment' | 'order' | 'account' | 'other';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  messages: ITicketMessage[];
  lastRepliedBy?: Types.ObjectId;
  lastRepliedAt?: Date;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TicketMessageSchema = new Schema<ITicketMessage>({
  senderId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  senderRole: {
    type: String,
    enum: ['user', 'admin'],
    required: true,
  },
  senderName: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  attachments: [String],
}, {
  timestamps: { createdAt: true, updatedAt: false },
});

const TicketSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ['technical', 'payment', 'order', 'account', 'other'],
      default: 'other',
      index: true,
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved', 'closed'],
      default: 'open',
      index: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    messages: {
      type: [TicketMessageSchema],
      default: [],
    },
    lastRepliedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    lastRepliedAt: Date,
    resolvedAt: Date,
  },
  {
    timestamps: true,
  }
);

TicketSchema.index({ userId: 1, createdAt: -1 });
TicketSchema.index({ status: 1, createdAt: -1 });
TicketSchema.index({ category: 1 });

const Ticket: Model<ITicket> = mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', TicketSchema);

export default Ticket;

