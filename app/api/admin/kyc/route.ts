import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Kyc from '@/models/Kyc';
import mongoose from 'mongoose';

// Get all KYC requests
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status'); // 'pending', 'verified', 'rejected', or null (all)

    const query: any = {};
    if (status) {
      query.status = status;
    }

    const kycRequests = await Kyc.find(query)
      .populate('userId', 'name phone')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      requests: kycRequests.map((kyc: any) => ({
        _id: kyc._id.toString(),
        userId: kyc.userId?._id?.toString() || kyc.userId?.toString(),
        userName: (kyc.userId as any)?.name || 'نامشخص',
        userPhone: (kyc.userId as any)?.phone || 'نامشخص',
        cardImage: kyc.cardImage,
        selfieImage: kyc.selfieImage,
        status: kyc.status,
        verificationScore: kyc.verificationScore,
        rejectedReason: kyc.rejectedReason,
        createdAt: kyc.createdAt,
        updatedAt: kyc.updatedAt,
      })),
    });
  } catch (error: any) {
    console.error('Get KYC requests error:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}

// Update KYC status (approve/reject)
export async function PUT(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await connectDB();

    const { kycId, status, rejectedReason } = await request.json();

    if (!kycId || !status) {
      return NextResponse.json(
        { error: 'kycId و status الزامی است' },
        { status: 400 }
      );
    }

    if (!['pending', 'verified', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Status نامعتبر است' },
        { status: 400 }
      );
    }

    const kycIdObj = new mongoose.Types.ObjectId(kycId);
    const kyc = await Kyc.findById(kycIdObj);

    if (!kyc) {
      return NextResponse.json(
        { error: 'درخواست KYC یافت نشد' },
        { status: 404 }
      );
    }

    // Update KYC status
    kyc.status = status;
    if (status === 'verified') {
      kyc.verifiedAt = new Date();
      kyc.rejectedReason = undefined;
    } else if (status === 'rejected') {
      kyc.rejectedReason = rejectedReason || 'عدم تطابق مدارک';
      kyc.verifiedAt = undefined;
    } else {
      kyc.verifiedAt = undefined;
      kyc.rejectedReason = undefined;
    }

    await kyc.save();

    // Update user KYC status
    const User = (await import('@/models/User')).default;
    await User.findByIdAndUpdate(kyc.userId, {
      kycStatus: status,
    });

    return NextResponse.json({
      success: true,
      message: `وضعیت KYC به ${status === 'verified' ? 'تأیید شده' : status === 'rejected' ? 'رد شده' : 'در انتظار'} تغییر کرد`,
      kyc: {
        _id: typeof kyc._id === 'object' && kyc._id !== null && 'toString' in kyc._id
          ? kyc._id.toString()
          : String(kyc._id),
        status: kyc.status,
        verifiedAt: kyc.verifiedAt,
        rejectedReason: kyc.rejectedReason,
      },
    });
  } catch (error: any) {
    console.error('Update KYC status error:', error);
    return NextResponse.json(
      { error: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

