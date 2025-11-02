import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { generateToken } from '@/lib/auth';

// این endpoint فقط برای اولین بار استفاده می‌شود
// در production باید حذف یا محافظت شود
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const { phone, name } = await request.json();

    if (!phone || !name) {
      return NextResponse.json(
        { error: 'شماره موبایل و نام الزامی است' },
        { status: 400 }
      );
    }

    // چک کردن که آیا کاربر ادمین وجود دارد
    const adminExists = await User.findOne({ role: 'admin' });

    if (adminExists) {
      return NextResponse.json(
        { error: 'کاربر ادمین از قبل وجود دارد' },
        { status: 400 }
      );
    }

    // ساخت کاربر ادمین
    const admin = await User.create({
      phone,
      name,
      role: 'admin',
      points: 0,
      level: 'bronze',
      kycStatus: 'none',
    });

    const adminId = typeof admin._id === 'object' && admin._id !== null && 'toString' in admin._id
      ? admin._id.toString()
      : String(admin._id);

    const token = generateToken({
      userId: adminId,
      phone: admin.phone,
      role: admin.role,
    });

    return NextResponse.json({
      success: true,
      message: 'کاربر ادمین با موفقیت ایجاد شد',
      admin: {
        id: admin._id,
        name: admin.name,
        phone: admin.phone,
      },
      token,
    });
  } catch (error: any) {
    console.error('Create admin error:', error);
    
    // اگر کاربر از قبل وجود دارد
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'این شماره موبایل قبلاً ثبت شده است' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'خطای سرور' },
      { status: 500 }
    );
  }
}

