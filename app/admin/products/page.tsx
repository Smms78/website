'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/products?limit=100', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (data.success) {
          setProducts(data.products);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 sm:mb-6 md:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">مدیریت محصولات</h1>
        <Link href="/admin/products/new" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">
            <Plus className="ml-2 h-4 w-4" />
            افزودن محصول
          </Button>
        </Link>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input placeholder="جستجو محصول..." className="pr-10" />
            </div>
            <Button>جستجو</Button>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>لیست محصولات ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center py-8">در حال بارگذاری...</p>
          ) : products.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              محصولی یافت نشد
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4">عنوان</th>
                    <th className="text-right p-4">دسته‌بندی</th>
                    <th className="text-right p-4">قیمت</th>
                    <th className="text-right p-4">موجودی</th>
                    <th className="text-right p-4">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => {
                    const displayPrice = product.hasVariants && product.variants && product.variants.length > 0
                      ? `${product.variants.length} نوع`
                      : product.price
                      ? `${product.price.toLocaleString()} تومان`
                      : '-';
                    
                    const displayStock = product.hasVariants && product.variants && product.variants.length > 0
                      ? product.variants.reduce((sum: number, v: any) => sum + (v.stock || 0), 0)
                      : product.stock;
                    
                    const categoryName = product.category && typeof product.category === 'object' 
                      ? product.category.name 
                      : product.category;
                    
                    return (
                      <tr key={product._id} className="border-b">
                        <td className="p-4">{product.title}</td>
                        <td className="p-4">{categoryName || '-'}</td>
                        <td className="p-4">{displayPrice}</td>
                        <td className="p-4">{displayStock}</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Link href={`/admin/products/${product._id}/edit`}>
                              <Button variant="outline" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              onClick={async () => {
                                if (!confirm('آیا مطمئن هستید که می‌خواهید این محصول را حذف کنید؟')) {
                                  return;
                                }
                                try {
                                  const token = localStorage.getItem('token');
                                  const res = await fetch(`/api/products/${product._id}`, {
                                    method: 'DELETE',
                                    headers: {
                                      Authorization: `Bearer ${token}`,
                                    },
                                  });
                                  const data = await res.json();
                                  if (data.success) {
                                    setProducts(products.filter(p => p._id !== product._id));
                                    toast.success('محصول حذف شد');
                                  } else {
                                    toast.error(data.error || 'خطا در حذف محصول');
                                  }
                                } catch (error) {
                                  toast.error('خطای اتصال به سرور');
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

