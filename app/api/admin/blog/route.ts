import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Blog from '@/models/Blog';
import { getUserFromRequest } from '@/lib/auth';

// Get all blog posts (admin only - includes unpublished)
export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'دسترسی غیرمجاز' },
        { status: 403 }
      );
    }

    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get('status'); // 'published', 'draft', or null (all)

    const query: any = {};
    if (status === 'published') {
      query.isPublished = true;
    } else if (status === 'draft') {
      query.isPublished = false;
    }

    const posts = await Blog.find(query)
      .sort({ createdAt: -1 })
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
    console.error('Get admin blog posts error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

