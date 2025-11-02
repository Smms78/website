import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Ticket from '@/models/Ticket';

// Get all tickets for admin
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const skip = (page - 1) * limit;

    const query: any = {};
    if (status) {
      query.status = status;
    }
    if (category) {
      query.category = category;
    }

    const [tickets, total] = await Promise.all([
      Ticket.find(query)
        .populate('userId', 'name phone')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Ticket.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      tickets: tickets.map((ticket: any) => ({
        _id: typeof ticket._id === 'object' && ticket._id !== null && 'toString' in ticket._id
          ? ticket._id.toString()
          : String(ticket._id),
        userId: (ticket as any).userId?._id?.toString() || (ticket as any).userId?.toString(),
        userName: (ticket as any).userId?.name || 'نامشخص',
        userPhone: (ticket as any).userId?.phone || 'نامشخص',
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
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Get admin tickets error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}

