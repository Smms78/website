import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Transaction from '@/models/Transaction';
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

    // Get user transactions, sorted by creation date (newest first)
    const transactions = await Transaction.find({ userId: userIdObjId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      transactions: transactions.map((transaction: any) => ({
        _id: transaction._id.toString(),
        orderId: transaction.orderId?.toString(),
        amount: transaction.amount,
        status: transaction.status,
        zarinpalRef: transaction.zarinpalRef,
        zarinpalAuthority: transaction.zarinpalAuthority,
        createdAt: transaction.createdAt,
        updatedAt: transaction.updatedAt,
      })),
    });
  } catch (error: any) {
    console.error('Get transactions error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

