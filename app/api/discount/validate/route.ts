import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import DiscountCode from '@/models/DiscountCode';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const { code, totalAmount } = await request.json();

    if (!code || !code.trim()) {
      return NextResponse.json(
        { error: 'کد تخفیف را وارد کنید' },
        { status: 400 }
      );
    }

    const discountCode = await DiscountCode.findOne({
      code: code.toUpperCase().trim(),
      isActive: true,
    });

    if (!discountCode) {
      return NextResponse.json(
        { error: 'کد تخفیف معتبر نیست' },
        { status: 400 }
      );
    }

    // Check expiration
    if (discountCode.expiresAt && discountCode.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'کد تخفیف منقضی شده است' },
        { status: 400 }
      );
    }

    // Check usage limit
    if (discountCode.usageLimit && discountCode.usedCount >= discountCode.usageLimit) {
      return NextResponse.json(
        { error: 'کد تخفیف به پایان رسیده است' },
        { status: 400 }
      );
    }

    // Check minimum purchase
    if (discountCode.minPurchase && totalAmount < discountCode.minPurchase) {
      return NextResponse.json(
        { 
          error: `حداقل خرید ${discountCode.minPurchase.toLocaleString()} تومان برای استفاده از این کد`,
          minPurchase: discountCode.minPurchase,
        },
        { status: 400 }
      );
    }

    // Calculate discount
    let discountAmount = 0;
    if (discountCode.type === 'percentage') {
      discountAmount = (totalAmount * discountCode.value) / 100;
      if (discountCode.maxDiscount) {
        discountAmount = Math.min(discountAmount, discountCode.maxDiscount);
      }
    } else {
      discountAmount = discountCode.value;
    }

    return NextResponse.json({
      success: true,
      discount: {
        code: discountCode.code,
        amount: discountAmount,
        type: discountCode.type,
        value: discountCode.value,
      },
    });
  } catch (error: any) {
    console.error('Validate discount code error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

