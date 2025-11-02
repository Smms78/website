'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import toast from 'react-hot-toast';
import { Loader2, PlusCircle, Edit, Trash2, Eye, FileText, Search } from 'lucide-react';
import RichTextEditor from '@/components/RichTextEditor';

export default function AdminBlogPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    content: '',
    excerpt: '',
    featuredImage: '',
    author: 'Premufy Team',
    category: 'عمومی',
    tags: '',
    isPublished: false,
  });

  useEffect(() => {
    fetchPosts();
  }, [statusFilter]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const queryParams = new URLSearchParams();
      if (statusFilter !== 'all') {
        queryParams.append('status', statusFilter);
      }

      const res = await fetch(`/api/admin/blog?${queryParams.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (data.success) {
        setPosts(data.posts || []);
      } else {
        toast.error(data.error || 'خطا در دریافت مقالات');
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(Boolean);

      const url = editingPost ? `/api/admin/blog/${editingPost._id}` : '/api/blog';
      const method = editingPost ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          tags: tagsArray,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success(editingPost ? 'مقاله با موفقیت ویرایش شد!' : 'مقاله با موفقیت ایجاد شد!');
        setIsCreating(false);
        setEditingPost(null);
        resetForm();
        fetchPosts();
      } else {
        toast.error(data.error || 'خطا در ذخیره مقاله');
      }
    } catch (error) {
      console.error('Error saving post:', error);
      toast.error('خطای اتصال به سرور');
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm('آیا مطمئن هستید که می‌خواهید این مقاله را حذف کنید؟')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/blog/${postId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (data.success) {
        toast.success('مقاله با موفقیت حذف شد!');
        fetchPosts();
      } else {
        toast.error(data.error || 'خطا در حذف مقاله');
      }
    } catch (error) {
      console.error('Error deleting post:', error);
      toast.error('خطای اتصال به سرور');
    }
  };

  const handleEdit = async (postId: string) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/blog/${postId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (data.success) {
        const post = data.post;
        setFormData({
          title: post.title || '',
          slug: post.slug || '',
          content: post.content || '',
          excerpt: post.excerpt || '',
          featuredImage: post.featuredImage || '',
          author: post.author || 'Premufy Team',
          category: post.category || 'عمومی',
          tags: post.tags?.join(', ') || '',
          isPublished: post.isPublished || false,
        });
        setEditingPost(post);
        setIsCreating(true);
      } else {
        toast.error(data.error || 'خطا در دریافت مقاله');
      }
    } catch (error) {
      console.error('Error fetching post:', error);
      toast.error('خطای اتصال به سرور');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      content: '',
      excerpt: '',
      featuredImage: '',
      author: 'Premufy Team',
      category: 'عمومی',
      tags: '',
      isPublished: false,
    });
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\u0600-\u06FFa-z0-9-]/g, '')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '');
    
    setFormData(prev => ({
      ...prev,
      title,
      slug: slug || prev.slug,
    }));
  };

  const filteredPosts = posts.filter(post => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      post.title?.toLowerCase().includes(searchLower) ||
      post.excerpt?.toLowerCase().includes(searchLower) ||
      post.author?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) {
    return (
      <div className="container px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold flex items-center gap-2">
          <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
          مدیریت وبلاگ
        </h1>
        <Button onClick={() => { setIsCreating(true); setEditingPost(null); resetForm(); }}>
          <PlusCircle className="ml-2 h-4 w-4" />
          مقاله جدید
        </Button>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>فیلتر و جستجو</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="status-filter">وضعیت</Label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger id="status-filter" className="w-full">
                <SelectValue placeholder="همه وضعیت‌ها" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">همه</SelectItem>
                <SelectItem value="published">منتشر شده</SelectItem>
                <SelectItem value="draft">پیش‌نویس</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="search">جستجو</Label>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="search"
                placeholder="جستجو در عنوان، خلاصه یا نویسنده..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>لیست مقالات ({filteredPosts.length})</CardTitle>
          <CardDescription>مدیریت و ویرایش مقالات وبلاگ</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredPosts.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">مقاله‌ای یافت نشد.</p>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <div
                  key={post._id}
                  className="border rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-800 truncate">{post.title}</h3>
                      <Badge variant={post.isPublished ? 'default' : 'secondary'}>
                        {post.isPublished ? 'منتشر شده' : 'پیش‌نویس'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{post.excerpt}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>نویسنده: {post.author}</span>
                      <span>•</span>
                      <span>دسته‌بندی: {post.category}</span>
                      <span>•</span>
                      <span>بازدید: {post.views || 0}</span>
                      <span>•</span>
                      <span>{new Date(post.createdAt).toLocaleDateString('fa-IR')}</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2">
                    {post.isPublished && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(post._id)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(post._id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isCreating} onOpenChange={setIsCreating}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPost ? 'ویرایش مقاله' : 'مقاله جدید'}</DialogTitle>
            <DialogDescription>
              {editingPost ? 'اطلاعات مقاله را ویرایش کنید' : 'مقاله جدید را ایجاد کنید'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="title">عنوان *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={handleTitleChange}
                  required
                  placeholder="عنوان مقاله"
                />
              </div>
              <div>
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="slug-مقاله"
                />
              </div>
              <div>
                <Label htmlFor="category">دسته‌بندی</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="عمومی"
                />
              </div>
              <div>
                <Label htmlFor="author">نویسنده</Label>
                <Input
                  id="author"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  placeholder="Premufy Team"
                />
              </div>
              <div>
                <Label htmlFor="featuredImage">تصویر شاخص (URL)</Label>
                <Input
                  id="featuredImage"
                  value={formData.featuredImage}
                  onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  type="url"
                />
              </div>
              <div>
                <Label htmlFor="tags">تگ‌ها (با کاما جدا کنید)</Label>
                <Input
                  id="tags"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="تگ1, تگ2, تگ3"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="excerpt">خلاصه *</Label>
              <Textarea
                id="excerpt"
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                rows={3}
                required
                placeholder="خلاصه کوتاه مقاله..."
              />
            </div>
            <div>
              <Label htmlFor="content">محتوا *</Label>
              <RichTextEditor
                value={formData.content}
                onChange={(value) => setFormData({ ...formData, content: value })}
                placeholder="محتوا کامل مقاله..."
                className="mt-2"
              />
            </div>
            <div className="flex items-center space-x-2 space-x-reverse">
              <input
                type="checkbox"
                id="isPublished"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                className="rounded"
              />
              <Label htmlFor="isPublished" className="cursor-pointer">
                منتشر شده
              </Label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setIsCreating(false); setEditingPost(null); resetForm(); }}>
                انصراف
              </Button>
              <Button type="submit">
                {editingPost ? 'ذخیره تغییرات' : 'ایجاد مقاله'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
