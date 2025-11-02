import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Blog from '@/models/Blog';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '20');

    const posts = await Blog.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      posts,
    });
  } catch (error: any) {
    console.error('Get blog posts error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    // Check admin auth (should be done with middleware)
    const data = await request.json();

    const post = await Blog.create({
      ...data,
      isPublished: data.isPublished || false,
      publishedAt: data.isPublished ? new Date() : undefined,
    });

    return NextResponse.json({
      success: true,
      post,
    }, { status: 201 });
  } catch (error: any) {
    console.error('Create blog post error:', error);
    return NextResponse.json(
      { error: error.message || 'خطای سرور' },
      { status: 500 }
    );
  }
}

