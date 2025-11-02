'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: '',
    price: '',
    discount: '',
    stock: '',
    description: '',
    brand: '',
    images: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        discount: formData.discount ? parseFloat(formData.discount) : undefined,
        stock: parseInt(formData.stock),
        images: formData.images ? formData.images.split(',').map(img => img.trim()) : [],
      };

      const token = localStorage.getItem('token');
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      const data = await res.json();

      if (data.success) {
        toast.success('محصول با موفقیت ایجاد شد');
        router.push('/admin/products');
      } else {
        toast.error(data.error || 'خطا در ایجاد محصول');
      }
    } catch (error: any) {
      console.error('Create product error:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  // Auto-generate slug from title
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    // Better slug generation for Persian and English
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

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowRight className="ml-2 h-4 w-4" />
          بازگشت
        </Button>
        <h1 className="text-3xl font-bold">افزودن محصول جدید</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* اطلاعات اصلی */}
          <Card>
            <CardHeader>
              <CardTitle>اطلاعات اصلی</CardTitle>
              <CardDescription>اطلاعات پایه محصول</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">عنوان محصول *</label>
                <Input
                  value={formData.title}
                  onChange={handleTitleChange}
                  placeholder="مثال: گوشی موبایل سامسونگ"
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Slug (آدرس URL)</label>
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="گوشی-موبایل-سامسونگ"
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">دسته‌بندی *</label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  placeholder="مثال: موبایل"
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">برند</label>
                <Input
                  value={formData.brand}
                  onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                  placeholder="مثال: سامسونگ"
                />
              </div>
            </CardContent>
          </Card>

          {/* قیمت و موجودی */}
          <Card>
            <CardHeader>
              <CardTitle>قیمت و موجودی</CardTitle>
              <CardDescription>تعیین قیمت و تعداد موجودی</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">قیمت (تومان) *</label>
                <Input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="1000000"
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">تخفیف (%)</label>
                <Input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => setFormData(prev => ({ ...prev, discount: e.target.value }))}
                  placeholder="10"
                  min="0"
                  max="100"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">موجودی *</label>
                <Input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                  placeholder="50"
                  required
                  min="0"
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">لینک تصاویر (با کاما جدا کن)</label>
                <Input
                  value={formData.images}
                  onChange={(e) => setFormData(prev => ({ ...prev, images: e.target.value }))}
                  placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  می‌توانی بعداً تصاویر را آپلود کنی
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* توضیحات */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>توضیحات</CardTitle>
            <CardDescription>توضیحات کامل محصول</CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full min-h-[200px] px-3 py-2 border rounded-md"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="توضیحات محصول..."
              required
            />
          </CardContent>
        </Card>

        {/* دکمه‌ها */}
        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            انصراف
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? 'در حال ایجاد...' : 'ایجاد محصول'}
          </Button>
        </div>
      </form>
    </div>
  );
}

