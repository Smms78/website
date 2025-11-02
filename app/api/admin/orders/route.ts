import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Order from '@/models/Order';
import User from '@/models/User';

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
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const status = searchParams.get('status'); // Optional filter by status

    const skip = (page - 1) * limit;

    // Build query - Only show completed orders by default (unless status filter is specified)
    const query: any = {};
    if (status) {
      query.status = status;
    } else {
      // Default: Only show completed orders (paid and finished)
      query.status = 'completed';
    }

    // Get orders with user information
    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('userId', 'name phone')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Order.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      orders: orders.map((order: any) => ({
        _id: order._id.toString(),
        userId: order.userId?._id?.toString(),
        userName: order.userId?.name || 'نامشخص',
        userPhone: order.userId?.phone || 'نامشخص',
        items: order.items,
        totalAmount: order.totalAmount,
        discountAmount: order.discountAmount || 0,
        shippingCost: order.shippingCost || 0,
        finalAmount: order.finalAmount,
        status: order.status,
        discountCode: order.discountCode,
        shippingAddress: order.shippingAddress,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Get admin orders error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}

