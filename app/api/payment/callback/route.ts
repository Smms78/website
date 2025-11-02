import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { verifyPayment } from '@/lib/zarinpal';
import Transaction from '@/models/Transaction';
import Order from '@/models/Order';
import User from '@/models/User';
import { calculatePoints } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const authority = searchParams.get('Authority');
    const status = searchParams.get('Status');

    if (!authority) {
      return NextResponse.redirect(new URL('/payment/failed?reason=invalid_authority', request.url));
    }

    const transaction = await Transaction.findOne({ zarinpalAuthority: authority });

    if (!transaction) {
      return NextResponse.redirect(new URL('/payment/failed?reason=transaction_not_found', request.url));
    }

    // Handle test mode
    if (authority.startsWith('TEST_AUTHORITY_')) {
      // Check both 'status' (from test page) and 'Status' (from Zarinpal)
      const testStatus = searchParams.get('status') || searchParams.get('Status');
      console.log('Test mode callback - status:', testStatus, 'authority:', authority);
      
      // If status is explicitly 'success', process successful payment
      if (testStatus && testStatus.toLowerCase() === 'success') {
        console.log('Processing test payment success...');
        
        // Update transaction
        transaction.status = 'completed';
        transaction.zarinpalRef = `TEST_REF_${Date.now()}`;
        await transaction.save();

        // Update order - Mark as completed after successful payment
        const order = await Order.findById(transaction.orderId);
        if (!order) {
          console.error('Order not found for transaction:', transaction.orderId);
          return NextResponse.redirect(new URL('/payment/failed?reason=order_not_found', request.url));
        }
        
        order.status = 'completed';
        await order.save();

        // Add points to user
        const user = await User.findById(transaction.userId);
        if (user) {
          const pointsEarned = calculatePoints(order.finalAmount, user.level);
          user.points += pointsEarned;
          user.updateLevel();
          await user.save();
        }

        console.log('Test payment completed successfully, redirecting to success page');
        return NextResponse.redirect(new URL(`/payment/success?transactionId=${transaction._id}&orderId=${order._id}`, request.url));
      } else {
        // If status is not 'success' or missing, treat as failed
        console.log('Test payment failed or cancelled');
        transaction.status = 'failed';
        await transaction.save();
        return NextResponse.redirect(new URL(`/payment/failed?reason=user_cancelled&transactionId=${transaction._id}`, request.url));
      }
    }

    if (status !== 'OK') {
      transaction.status = 'failed';
      await transaction.save();
      return NextResponse.redirect(new URL(`/payment/failed?reason=user_cancelled&transactionId=${transaction._id}`, request.url));
    }

    // Verify payment
    const verification = await verifyPayment(authority, transaction.amount);

    if (!verification.success) {
      transaction.status = 'failed';
      await transaction.save();
      return NextResponse.redirect(new URL(`/payment/failed?reason=verification_failed&transactionId=${transaction._id}`, request.url));
    }

    // Update transaction
    transaction.status = 'completed';
    transaction.zarinpalRef = verification.refId;
    await transaction.save();

    // Update order - Mark as completed after successful payment
    const order = await Order.findById(transaction.orderId);
    if (order) {
      order.status = 'completed';
      await order.save();

      // Add points to user
      const user = await User.findById(transaction.userId);
      if (user) {
        const pointsEarned = calculatePoints(order.finalAmount, user.level);
        user.points += pointsEarned;
        user.updateLevel();
        await user.save();
      }
    }

    return NextResponse.redirect(new URL(`/payment/success?transactionId=${transaction._id}&orderId=${order?._id}`, request.url));
  } catch (error: any) {
    console.error('Payment callback error:', error);
    return NextResponse.redirect(new URL('/payment/failed?reason=server_error', request.url));
  }
}

