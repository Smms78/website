import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    try {
      await connectDB();
    } catch (dbError: any) {
      console.error('❌ Database connection error in /api/auth/me:', dbError);
      return NextResponse.json(
        { 
          error: 'خطای اتصال به پایگاه داده',
          details: process.env.NODE_ENV === 'development' ? dbError.message : undefined
        },
        { status: 503 }
      );
    }

    const userData = await User.findById(user.userId).select('-__v').lean();

    if (!userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: userData._id,
        name: userData.name,
        phone: userData.phone,
        role: userData.role,
        points: userData.points,
        level: userData.level,
        kycStatus: userData.kycStatus,
      },
    });
  } catch (error: any) {
    console.error('❌ Get user error:', error);
    console.error('Error stack:', error.stack);
    return NextResponse.json(
      { 
        error: 'Server error',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

