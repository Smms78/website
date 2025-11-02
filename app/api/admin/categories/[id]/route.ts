import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Category from '@/models/Category';
import { getUserFromRequest } from '@/lib/auth';
import mongoose from 'mongoose';
import { generateSlug } from '@/lib/utils';
import { toStringId } from '@/lib/mongoose-utils';

// Get single category
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
    }

    const category = await Category.findById(params.id).lean();

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      category: {
        ...category,
        _id: toStringId(category._id),
        parentId: category.parentId ? toStringId(category.parentId) : null,
      },
    });
  } catch (error: any) {
    console.error('Get category error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// Update category
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
    }

    const data = await request.json();

    if (!data.name) {
      return NextResponse.json({ error: 'نام دسته‌بندی الزامی است' }, { status: 400 });
    }

    const slug = data.slug || generateSlug(data.name);

    // Check if slug exists for another category
    const existing = await Category.findOne({ slug, _id: { $ne: params.id } });
    if (existing) {
      return NextResponse.json({ error: 'این slug قبلاً استفاده شده است' }, { status: 400 });
    }

    const category = await Category.findByIdAndUpdate(
      params.id,
      {
        name: data.name,
        slug,
        description: data.description,
        icon: data.icon,
        parentId: data.parentId || null,
        isActive: data.isActive !== false,
        order: data.order || 0,
      },
      { new: true, runValidators: true }
    ).lean();

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      category: {
        ...category,
        _id: toStringId(category._id),
        parentId: category.parentId ? toStringId(category.parentId) : null,
      },
    });
  } catch (error: any) {
    console.error('Update category error:', error);
    if (error.code === 11000) {
      return NextResponse.json({ error: 'این نام یا slug قبلاً استفاده شده است' }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}

// Delete category
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json({ error: 'Invalid category ID' }, { status: 400 });
    }

    // Check if category has products
    const Product = (await import('@/models/Product')).default;
    const productsCount = await Product.countDocuments({ category: params.id });

    if (productsCount > 0) {
      return NextResponse.json(
        { error: `این دسته‌بندی در ${productsCount} محصول استفاده شده است. ابتدا محصولات را تغییر دهید.` },
        { status: 400 }
      );
    }

    const category = await Category.findByIdAndDelete(params.id);

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'دسته‌بندی با موفقیت حذف شد' });
  } catch (error: any) {
    console.error('Delete category error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

