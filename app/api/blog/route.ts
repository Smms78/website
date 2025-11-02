import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Blog from '@/models/Blog';
import { getUserFromRequest } from '@/lib/auth';
import { generateSlug } from '@/lib/utils';
import mongoose from 'mongoose';

// Get published blog posts (public)
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20');
    const category = searchParams.get('category');

    const query: any = { isPublished: true };
    if (category) {
      query.category = category;
    }

    const posts = await Blog.find(query)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      posts: posts.map((post: any) => ({
        ...post,
        _id: typeof post._id === 'object' && post._id !== null && 'toString' in post._id
          ? post._id.toString()
          : String(post._id),
      })),
    });
  } catch (error: any) {
    console.error('Get blog posts error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

// Create new blog post (admin only)
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'دسترسی غیرمجاز' },
        { status: 403 }
      );
    }

    await connectDB();

    const data = await request.json();

    // Validate required fields
    if (!data.title || !data.content || !data.excerpt) {
      return NextResponse.json(
        { error: 'عنوان، محتوا و خلاصه الزامی است' },
        { status: 400 }
      );
    }

    // Generate slug from title if not provided
    const slug = data.slug || generateSlug(data.title);

    // Check if slug already exists
    const existingPost = await Blog.findOne({ slug });
    if (existingPost) {
      return NextResponse.json(
        { error: 'این slug قبلاً استفاده شده است' },
        { status: 400 }
      );
    }

    const post = await Blog.create({
      title: data.title,
      slug,
      content: data.content,
      excerpt: data.excerpt,
      featuredImage: data.featuredImage || '',
      author: data.author || 'Premufy Team',
      category: data.category || 'عمومی',
      tags: data.tags || [],
      isPublished: data.isPublished || false,
      publishedAt: data.isPublished ? new Date() : undefined,
    });

    const postId = typeof post._id === 'object' && post._id !== null && 'toString' in post._id
      ? post._id.toString()
      : String(post._id);

    return NextResponse.json({
      success: true,
      post: {
        ...post.toObject(),
        _id: postId,
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error('Create blog post error:', error);
    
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

