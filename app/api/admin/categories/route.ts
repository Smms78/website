import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Category from '@/models/Category';
import { getUserFromRequest } from '@/lib/auth';
import { generateSlug } from '@/lib/utils';
import { toStringId } from '@/lib/mongoose-utils';

// Get all categories
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const categories = await Category.find()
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

// Create category
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const data = await request.json();

    if (!data.name) {
      return NextResponse.json({ error: 'نام دسته‌بندی الزامی است' }, { status: 400 });
    }

    const slug = data.slug || generateSlug(data.name);

    // Check if slug already exists
    const existing = await Category.findOne({ slug });
    if (existing) {
      return NextResponse.json({ error: 'این slug قبلاً استفاده شده است' }, { status: 400 });
    }

    const category = await Category.create({
      name: data.name,
      slug,
      description: data.description,
      icon: data.icon,
      parentId: data.parentId || null,
      isActive: data.isActive !== false,
      order: data.order || 0,
    });

    return NextResponse.json({
      success: true,
      category: {
        ...category.toObject(),
        _id: toStringId(category._id),
        parentId: category.parentId ? toStringId(category.parentId) : null,
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error('Create category error:', error);
    if (error.code === 11000) {
      return NextResponse.json({ error: 'این نام یا slug قبلاً استفاده شده است' }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

