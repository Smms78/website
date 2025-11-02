import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { verifyPayment } from '@/lib/zarinpal';
import Transaction from '@/models/Transaction';
import Order from '@/models/Order';
import User from '@/models/User';
import { calculatePoints } from '@/lib/utils';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    console.log('🔔 Payment callback received');
    
    try {
      await connectDB();
      console.log('✅ Database connected');
    } catch (dbError: any) {
      console.error('❌ Database connection error in payment callback:', dbError);
      return NextResponse.redirect(new URL('/payment/failed?reason=database_error', request.url));
    }

    const searchParams = request.nextUrl.searchParams;
    const authority = searchParams.get('Authority');
    const status = searchParams.get('Status');
    const testStatus = searchParams.get('status'); // from test page

    console.log('📋 Callback params:', {
      Authority: authority,
      Status: status,
      status: testStatus,
      allParams: Object.fromEntries(searchParams.entries()),
    });

    if (!authority) {
      console.error('❌ No authority provided');
      return NextResponse.redirect(new URL('/payment/failed?reason=invalid_authority', request.url));
    }

    const transaction = await Transaction.findOne({ zarinpalAuthority: authority });

    if (!transaction) {
      console.error('❌ Transaction not found for authority:', authority);
      return NextResponse.redirect(new URL('/payment/failed?reason=transaction_not_found', request.url));
    }

    const transactionIdStr = typeof transaction._id === 'object' && transaction._id !== null && 'toString' in transaction._id
      ? transaction._id.toString()
      : String(transaction._id);

    console.log('✅ Transaction found:', {
      id: transactionIdStr,
      orderId: transaction.orderId ? (typeof transaction.orderId === 'object' && 'toString' in transaction.orderId ? transaction.orderId.toString() : String(transaction.orderId)) : undefined,
      userId: transaction.userId ? (typeof transaction.userId === 'object' && 'toString' in transaction.userId ? transaction.userId.toString() : String(transaction.userId)) : undefined,
      amount: transaction.amount,
      currentStatus: transaction.status,
    });

    // Handle test mode
    if (authority.startsWith('TEST_AUTHORITY_')) {
      console.log('🧪 Test mode detected');
      // Check both 'status' (from test page) and 'Status' (from Zarinpal)
      const finalTestStatus = testStatus || status;
      console.log('🧪 Test mode callback - finalStatus:', finalTestStatus, 'authority:', authority);
      
      // If status is explicitly 'success', process successful payment
      if (finalTestStatus && finalTestStatus.toLowerCase() === 'success') {
        console.log('✅ Processing test payment success...');
        
        try {
          // Update transaction
          transaction.status = 'completed';
          transaction.zarinpalRef = `TEST_REF_${Date.now()}`;
          
          console.log('💾 Saving transaction...', {
            id: transactionIdStr,
            status: transaction.status,
            zarinpalRef: transaction.zarinpalRef,
          });
          
          await transaction.save();
          console.log('✅ Transaction saved successfully');

          // Update order - Mark as completed after successful payment
          const orderIdObj = typeof transaction.orderId === 'string' 
            ? new mongoose.Types.ObjectId(transaction.orderId)
            : transaction.orderId;
          
          console.log('🔍 Looking for order with ID:', orderIdObj);
          const order = await Order.findById(orderIdObj);
          if (!order) {
            console.error('❌ Order not found for transaction:', orderIdObj);
            return NextResponse.redirect(new URL('/payment/failed?reason=order_not_found', request.url));
          }
          
          const orderIdStr = typeof order._id === 'object' && order._id !== null && 'toString' in order._id
            ? order._id.toString()
            : String(order._id);

          console.log('✅ Order found:', {
            id: orderIdStr,
            currentStatus: order.status,
            itemsCount: order.items?.length || 0,
          });
          
          order.status = 'completed';
          
          console.log('💾 Saving order with status:', order.status);
          await order.save();
          console.log('✅ Order saved successfully');

          // Add points to user
          const userIdObj = typeof transaction.userId === 'string'
            ? new mongoose.Types.ObjectId(transaction.userId)
            : transaction.userId;
            
          const user = await User.findById(userIdObj);
          if (user) {
            console.log('✅ User found, adding points...');
            try {
              const userLevel = (user.level as 'bronze' | 'silver' | 'gold') || 'bronze';
              const pointsEarned = calculatePoints(order.finalAmount, userLevel);
              user.points = (user.points || 0) + pointsEarned;
              if (typeof (user as any).updateLevel === 'function') {
                (user as any).updateLevel();
              }
              await user.save();
              console.log('✅ Points added:', pointsEarned, 'Total:', user.points);
            } catch (pointsError: any) {
              console.error('⚠️ Error adding points:', pointsError);
              // Don't fail the payment if points fail
            }
          } else {
            console.warn('⚠️ User not found for transaction');
          }

          console.log('✅ Test payment completed successfully, redirecting to success page');
          
          // Build success URL
          const baseUrl = new URL(request.url).origin;
          const successUrl = `${baseUrl}/payment/success?transactionId=${transactionIdStr}&orderId=${orderIdStr}`;
          console.log('🔗 Success URL:', successUrl);
          
          return NextResponse.redirect(successUrl);
        } catch (updateError: any) {
          console.error('❌ Error updating transaction/order:', updateError);
          console.error('Error name:', updateError.name);
          console.error('Error message:', updateError.message);
          console.error('Error stack:', updateError.stack);
          
          if (updateError.name === 'ValidationError') {
            console.error('❌ Validation errors:', updateError.errors);
            Object.keys(updateError.errors || {}).forEach(key => {
              console.error(`  - ${key}:`, updateError.errors[key].message);
            });
            return NextResponse.redirect(new URL('/payment/failed?reason=validation_error', request.url));
          }
          
          if (updateError.name === 'CastError') {
            console.error('❌ Cast error:', updateError.path, updateError.value);
            return NextResponse.redirect(new URL('/payment/failed?reason=cast_error', request.url));
          }
          
          return NextResponse.redirect(new URL(`/payment/failed?reason=update_error&details=${encodeURIComponent(updateError.message)}`, request.url));
        }
      } else {
        // If status is not 'success' or missing, treat as failed
        console.log('❌ Test payment failed or cancelled, status:', finalTestStatus);
        transaction.status = 'failed';
        await transaction.save();
        return NextResponse.redirect(new URL(`/payment/failed?reason=user_cancelled&transactionId=${transactionIdStr}`, request.url));
      }
    }

    if (status !== 'OK') {
      transaction.status = 'failed';
      await transaction.save();
      return NextResponse.redirect(new URL(`/payment/failed?reason=user_cancelled&transactionId=${transactionIdStr}`, request.url));
    }

    // Verify payment
    const verification = await verifyPayment(authority, transaction.amount);

    if (!verification.success) {
      transaction.status = 'failed';
      await transaction.save();
      return NextResponse.redirect(new URL(`/payment/failed?reason=verification_failed&transactionId=${transactionIdStr}`, request.url));
    }

    // Update transaction
    transaction.status = 'completed';
    transaction.zarinpalRef = verification.refId;
    
    console.log('💾 Saving transaction (real payment)...');
    await transaction.save();
    console.log('✅ Transaction saved successfully');

    // Update order - Mark as completed after successful payment
    const orderIdObj = typeof transaction.orderId === 'string'
      ? new mongoose.Types.ObjectId(transaction.orderId)
      : transaction.orderId;
    
    console.log('🔍 Looking for order with ID:', orderIdObj);
    const order = await Order.findById(orderIdObj);
    if (order) {
      const orderIdStrReal = typeof order._id === 'object' && order._id !== null && 'toString' in order._id
        ? order._id.toString()
        : String(order._id);
      console.log('✅ Order found:', orderIdStrReal, 'Current status:', order.status);
      order.status = 'completed';
      console.log('💾 Saving order with status:', order.status);
      await order.save();
      console.log('✅ Order saved successfully');

      // Add points to user
      const userIdObj = typeof transaction.userId === 'string'
        ? new mongoose.Types.ObjectId(transaction.userId)
        : transaction.userId;
        
      const user = await User.findById(userIdObj);
      if (user) {
        try {
          const userLevel = (user.level as 'bronze' | 'silver' | 'gold') || 'bronze';
          const pointsEarned = calculatePoints(order.finalAmount, userLevel);
          user.points = (user.points || 0) + pointsEarned;
          if (typeof (user as any).updateLevel === 'function') {
            (user as any).updateLevel();
          }
          await user.save();
        } catch (pointsError: any) {
          console.error('⚠️ Error adding points:', pointsError);
          // Don't fail the payment if points fail
        }
      }
    }

    const finalOrderIdStr = order ? (typeof order._id === 'object' && order._id !== null && 'toString' in order._id
      ? order._id.toString()
      : String(order._id)) : undefined;
    
    return NextResponse.redirect(new URL(`/payment/success?transactionId=${transactionIdStr}&orderId=${finalOrderIdStr || ''}`, request.url));
  } catch (error: any) {
    console.error('❌ Payment callback error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Error name:', error.name);
    if (error.errors) {
      console.error('Validation errors:', error.errors);
    }
    return NextResponse.redirect(new URL('/payment/failed?reason=server_error', request.url));
  }
}

