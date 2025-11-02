import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { sendOTP, generateOTP } from '@/lib/sms';
import User from '@/models/User';
import { setOTP } from '@/lib/otp-store';

export async function POST(request: NextRequest) {
  try {
    try {
      await connectDB();
    } catch (dbError: any) {
      console.error('❌ Database connection error in /api/auth/send-otp:', dbError);
      return NextResponse.json(
        { 
          error: 'خطای اتصال به پایگاه داده',
          details: process.env.NODE_ENV === 'development' ? dbError.message : undefined
        },
        { status: 503 }
      );
    }

    const { phone } = await request.json();

    if (!phone || !/^09\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: 'شماره موبایل معتبر نیست' },
        { status: 400 }
      );
    }

    // Normalize phone number (remove spaces, etc)
    const normalizedPhone = phone.trim().replace(/\s+/g, '');
    
    const code = generateOTP();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    setOTP(normalizedPhone, code, expiresAt);

    // تست حالت - پیامک واقعی ارسال نمی‌شود
    // برای فعال کردن پیامک واقعی، در .env.local اضافه کن: SKIP_SMS=false
    const SKIP_SMS = process.env.SKIP_SMS !== 'false'; // پیش‌فرض: true (تست)

    if (!SKIP_SMS) {
      // Send OTP via SMS
      const smsSent = await sendOTP(phone, code);
      if (!smsSent) {
        return NextResponse.json(
          { error: 'ارسال پیامک با خطا مواجه شد' },
          { status: 500 }
        );
      }
    } else {
      // حالت تست - کد در console نمایش داده می‌شود
      console.log(`\n🔐 ===========================================`);
      console.log(`🔐 TEST MODE - OTP Code for ${phone}: ${code}`);
      console.log(`🔐 این کد فقط در console نمایش داده می‌شود`);
      console.log(`🔐 ===========================================\n`);
    }

    return NextResponse.json({
      success: true,
      message: SKIP_SMS ? 'کد تایید (حالت تست)' : 'کد تایید ارسال شد',
      ...(SKIP_SMS && { testMode: true, code: code }), // فقط در حالت تست کد را برمی‌گرداند
    });
  } catch (error: any) {
    console.error('Send OTP error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

