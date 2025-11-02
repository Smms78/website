import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Product from '@/models/Product';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get('category');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const brand = searchParams.get('brand');
    const minRating = searchParams.get('minRating');
    const inStock = searchParams.get('inStock');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') === 'asc' ? 1 : -1;

    const query: any = {};

    if (category) {
      query.category = category;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseInt(minPrice);
      if (maxPrice) query.price.$lte = parseInt(maxPrice);
    }

    if (brand) {
      query.brand = brand;
    }

    if (minRating) {
      query.rating = { $gte: parseFloat(minRating) };
    }

    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find(query)
        .populate('category', 'name')
        .sort({ [sort]: order })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Get products error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    // Check admin auth
    const { getUserFromRequest } = await import('@/lib/auth');
    const user = getUserFromRequest(request);
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'دسترسی غیرمجاز' },
        { status: 403 }
      );
    }

    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.slug || !data.category || !data.description) {
      return NextResponse.json(
        { error: 'فیلدهای الزامی را پر کنید' },
        { status: 400 }
      );
    }

    // Validate price and stock based on hasVariants
    if (!data.hasVariants) {
      if (!data.price || data.stock === undefined) {
        return NextResponse.json(
          { error: 'برای محصول بدون variant، قیمت و موجودی الزامی است' },
          { status: 400 }
        );
      }
    } else {
      if (!data.variants || !Array.isArray(data.variants) || data.variants.length === 0) {
        return NextResponse.json(
          { error: 'محصول با variant باید حداقل یک variant داشته باشد' },
          { status: 400 }
        );
      }
    }

    // Check if slug already exists
    const existingProduct = await Product.findOne({ slug: data.slug });
    if (existingProduct) {
      return NextResponse.json(
        { error: 'این slug قبلاً استفاده شده است' },
        { status: 400 }
      );
    }

    // Convert category to ObjectId if it's a string
    const mongoose = (await import('mongoose')).default;
    let categoryId = data.category;
    if (typeof categoryId === 'string' && mongoose.Types.ObjectId.isValid(categoryId)) {
      categoryId = new mongoose.Types.ObjectId(categoryId);
    }
    
    const product = await Product.create({
      ...data,
      category: categoryId,
      rating: 0,
      reviewsCount: 0,
      isFlashSale: data.isFlashSale || false,
      hasVariants: data.hasVariants || false,
    });

    return NextResponse.json({
      success: true,
      product,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Create product error:', error);
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'این slug قبلاً استفاده شده است' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: error.message || 'خطای سرور' },
      { status: 500 }
    );
  }
}

