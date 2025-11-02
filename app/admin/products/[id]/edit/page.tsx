'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  useEffect(() => {
    // Fetch product data
    const fetchProduct = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`/api/products/${productId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (data.success && data.product) {
          const product = data.product;
          setFormData({
            title: product.title || '',
            slug: product.slug || '',
            category: product.category || '',
            price: product.price?.toString() || '',
            discount: product.discount?.toString() || '',
            stock: product.stock?.toString() || '',
            description: product.description || '',
            brand: product.brand || '',
            images: product.images?.join(', ') || '',
          });
        } else {
          toast.error('محصول یافت نشد');
          router.push('/admin/products');
        }
      } catch (error) {
        toast.error('خطا در بارگذاری محصول');
        router.push('/admin/products');
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        discount: formData.discount ? parseFloat(formData.discount) : undefined,
        stock: parseInt(formData.stock),
        images: formData.images ? formData.images.split(',').map(img => img.trim()) : [],
      };

      const token = localStorage.getItem('token');
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
      });

      const data = await res.json();

      if (data.success) {
        toast.success('محصول با موفقیت به‌روزرسانی شد');
        router.push('/admin/products');
      } else {
        toast.error(data.error || 'خطا در به‌روزرسانی محصول');
      }
    } catch (error: any) {
      console.error('Update product error:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setSaving(false);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData(prev => ({
      ...prev,
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, ''),
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>در حال بارگذاری...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowRight className="ml-2 h-4 w-4" />
          بازگشت
        </Button>
        <h1 className="text-3xl font-bold">ویرایش محصول</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Slug (آدرس URL) *</label>
                <Input
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">دسته‌بندی *</label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">برند</label>
                <Input
                  value={formData.brand}
                  onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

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
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">تخفیف (%)</label>
                <Input
                  type="number"
                  value={formData.discount}
                  onChange={(e) => setFormData(prev => ({ ...prev, discount: e.target.value }))}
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
              </div>
            </CardContent>
          </Card>
        </div>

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
              required
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            انصراف
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
          </Button>
        </div>
      </form>
    </div>
  );
}

