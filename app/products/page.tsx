'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const category = searchParams.get('category');
  
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    brand: '',
    minRating: '',
  });

  useEffect(() => {
    fetchProducts();
  }, [category, filters]);

  const fetchProducts = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.brand) params.append('brand', filters.brand);
    if (filters.minRating) params.append('minRating', filters.minRating);

    try {
      const res = await fetch(`/api/products?${params.toString()}`);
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

  return (
    <div className="container px-3 sm:px-4 py-8 w-full max-w-full overflow-x-hidden">
      <h1 className="text-3xl font-bold mb-8">
        {category ? `محصولات ${category}` : 'همه محصولات'}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-1 order-2 lg:order-1">
          <Card className="sticky top-20 sm:top-24 lg:top-4">
            <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
              <h2 className="font-bold text-base sm:text-lg">فیلترها</h2>

              {/* Price Range */}
              <div>
                <label className="block text-xs sm:text-sm font-medium mb-2">محدوده قیمت</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="حداقل"
                    value={filters.minPrice}
                    onChange={(e) =>
                      setFilters({ ...filters, minPrice: e.target.value })
                    }
                    className="text-sm h-9 sm:h-10"
                  />
                  <Input
                    placeholder="حداکثر"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      setFilters({ ...filters, maxPrice: e.target.value })
                    }
                    className="text-sm h-9 sm:h-10"
                  />
                </div>
              </div>

              {/* Brand */}
              <div>
                <label className="block text-xs sm:text-sm font-medium mb-2">برند</label>
                <Input
                  placeholder="نام برند"
                  value={filters.brand}
                  onChange={(e) =>
                    setFilters({ ...filters, brand: e.target.value })
                  }
                  className="text-sm h-9 sm:h-10"
                />
              </div>

              {/* Rating */}
              <div>
                <label className="block text-xs sm:text-sm font-medium mb-2">حداقل امتیاز</label>
                <Input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  placeholder="0"
                  value={filters.minRating}
                  onChange={(e) =>
                    setFilters({ ...filters, minRating: e.target.value })
                  }
                  className="text-sm h-9 sm:h-10"
                />
              </div>

              <Button onClick={fetchProducts} className="w-full h-9 sm:h-10 text-sm sm:text-base">
                اعمال فیلتر
              </Button>
            </CardContent>
          </Card>
        </aside>

        {/* Products Grid */}
        <div className="lg:col-span-3 order-1 lg:order-2">
          {loading ? (
            <div className="text-center py-12 sm:py-16">در حال بارگذاری...</div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 sm:py-16 text-muted-foreground">
              محصولی یافت نشد
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

