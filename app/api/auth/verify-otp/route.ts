import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { generateToken } from '@/lib/auth';
import { getStoredOTP, deleteOTP } from '../send-otp/route';
import User from '@/models/User';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const { phone, code, name } = await request.json();

    if (!phone || !code) {
      return NextResponse.json(
        { error: 'شماره موبایل و کد تایید الزامی است' },
        { status: 400 }
      );
    }

    const stored = getStoredOTP(phone);

    if (!stored || stored.code !== code) {
      return NextResponse.json(
        { error: 'کد تایید نامعتبر است' },
        { status: 400 }
      );
    }

    // Find or create user
    let user = await User.findOne({ phone });

    if (!user) {
      if (!name) {
        return NextResponse.json(
          { error: 'برای ثبت‌نام، نام خود را وارد کنید' },
          { status: 400 }
        );
      }

      user = await User.create({
        phone,
        name,
        role: 'user',
        points: 0,
        level: 'bronze',
        kycStatus: 'none',
      });
    }

    deleteOTP(phone);

    // Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      phone: user.phone,
      role: user.role,
    });

    // Set cookie
    const cookieStore = await cookies();
    cookieStore.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: '/',
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        points: user.points,
        level: user.level,
        kycStatus: user.kycStatus,
      },
      token,
    });
  } catch (error: any) {
    console.error('Verify OTP error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

