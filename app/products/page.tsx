'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Filter, Grid3x3, List, Search, X, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const category = searchParams.get('category');
  
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    brand: '',
    minRating: '',
    search: '',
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
    if (filters.search) params.append('search', filters.search);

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

  const clearFilters = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      brand: '',
      minRating: '',
      search: '',
    });
  };

  const activeFiltersCount = Object.values(filters).filter(v => v).length;

  return (
    <div className="bg-gradient-to-b from-gray-50 via-white to-gray-50 min-h-screen w-full overflow-x-hidden">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-primary via-primary/95 to-secondary py-6 sm:py-8 shadow-lg">
        <div className="container px-3 sm:px-4 w-full max-w-full">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2">
            {category ? `محصولات ${category}` : 'همه محصولات'}
          </h1>
          <p className="text-white/90 text-sm sm:text-base">بهترین محصولات با بهترین قیمت‌ها</p>
        </div>
      </div>

      <div className="container px-3 sm:px-4 py-6 sm:py-8 w-full max-w-full">
        {/* Search & View Controls */}
        <div className="mb-6 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              placeholder="جستجو در محصولات..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="pr-12 h-12 text-base rounded-xl border-2 focus:border-primary"
            />
          </div>

          {/* Filters & View Toggle */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="relative"
            >
              <Filter className="h-4 w-4 ml-2" />
              فیلترها
              {activeFiltersCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>

            <div className="flex items-center gap-2 bg-white rounded-xl p-1 border-2 border-gray-200">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-lg"
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-lg"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Active Filters */}
          {activeFiltersCount > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600">فیلترهای فعال:</span>
              {filters.minPrice && (
                <Badge variant="secondary" className="gap-1">
                  حداقل قیمت: {parseInt(filters.minPrice).toLocaleString('fa-IR')}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilters({ ...filters, minPrice: '' })} />
                </Badge>
              )}
              {filters.maxPrice && (
                <Badge variant="secondary" className="gap-1">
                  حداکثر قیمت: {parseInt(filters.maxPrice).toLocaleString('fa-IR')}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilters({ ...filters, maxPrice: '' })} />
                </Badge>
              )}
              {filters.brand && (
                <Badge variant="secondary" className="gap-1">
                  برند: {filters.brand}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilters({ ...filters, brand: '' })} />
                </Badge>
              )}
              {filters.minRating && (
                <Badge variant="secondary" className="gap-1">
                  حداقل امتیاز: {filters.minRating}
                  <X className="h-3 w-3 cursor-pointer" onClick={() => setFilters({ ...filters, minRating: '' })} />
                </Badge>
              )}
              <Button variant="ghost" size="sm" onClick={clearFilters} className="text-red-600 hover:text-red-700">
                پاک کردن همه
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <aside className={`lg:col-span-1 transition-all duration-300 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <Card className="sticky top-24 shadow-xl border-0 bg-white">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="h-5 w-5 text-primary" />
                    فیلترها
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-6 space-y-6">
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-semibold mb-3 text-gray-700">محدوده قیمت (تومان)</label>
                  <div className="space-y-3">
                    <Input
                      placeholder="حداقل قیمت"
                      value={filters.minPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, minPrice: e.target.value })
                      }
                      className="h-11 rounded-xl"
                      type="number"
                    />
                    <Input
                      placeholder="حداکثر قیمت"
                      value={filters.maxPrice}
                      onChange={(e) =>
                        setFilters({ ...filters, maxPrice: e.target.value })
                      }
                      className="h-11 rounded-xl"
                      type="number"
                    />
                  </div>
                </div>

                {/* Brand */}
                <div>
                  <label className="block text-sm font-semibold mb-3 text-gray-700">برند</label>
                  <Input
                    placeholder="جستجوی برند..."
                    value={filters.brand}
                    onChange={(e) =>
                      setFilters({ ...filters, brand: e.target.value })
                    }
                    className="h-11 rounded-xl"
                  />
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-sm font-semibold mb-3 text-gray-700">حداقل امتیاز</label>
                  <Input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    placeholder="0 تا 5"
                    value={filters.minRating}
                    onChange={(e) =>
                      setFilters({ ...filters, minRating: e.target.value })
                    }
                    className="h-11 rounded-xl"
                  />
                </div>

                <Button onClick={fetchProducts} className="w-full h-11 rounded-xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90">
                  اعمال فیلترها
                </Button>
                {activeFiltersCount > 0 && (
                  <Button variant="outline" onClick={clearFilters} className="w-full h-11 rounded-xl">
                    پاک کردن فیلترها
                  </Button>
                )}
              </CardContent>
            </Card>
          </aside>

          {/* Products Grid/List */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-gray-600">در حال بارگذاری محصولات...</p>
                </div>
              </div>
            ) : products.length === 0 ? (
              <Card className="shadow-lg">
                <CardContent className="p-12 text-center">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold mb-2 text-gray-900">محصولی یافت نشد</h3>
                  <p className="text-muted-foreground mb-4">لطفا فیلترها را تغییر دهید یا محصول دیگری جستجو کنید</p>
                  <Button onClick={clearFilters} variant="outline">
                    پاک کردن فیلترها
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="mb-4 text-sm text-gray-600">
                  <span className="font-semibold">{products.length}</span> محصول یافت شد
                </div>
                <div className={`grid gap-4 sm:gap-5 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3' 
                    : 'grid-cols-1'
                }`}>
                  {products.map((product, index) => (
                    <div key={product._id} className="animate-scale-in" style={{ animationDelay: `${index * 50}ms` }}>
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
