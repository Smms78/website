import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Order from '@/models/Order';
import DiscountCode from '@/models/DiscountCode';
import User from '@/models/User';
import { getLevelBenefits } from '@/lib/utils';
import mongoose from 'mongoose';

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    await connectDB();

    const { items, discountCode, shippingAddress } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'سبد خرید خالی است' },
        { status: 400 }
      );
    }

    // Convert userId to ObjectId
    const userIdObjId = new mongoose.Types.ObjectId(user.userId);
    
    const userData = await User.findById(userIdObjId);
    if (!userData) {
      return NextResponse.json(
        { error: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    // Calculate totals
    let totalAmount = items.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0
    );

    let discountAmount = 0;

    // Apply level discount
    const levelBenefits = getLevelBenefits(userData.level);
    if (levelBenefits.discount > 0) {
      discountAmount += (totalAmount * levelBenefits.discount) / 100;
    }

    // Apply discount code if provided
    if (discountCode) {
      const code = await DiscountCode.findOne({
        code: discountCode.toUpperCase(),
        isActive: true,
        expiresAt: { $gt: new Date() },
      });

      if (code) {
        if (code.usageLimit && code.usedCount >= code.usageLimit) {
          return NextResponse.json(
            { error: 'کد تخفیف به پایان رسیده است' },
            { status: 400 }
          );
        }

        if (code.minPurchase && totalAmount < code.minPurchase) {
          return NextResponse.json(
            { error: `حداقل خرید ${code.minPurchase} تومان برای استفاده از این کد` },
            { status: 400 }
          );
        }

        let codeDiscount = 0;
        if (code.type === 'percentage') {
          codeDiscount = (totalAmount * code.value) / 100;
          if (code.maxDiscount) {
            codeDiscount = Math.min(codeDiscount, code.maxDiscount);
          }
        } else {
          codeDiscount = code.value;
        }

        discountAmount += codeDiscount;

        // Increment usage count
        code.usedCount += 1;
        await code.save();
      }
    }

    const finalAmount = Math.max(0, totalAmount - discountAmount);

    // Shipping cost (free for gold members)
    const shippingCost = levelBenefits.freeShipping ? 0 : 50000;

    // Validate and prepare order items
    const orderItems = items.map((item: any) => {
      if (!item.productId || !item.title || !item.price || !item.quantity) {
        throw new Error('اطلاعات محصول ناقص است');
      }
      return {
        productId: item.productId,
        title: String(item.title),
        price: Number(item.price),
        quantity: Number(item.quantity),
        image: item.image || '',
      };
    });

    // Prepare order data
    // userId must be ObjectId
    const orderData: any = {
      userId: userIdObjId,
      items: orderItems,
      totalAmount: Number(totalAmount),
      discountAmount: Number(discountAmount),
      shippingCost: Number(shippingCost),
      finalAmount: Number(finalAmount + shippingCost),
      status: 'pending',
    };

    // Add optional fields
    if (discountCode) {
      orderData.discountCode = String(discountCode).toUpperCase();
    }

    if (shippingAddress && typeof shippingAddress === 'object') {
      orderData.shippingAddress = {
        name: shippingAddress.name || '',
        phone: shippingAddress.phone || '',
        city: shippingAddress.city || '',
        address: shippingAddress.address || '',
        postalCode: shippingAddress.postalCode || '',
      };
    } else {
      orderData.shippingAddress = {
        name: '',
        phone: userData.phone || '',
        city: '',
        address: '',
        postalCode: '',
      };
    }

    const order = await Order.create(orderData);

    return NextResponse.json({
      success: true,
      order,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Create order error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors || {}).map((err: any) => err.message);
      return NextResponse.json(
        { 
          error: 'خطا در اعتبارسنجی داده‌ها',
          details: messages.length > 0 ? messages.join(', ') : error.message,
        },
        { status: 422 }
      );
    }

    // Handle duplicate key errors
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'این سفارش قبلاً ثبت شده است' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        error: error.message || 'خطای سرور',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: error.status || 500 }
    );
  }
}

