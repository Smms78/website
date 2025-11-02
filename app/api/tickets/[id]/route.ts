import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Ticket from '@/models/Ticket';
import mongoose from 'mongoose';

// Get single ticket with all messages
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const resolvedParams = await Promise.resolve(params);
    const ticketId = resolvedParams.id;

    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      return NextResponse.json(
        { error: 'شناسه تیکت نامعتبر است' },
        { status: 400 }
      );
    }

    const ticketIdObjId = new mongoose.Types.ObjectId(ticketId);
    const userIdObjId = new mongoose.Types.ObjectId(user.userId);

    // Only admin can see all tickets, users can only see their own
    const query: any = { _id: ticketIdObjId };
    if (user.role !== 'admin') {
      query.userId = userIdObjId;
    }

    const ticket = await Ticket.findOne(query)
      .populate('userId', 'name phone')
      .lean();

    if (!ticket) {
      return NextResponse.json(
        { error: 'تیکت یافت نشد' },
        { status: 404 }
      );
    }

    const ticketIdStr = typeof ticket._id === 'object' && ticket._id !== null && 'toString' in ticket._id
      ? ticket._id.toString()
      : String(ticket._id);

    return NextResponse.json({
      success: true,
      ticket: {
        _id: ticketIdStr,
        userId: (ticket as any).userId?._id?.toString() || (ticket as any).userId?.toString(),
        userName: (ticket as any).userId?.name || 'نامشخص',
        userPhone: (ticket as any).userId?.phone || 'نامشخص',
        title: ticket.title,
        description: ticket.description,
        category: ticket.category,
        status: ticket.status,
        priority: ticket.priority,
        messages: ticket.messages || [],
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
      },
    });
  } catch (error: any) {
    console.error('Get ticket error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

// Reply to ticket
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const resolvedParams = await Promise.resolve(params);
    const ticketId = resolvedParams.id;

    if (!mongoose.Types.ObjectId.isValid(ticketId)) {
      return NextResponse.json(
        { error: 'شناسه تیکت نامعتبر است' },
        { status: 400 }
      );
    }

    const { message } = await request.json();

    if (!message || message.trim() === '') {
      return NextResponse.json(
        { error: 'پیام نمی‌تواند خالی باشد' },
        { status: 400 }
      );
    }

    const ticketIdObjId = new mongoose.Types.ObjectId(ticketId);
    const userIdObjId = new mongoose.Types.ObjectId(user.userId);

    // Check if ticket exists and user has access
    const query: any = { _id: ticketIdObjId };
    if (user.role !== 'admin') {
      query.userId = userIdObjId;
    }

    const ticket = await Ticket.findOne(query);

    if (!ticket) {
      return NextResponse.json(
        { error: 'تیکت یافت نشد' },
        { status: 404 }
      );
    }

    // Check if ticket is closed
    if (ticket.status === 'closed') {
      return NextResponse.json(
        { error: 'این تیکت بسته شده است' },
        { status: 400 }
      );
    }

    // Get user name
    const User = (await import('@/models/User')).default;
    const userData = await User.findById(userIdObjId).lean();
    const senderName = (userData as any)?.name || (user.role === 'admin' ? 'مدیر' : 'کاربر');

    // Add message
    ticket.messages.push({
      senderId: userIdObjId,
      senderRole: user.role,
      senderName: senderName,
      message: message.trim(),
      createdAt: new Date(),
    });

    // Update ticket status
    if (ticket.status === 'open' && user.role === 'admin') {
      ticket.status = 'in_progress';
    }

    ticket.lastRepliedBy = userIdObjId;
    ticket.lastRepliedAt = new Date();
    await ticket.save();

    const ticketIdStr = typeof ticket._id === 'object' && ticket._id !== null && 'toString' in ticket._id
      ? ticket._id.toString()
      : String(ticket._id);

    return NextResponse.json({
      success: true,
      message: 'پیام با موفقیت ارسال شد',
      ticket: {
        _id: ticketIdStr,
        status: ticket.status,
        messagesCount: ticket.messages.length,
      },
    });
  } catch (error: any) {
    console.error('Reply ticket error:', error);
    return NextResponse.json(
      { error: error.message || 'خطای سرور' },
      { status: 500 }
    );
  }
}

