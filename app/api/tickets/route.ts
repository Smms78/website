import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Ticket from '@/models/Ticket';
import mongoose from 'mongoose';

// Get user's tickets
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const userIdObjId = new mongoose.Types.ObjectId(user.userId);
    const tickets = await Ticket.find({ userId: userIdObjId })
      .sort({ updatedAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      tickets: tickets.map((ticket: any) => ({
        _id: typeof ticket._id === 'object' && ticket._id !== null && 'toString' in ticket._id
          ? ticket._id.toString()
          : String(ticket._id),
        title: ticket.title,
        description: ticket.description,
        category: ticket.category,
        status: ticket.status,
        priority: ticket.priority,
        messagesCount: ticket.messages?.length || 0,
        lastMessage: ticket.messages && ticket.messages.length > 0 
          ? ticket.messages[ticket.messages.length - 1] 
          : null,
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
      })),
    });
  } catch (error: any) {
    console.error('Get tickets error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

// Create new ticket
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const { title, description, category, priority } = await request.json();

    if (!title || !description) {
      return NextResponse.json(
        { error: 'عنوان و توضیحات الزامی است' },
        { status: 400 }
      );
    }

    const userIdObjId = new mongoose.Types.ObjectId(user.userId);

    // Get user name for message
    const User = (await import('@/models/User')).default;
    const userData = await User.findById(userIdObjId).lean();
    const senderName = (userData as any)?.name || 'کاربر';

    // Create ticket with initial message
    const ticket = await Ticket.create({
      userId: userIdObjId,
      title: title.trim(),
      description: description.trim(),
      category: category || 'other',
      priority: priority || 'medium',
      status: 'open',
      messages: [{
        senderId: userIdObjId,
        senderRole: user.role,
        senderName: senderName,
        message: description.trim(),
        createdAt: new Date(),
      }],
    });

    const ticketIdStr = typeof ticket._id === 'object' && ticket._id !== null && 'toString' in ticket._id
      ? ticket._id.toString()
      : String(ticket._id);

    return NextResponse.json({
      success: true,
      message: 'تیکت با موفقیت ایجاد شد',
      ticket: {
        _id: ticketIdStr,
        title: ticket.title,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
    });
  } catch (error: any) {
    console.error('Create ticket error:', error);
    return NextResponse.json(
      { error: error.message || 'خطای سرور' },
      { status: 500 }
    );
  }
}

