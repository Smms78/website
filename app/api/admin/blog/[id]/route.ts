import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Blog from '@/models/Blog';
import { getUserFromRequest } from '@/lib/auth';
import { generateSlug } from '@/lib/utils';
import mongoose from 'mongoose';

// Get single blog post by ID (admin)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'دسترسی غیرمجاز' },
        { status: 403 }
      );
    }

    await connectDB();

    const resolvedParams = await Promise.resolve(params);
    const postId = resolvedParams.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return NextResponse.json(
        { error: 'شناسه مقاله نامعتبر است' },
        { status: 400 }
      );
    }

    const post = await Blog.findById(postId).lean();

    if (!post) {
      return NextResponse.json(
        { error: 'مقاله یافت نشد' },
        { status: 404 }
      );
    }

    const postIdStr = typeof post._id === 'object' && post._id !== null && 'toString' in post._id
      ? post._id.toString()
      : String(post._id);

    return NextResponse.json({
      success: true,
      post: {
        ...post,
        _id: postIdStr,
      },
    });
  } catch (error: any) {
    console.error('Get admin blog post error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

// Update blog post (admin)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'دسترسی غیرمجاز' },
        { status: 403 }
      );
    }

    await connectDB();

    const resolvedParams = await Promise.resolve(params);
    const postId = resolvedParams.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return NextResponse.json(
        { error: 'شناسه مقاله نامعتبر است' },
        { status: 400 }
      );
    }

    const data = await request.json();
    const post = await Blog.findById(postId);

    if (!post) {
      return NextResponse.json(
        { error: 'مقاله یافت نشد' },
        { status: 404 }
      );
    }

    // Update fields
    if (data.title) post.title = data.title;
    if (data.content) post.content = data.content;
    if (data.excerpt) post.excerpt = data.excerpt;
    if (data.featuredImage !== undefined) post.featuredImage = data.featuredImage;
    if (data.author) post.author = data.author;
    if (data.category) post.category = data.category;
    if (data.tags) post.tags = data.tags;

    // Handle slug
    if (data.slug) {
      // Check if new slug conflicts with another post
      const existingPost = await Blog.findOne({ 
        slug: data.slug, 
        _id: { $ne: postId } 
      });
      if (existingPost) {
        return NextResponse.json(
          { error: 'این slug قبلاً استفاده شده است' },
          { status: 400 }
        );
      }
      post.slug = data.slug;
    } else if (data.title && data.title !== post.title) {
      // Auto-generate slug if title changed but slug not provided
      const newSlug = generateSlug(data.title);
      const existingPost = await Blog.findOne({ 
        slug: newSlug, 
        _id: { $ne: postId } 
      });
      if (!existingPost) {
        post.slug = newSlug;
      }
    }

    // Handle publication status
    if (data.isPublished !== undefined) {
      post.isPublished = data.isPublished;
      if (data.isPublished && !post.publishedAt) {
        post.publishedAt = new Date();
      } else if (!data.isPublished) {
        post.publishedAt = undefined;
      }
    }

    await post.save();

    const postIdStr = typeof post._id === 'object' && post._id !== null && 'toString' in post._id
      ? post._id.toString()
      : String(post._id);

    return NextResponse.json({
      success: true,
      post: {
        ...post.toObject(),
        _id: postIdStr,
      },
    });
  } catch (error: any) {
    console.error('Update blog post error:', error);
    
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

// Delete blog post (admin)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'دسترسی غیرمجاز' },
        { status: 403 }
      );
    }

    await connectDB();

    const resolvedParams = await Promise.resolve(params);
    const postId = resolvedParams.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return NextResponse.json(
        { error: 'شناسه مقاله نامعتبر است' },
        { status: 400 }
      );
    }

    const post = await Blog.findByIdAndDelete(postId);

    if (!post) {
      return NextResponse.json(
        { error: 'مقاله یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'مقاله با موفقیت حذف شد',
    });
  } catch (error: any) {
    console.error('Delete blog post error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

