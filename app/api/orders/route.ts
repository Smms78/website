import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Order from '@/models/Order';
import mongoose from 'mongoose';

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

    // Convert userId to ObjectId
    const userIdObjId = new mongoose.Types.ObjectId(user.userId);

    // Get user orders - Only show completed orders (successfully paid orders)
    // Users should only see orders that have been paid successfully
    const orders = await Order.find({ 
      userId: userIdObjId,
      status: 'completed' // Only show completed (paid) orders
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      orders: orders.map((order: any) => ({
        _id: order._id.toString(),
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
    });
  } catch (error: any) {
    console.error('Get orders error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

