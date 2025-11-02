import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Ticket from '@/models/Ticket';
import mongoose from 'mongoose';

// Update ticket status (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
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

    const { status, priority } = await request.json();

    const ticketIdObjId = new mongoose.Types.ObjectId(ticketId);
    const ticket = await Ticket.findById(ticketIdObjId);

    if (!ticket) {
      return NextResponse.json(
        { error: 'تیکت یافت نشد' },
        { status: 404 }
      );
    }

    if (status) {
      if (!['open', 'in_progress', 'resolved', 'closed'].includes(status)) {
        return NextResponse.json(
          { error: 'Status نامعتبر است' },
          { status: 400 }
        );
      }
      ticket.status = status;
      
      if (status === 'resolved' || status === 'closed') {
        ticket.resolvedAt = new Date();
      } else {
        ticket.resolvedAt = undefined;
      }
    }

    if (priority) {
      if (!['low', 'medium', 'high', 'urgent'].includes(priority)) {
        return NextResponse.json(
          { error: 'Priority نامعتبر است' },
          { status: 400 }
        );
      }
      ticket.priority = priority;
    }

    await ticket.save();

    const statusLabels: Record<string, string> = {
      open: 'باز',
      in_progress: 'در حال بررسی',
      resolved: 'حل شده',
      closed: 'بسته',
    };

    const priorityLabels: Record<string, string> = {
      low: 'پایین',
      medium: 'متوسط',
      high: 'بالا',
      urgent: 'فوری',
    };

    return NextResponse.json({
      success: true,
      message: `تیکت به‌روزرسانی شد`,
      ticket: {
        _id: typeof ticket._id === 'object' && ticket._id !== null && 'toString' in ticket._id
          ? ticket._id.toString()
          : String(ticket._id),
        status: ticket.status,
        statusLabel: statusLabels[ticket.status],
        priority: ticket.priority,
        priorityLabel: priorityLabels[ticket.priority],
      },
    });
  } catch (error: any) {
    console.error('Update ticket error:', error);
    return NextResponse.json(
      { error: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

