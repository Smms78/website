import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';

// این endpoint فقط برای development و پیدا کردن اطلاعات ادمین است
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const admins = await User.find({ role: 'admin' })
      .select('name phone role _id createdAt')
      .lean();

    if (admins.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'هیچ کاربر ادمینی پیدا نشد',
        admins: [],
        instructions: 'برای ایجاد ادمین به /create-admin برو',
      });
    }

    return NextResponse.json({
      success: true,
      message: `${admins.length} کاربر ادمین پیدا شد`,
      admins: admins.map((admin) => ({
        name: admin.name,
        phone: admin.phone,
        id: admin._id.toString(),
        createdAt: admin.createdAt,
      })),
      instructions: 'برای ورود با شماره موبایل ادمین وارد شو (از طریق OTP)',
    });
  } catch (error: any) {
    console.error('Get admin info error:', error);
    return NextResponse.json(
      {
        error: 'خطای سرور',
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

