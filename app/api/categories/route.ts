import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Category from '@/models/Category';
import { toStringId } from '@/lib/mongoose-utils';

// Get all active categories (public endpoint)
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const categories = await Category.find({ isActive: true })
      .sort({ order: 1, name: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      categories: categories.map((cat: any) => ({
        ...cat,
        _id: toStringId(cat._id),
        parentId: cat.parentId ? toStringId(cat.parentId) : null,
      })),
    });
  } catch (error: any) {
    console.error('Get categories error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

