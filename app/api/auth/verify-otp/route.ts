import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { generateToken } from '@/lib/auth';
import { getStoredOTP, deleteOTP } from '@/lib/otp-store';
import User from '@/models/User';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    try {
      await connectDB();
    } catch (dbError: any) {
      console.error('❌ Database connection error in /api/auth/verify-otp:', dbError);
      return NextResponse.json(
        { 
          error: 'خطای اتصال به پایگاه داده',
          details: process.env.NODE_ENV === 'development' ? dbError.message : undefined
        },
        { status: 503 }
      );
    }

    const { phone, code, name } = await request.json();

    if (!phone || !code) {
      return NextResponse.json(
        { error: 'شماره موبایل و کد تایید الزامی است' },
        { status: 400 }
      );
    }

    // Normalize phone number (remove spaces, etc)
    const normalizedPhone = phone.trim().replace(/\s+/g, '');
    
    const stored = getStoredOTP(normalizedPhone);
    
    console.log('🔐 Verifying OTP:', {
      phone: normalizedPhone,
      codeProvided: code,
      storedCode: stored?.code,
      storedExists: !!stored,
      isExpired: stored ? Date.now() > stored.expiresAt : null,
    });

    if (!stored) {
      console.error('❌ OTP not found in store for phone:', normalizedPhone);
      return NextResponse.json(
        { error: 'کد تایید پیدا نشد. لطفا دوباره کد را دریافت کنید.' },
        { status: 400 }
      );
    }

    if (Date.now() > stored.expiresAt) {
      console.error('❌ OTP expired for phone:', normalizedPhone);
      deleteOTP(normalizedPhone);
      return NextResponse.json(
        { error: 'کد تایید منقضی شده است. لطفا دوباره کد را دریافت کنید.' },
        { status: 400 }
      );
    }

    if (stored.code !== code) {
      console.error('❌ OTP mismatch for phone:', normalizedPhone, 'Expected:', stored.code, 'Got:', code);
      return NextResponse.json(
        { error: 'کد تایید نامعتبر است' },
        { status: 400 }
      );
    }

    // Find or create user (use normalized phone)
    let user = await User.findOne({ phone: normalizedPhone });

    if (!user) {
      if (!name) {
        return NextResponse.json(
          { error: 'برای ثبت‌نام، نام خود را وارد کنید' },
          { status: 400 }
        );
      }

      user = await User.create({
        phone: normalizedPhone,
        name,
        role: 'user',
        points: 0,
        level: 'bronze',
        kycStatus: 'none',
      });
    }

    deleteOTP(normalizedPhone);
    
    console.log('✅ OTP verified successfully for phone:', normalizedPhone);

    // Generate JWT token
    const userId = typeof user._id === 'object' && user._id !== null && 'toString' in user._id
      ? user._id.toString()
      : String(user._id);

    const token = generateToken({
      userId,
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
    console.error('❌ Verify OTP error:', error);
    console.error('Error stack:', error.stack);
    return NextResponse.json(
      { 
        error: 'خطای سرور',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

