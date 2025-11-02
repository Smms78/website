import { notFound } from 'next/navigation';
import connectDB from '@/lib/mongodb';
import Blog from '@/models/Blog';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Calendar, User, Eye, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';

async function getBlogPost(slug: string) {
  try {
    await connectDB();

    // Normalize slug
    const normalizedSlug = slug.trim();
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
        isPublished: true,
      }).lean();
      
      if (post) {
        break;
      }
    }

    return post;
  } catch (error: any) {
    console.error('Error fetching blog post:', error);
    return null;
  }
}

async function getRelatedPosts(currentSlug: string, category: string, limit: number = 3) {
  try {
    await connectDB();

    const posts = await Blog.find({
      slug: { $ne: currentSlug },
      category,
      isPublished: true,
    })
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(limit)
      .lean();

    return posts;
  } catch (error: any) {
    console.error('Error fetching related posts:', error);
    return [];
  }
}

export default async function BlogPostPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> | { slug: string } 
}) {
  const resolvedParams = await Promise.resolve(params);
  const post = await getBlogPost(resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = await getRelatedPosts(
    resolvedParams.slug,
    (post as any).category || 'عمومی',
    3
  );

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
      <div className="max-w-4xl mx-auto">
        <Link href="/blog">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="ml-2 h-4 w-4" />
            بازگشت به وبلاگ
          </Button>
        </Link>

        <article className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Featured Image */}
          {(post as any).featuredImage && (
            <div className="relative h-64 sm:h-96 w-full overflow-hidden">
              <Image
                src={(post as any).featuredImage}
                alt={(post as any).title}
                fill
                className="object-cover"
                priority
              />
            </div>
          )}

          {/* Article Header */}
          <div className="p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-gray-900">
              {(post as any).title}
            </h1>

            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6 pb-6 border-b">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{(post as any).author || 'Premufy Team'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  {new Date((post as any).publishedAt || (post as any).createdAt).toLocaleDateString('fa-IR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>{(post as any).views || 0} بازدید</span>
              </div>
              {(post as any).category && (
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  <span>{(post as any).category}</span>
                </div>
              )}
            </div>

            {/* Content */}
            <div 
              className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 prose-ul:text-gray-700 prose-ol:text-gray-700"
              dangerouslySetInnerHTML={{ __html: (post as any).content.replace(/\n/g, '<br />') }}
            />

            {/* Tags */}
            {(post as any).tags && (post as any).tags.length > 0 && (
              <div className="mt-8 pt-6 border-t">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-gray-700">تگ‌ها:</span>
                  {(post as any).tags.map((tag: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">مقالات مرتبط</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost: any) => (
                <Link
                  key={relatedPost._id}
                  href={`/blog/${relatedPost.slug}`}
                  className="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {relatedPost.featuredImage && (
                    <div className="relative h-40 w-full overflow-hidden">
                      <Image
                        src={relatedPost.featuredImage}
                        alt={relatedPost.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {relatedPost.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {relatedPost.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

