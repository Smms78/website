import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';

async function getBlogPosts() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/blog`, {
      cache: 'no-store',
    });
    const data = await res.json();
    return data.posts || [];
  } catch (error) {
    return [];
  }
}

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <div className="container px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">وبلاگ Premufy</h1>

      {posts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">مقاله‌ای منتشر نشده است</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post: any) => (
            <Link key={post._id} href={`/blog/${post.slug}`}>
              <Card className="hover:shadow-lg transition-shadow h-full">
                {post.featuredImage && (
                  <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
                    <Image
                      src={post.featuredImage}
                      alt={post.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold mb-2 line-clamp-2">{post.title}</h2>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{post.author}</span>
                    <span>{new Date(post.createdAt).toLocaleDateString('fa-IR')}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

