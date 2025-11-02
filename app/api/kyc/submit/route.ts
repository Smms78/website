import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getUserFromRequest } from '@/lib/auth';
import Kyc from '@/models/Kyc';
import { verifyKycWithAI } from '@/lib/kyc-ai';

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

    const formData = await request.formData();
    const cardImageFile = formData.get('cardImage') as File;
    const selfieImageFile = formData.get('selfieImage') as File;

    if (!cardImageFile || !selfieImageFile) {
      return NextResponse.json(
        { error: 'لطفا هر دو تصویر را آپلود کنید' },
        { status: 400 }
      );
    }

    // In production, upload to cloud storage (AWS S3, Cloudinary, etc.)
    // For now, we'll use base64 or save to public/uploads (not recommended for production)
    const cardImageBuffer = await cardImageFile.arrayBuffer();
    const selfieImageBuffer = await selfieImageFile.arrayBuffer();

    // Convert to base64 for storage (in production, use proper file storage)
    const cardImageBase64 = Buffer.from(cardImageBuffer).toString('base64');
    const selfieImageBase64 = Buffer.from(selfieImageBuffer).toString('base64');

    // For now, we'll use data URLs. In production, upload to cloud storage
    const cardImageUrl = `data:${cardImageFile.type};base64,${cardImageBase64}`;
    const selfieImageUrl = `data:${selfieImageFile.type};base64,${selfieImageBase64}`;

    // Check if KYC already exists
    const existingKyc = await Kyc.findOne({ userId: user.userId });

    if (existingKyc && existingKyc.status === 'verified') {
      return NextResponse.json(
        { error: 'هویت شما قبلاً تأیید شده است' },
        { status: 400 }
      );
    }

    // Verify with AI
    const verification = await verifyKycWithAI(cardImageUrl, selfieImageUrl);

    const kycData: any = {
      userId: user.userId,
      cardImage: cardImageUrl,
      selfieImage: selfieImageUrl,
      status: verification.isVerified ? 'verified' : 'pending',
      verificationScore: verification.score,
    };

    if (verification.isVerified) {
      kycData.verifiedAt = new Date();
    } else if (verification.score < 80) {
      kycData.rejectedReason = 'امتیاز تطبیق کمتر از 80%';
    }

    let kyc;
    if (existingKyc) {
      kyc = await Kyc.findOneAndUpdate(
        { userId: user.userId },
        kycData,
        { new: true }
      );
    } else {
      kyc = await Kyc.create(kycData);
    }

    // Update user KYC status
    if (!kyc) {
      return NextResponse.json(
        { error: 'خطا در ایجاد درخواست KYC' },
        { status: 500 }
      );
    }

    const User = (await import('@/models/User')).default;
    await User.findByIdAndUpdate(user.userId, {
      kycStatus: kyc.status,
    });

    return NextResponse.json({
      success: true,
      kyc: {
        status: kyc.status,
        verificationScore: kyc.verificationScore,
      },
    });
  } catch (error: any) {
    console.error('KYC submit error:', error);
    return NextResponse.json(
      { error: error.message || 'خطای سرور' },
      { status: 500 }
    );
  }
}

