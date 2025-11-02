import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Blog from '@/models/Blog';

// Get single blog post by slug (public)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> | { slug: string } }
) {
  try {
    await connectDB();

    const resolvedParams = await Promise.resolve(params);
    const slug = resolvedParams.slug;

    // Normalize slug
    const normalizedSlug = slug.trim();
    
    // Try multiple slug variants (similar to product page)
    const slugsToTry: string[] = [normalizedSlug];
    
    try {
      const decoded = decodeURIComponent(normalizedSlug);
      if (decoded !== normalizedSlug && !slugsToTry.includes(decoded)) {
        slugsToTry.push(decoded);
      }
    } catch (e) {
      // Continue
    }

    let post = null;
    for (const slugToTry of slugsToTry) {
      post = await Blog.findOne({ 
        slug: slugToTry,
        isPublished: true, // Only published posts
      }).lean();
      
      if (post) {
        break;
      }
    }

    if (!post) {
      return NextResponse.json(
        { error: 'مقاله یافت نشد' },
        { status: 404 }
      );
    }

    // Increment views
    await Blog.findByIdAndUpdate(post._id, { 
      $inc: { views: 1 } 
    });

    const postIdStr = typeof post._id === 'object' && post._id !== null && 'toString' in post._id
      ? post._id.toString()
      : String(post._id);

    return NextResponse.json({
      success: true,
      post: {
        ...post,
        _id: postIdStr,
        views: (post.views || 0) + 1, // Return incremented view count
      },
    });
  } catch (error: any) {
    console.error('Get blog post by slug error:', error);
    return NextResponse.json(
      { error: 'خطای سرور' },
      { status: 500 }
    );
  }
}

