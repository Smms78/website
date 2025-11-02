import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import { createPaymentRequest, getPaymentGatewayUrl } from '@/lib/zarinpal';
import Order from '@/models/Order';
import Transaction from '@/models/Transaction';
import User from '@/models/User';
import mongoose from 'mongoose';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: 'لطفا ابتدا وارد شوید' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { orderId } = body;

    console.log('Payment create request received:', { orderId, body });

    if (!orderId) {
      return NextResponse.json(
        { error: 'شناسه سفارش الزامی است' },
        { status: 400 }
      );
    }

    // Convert orderId to string if needed
    const orderIdStr = String(orderId);

    // Convert userId to ObjectId for query
    const userIdObjId = new mongoose.Types.ObjectId(user.userId);
    
    console.log('Looking for order:', { orderIdStr, userIdObjId: String(userIdObjId) });
    
    const order = await Order.findOne({
      _id: orderIdStr,
      userId: userIdObjId,
    });

    if (!order) {
      console.error('Order not found with:', { orderIdStr, userIdObjId: String(userIdObjId) });
      return NextResponse.json(
        { error: 'سفارش یافت نشد' },
        { status: 404 }
      );
    }
    
    console.log('Order found:', {
      _id: String(order._id),
      userId: String(order.userId),
      finalAmount: order.finalAmount,
      status: order.status,
    });

    if (order.status !== 'pending') {
      return NextResponse.json(
        { error: 'این سفارش قابل پرداخت نیست' },
        { status: 400 }
      );
    }

    const userData = await User.findById(userIdObjId);
    
    if (!userData) {
      return NextResponse.json(
        { error: 'کاربر یافت نشد' },
        { status: 404 }
      );
    }

    // Validate order amount
    if (!order.finalAmount || order.finalAmount <= 0) {
      return NextResponse.json(
        { error: 'مبلغ سفارش نامعتبر است' },
        { status: 400 }
      );
    }

    // Check if we're in test mode (no API key or invalid)
    const merchantId = (process.env.ZARINPAL_MERCHANT_ID || '').trim();
    const isTestMode = !merchantId || merchantId === '' || merchantId === 'undefined' || merchantId === 'null';
    
    // If in test mode, skip actual payment request and go directly to test transaction
    if (isTestMode) {
      console.warn('⚠️ Zarinpal API key not set, using test mode');
      const testAuthority = `TEST_AUTHORITY_${Date.now()}`;
      
      // Ensure all required fields are properly formatted
      const orderIdObjId = order._id instanceof mongoose.Types.ObjectId 
        ? order._id 
        : new mongoose.Types.ObjectId(String(order._id));
        
      const finalAmount = Number(order.finalAmount);
      
      if (isNaN(finalAmount) || finalAmount <= 0) {
        console.error('Invalid finalAmount:', finalAmount);
        return NextResponse.json(
          { error: 'مبلغ سفارش نامعتبر است' },
          { status: 400 }
        );
      }
      
      const testTransactionData: any = {
        userId: userIdObjId,
        orderId: orderIdObjId,
        amount: finalAmount,
        status: 'pending',
        zarinpalAuthority: testAuthority,
      };
      
      console.log('Creating test transaction with data:', {
        userId: String(testTransactionData.userId),
        userIdIsObjectId: testTransactionData.userId instanceof mongoose.Types.ObjectId,
        orderId: String(testTransactionData.orderId),
        orderIdIsObjectId: testTransactionData.orderId instanceof mongoose.Types.ObjectId,
        amount: testTransactionData.amount,
        amountType: typeof testTransactionData.amount,
        status: testTransactionData.status,
        zarinpalAuthority: testTransactionData.zarinpalAuthority,
      });
      
      // Validate all fields before creating
      if (!testTransactionData.userId) {
        throw new Error('userId is required');
      }
      if (!testTransactionData.orderId) {
        throw new Error('orderId is required');
      }
      if (!testTransactionData.amount || isNaN(testTransactionData.amount)) {
        throw new Error('amount is required and must be a number');
      }
      
      try {
        const testTransaction = await Transaction.create(testTransactionData);
        console.log('✅ Test transaction created successfully:', testTransaction._id);

        const testTransactionIdStr = typeof testTransaction._id === 'object' && testTransaction._id !== null && 'toString' in testTransaction._id
          ? testTransaction._id.toString()
          : String(testTransaction._id);

        return NextResponse.json({
          success: true,
          paymentUrl: `/payment/test?authority=${testTransaction.zarinpalAuthority}`,
          transactionId: testTransactionIdStr,
          testMode: true,
        });
      } catch (createError: any) {
        console.error('❌ Error creating test transaction:', {
          name: createError.name,
          message: createError.message,
          errors: createError.errors,
        });
        
        if (createError.name === 'ValidationError') {
          const messages = Object.values(createError.errors || {}).map((err: any) => {
            return `${err.path}: ${err.message}`;
          });
          console.error('Validation errors:', messages);
          return NextResponse.json(
            { 
              error: 'خطا در اعتبارسنجی داده‌های تراکنش تست',
              details: messages.length > 0 ? messages.join(', ') : createError.message,
              validationErrors: Object.keys(createError.errors || {}).reduce((acc, key) => {
                acc[key] = createError.errors[key].message;
                return acc;
              }, {} as any),
            },
            { status: 422 }
          );
        }
        throw createError;
      }
    }
    
    // Create payment request (only if not in test mode)
    const paymentResult = await createPaymentRequest({
      amount: order.finalAmount,
      description: `پرداخت سفارش ${order._id}`,
      callbackUrl: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/payment/callback`,
      mobile: userData.phone,
    });

    // If payment request failed (should not happen if we're in test mode, but handle it)
    if (!paymentResult.success) {
      return NextResponse.json(
        { 
          error: paymentResult.error || 'خطا در ایجاد درخواست پرداخت',
          details: 'درخواست به درگاه پرداخت با خطا مواجه شد',
        },
        { status: 500 }
      );
    }

    // Validate authority exists
    if (!paymentResult.authority || paymentResult.authority === 'undefined') {
      console.error('Invalid authority received:', paymentResult);
      return NextResponse.json(
        { error: 'خطا در دریافت authority از درگاه پرداخت' },
        { status: 500 }
      );
    }

    // Create transaction
    // Ensure all required fields are properly formatted
    // userId and orderId need to be ObjectId
    const orderIdObjId = order._id instanceof mongoose.Types.ObjectId 
      ? order._id 
      : new mongoose.Types.ObjectId(String(order._id));
      
    const finalAmount = Number(order.finalAmount);
    
    if (isNaN(finalAmount) || finalAmount <= 0) {
      return NextResponse.json(
        { error: 'مبلغ سفارش نامعتبر است' },
        { status: 400 }
      );
    }
    
    const authority = String(paymentResult.authority);
    if (!authority || authority === 'undefined') {
      return NextResponse.json(
        { error: 'خطا در دریافت authority از درگاه پرداخت' },
        { status: 500 }
      );
    }
    
    const transactionData: any = {
      userId: userIdObjId,
      orderId: orderIdObjId,
      amount: finalAmount,
      status: 'pending',
      zarinpalAuthority: authority,
    };
    
    console.log('Creating transaction with data:', {
      userId: String(transactionData.userId),
      userIdType: transactionData.userId instanceof mongoose.Types.ObjectId ? 'ObjectId' : typeof transactionData.userId,
      orderId: String(transactionData.orderId),
      orderIdType: transactionData.orderId instanceof mongoose.Types.ObjectId ? 'ObjectId' : typeof transactionData.orderId,
      amount: transactionData.amount,
      amountType: typeof transactionData.amount,
      status: transactionData.status,
      statusType: typeof transactionData.status,
      zarinpalAuthority: transactionData.zarinpalAuthority,
      zarinpalAuthorityType: typeof transactionData.zarinpalAuthority,
    });

    // Validate all fields before creating
    if (!transactionData.userId) {
      throw new Error('userId is required');
    }
    if (!transactionData.orderId) {
      throw new Error('orderId is required');
    }
    if (!transactionData.amount || isNaN(transactionData.amount)) {
      throw new Error('amount is required and must be a number');
    }

    try {
      const transaction = await Transaction.create(transactionData);
      console.log('Transaction created successfully:', transaction._id);

      const paymentUrl = getPaymentGatewayUrl(authority);
      
      if (!paymentUrl || paymentUrl === 'undefined') {
        console.error('Invalid payment URL generated:', { authority, paymentUrl });
        return NextResponse.json(
          { error: 'خطا در ایجاد لینک پرداخت' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        paymentUrl: paymentUrl,
        transactionId: typeof transaction._id === 'object' && transaction._id !== null && 'toString' in transaction._id
          ? transaction._id.toString()
          : String(transaction._id),
      });
    } catch (createError: any) {
      console.error('❌ Error creating transaction:', {
        name: createError.name,
        message: createError.message,
        errors: createError.errors,
      });
      
      if (createError.name === 'ValidationError') {
        const messages = Object.values(createError.errors || {}).map((err: any) => {
          return `${err.path}: ${err.message}`;
        });
        console.error('Validation errors:', messages);
        return NextResponse.json(
          { 
            error: 'خطا در اعتبارسنجی داده‌ها',
            details: messages.length > 0 ? messages.join(', ') : createError.message,
            validationErrors: Object.keys(createError.errors || {}).reduce((acc, key) => {
              acc[key] = createError.errors[key].message;
              return acc;
            }, {} as any),
          },
          { status: 422 }
        );
      }
      throw createError; // Re-throw to be caught by outer catch
    }
  } catch (error: any) {
    console.error('Create payment error:', error);
    console.error('Error stack:', error.stack);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      code: error.code,
    });
    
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

    // Handle Cast errors (invalid ObjectId, etc.)
    if (error.name === 'CastError') {
      return NextResponse.json(
        { 
          error: 'شناسه نامعتبر است',
          details: error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        error: error.message || 'خطای سرور',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

