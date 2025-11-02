import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Product from '@/models/Product';
import Order from '@/models/Order';
import User from '@/models/User';
import Transaction from '@/models/Transaction';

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

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalProducts,
      totalOrders,
      totalUsers,
      totalTransactions,
      todayOrders,
      todayTransactions,
    ] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments({ status: 'completed' }), // Only count completed (paid) orders
      User.countDocuments(),
      Transaction.find({ status: 'completed' }),
      Order.countDocuments({ status: 'completed', createdAt: { $gte: today } }), // Only count completed orders
      Transaction.find({ status: 'completed', createdAt: { $gte: today } }),
    ]);

    const totalRevenue = totalTransactions.reduce((sum, t) => sum + t.amount, 0);
    const todayRevenue = todayTransactions.reduce((sum, t) => sum + t.amount, 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalProducts,
        totalOrders,
        todayOrders,
        totalUsers,
        totalRevenue,
        todayRevenue,
      },
    });
  } catch (error: any) {
    console.error('Get admin stats error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}

