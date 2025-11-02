import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import { Clock, TrendingUp, Star, Sparkles, ChevronLeft, Gift } from 'lucide-react';

async function getFeaturedProducts() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/products?limit=8&sort=rating&order=desc`, {
      cache: 'no-store',
    });
    const data = await res.json();
    return data.products || [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

async function getFlashSaleProducts() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/products?isFlashSale=true&limit=6`, {
      cache: 'no-store',
    });
    const data = await res.json();
    return data.products || [];
  } catch (error) {
    return [];
  }
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();
  const flashSaleProducts = await getFlashSaleProducts();

  return (
    <div className="flex flex-col bg-gradient-to-b from-gray-50 via-white to-gray-50 w-full overflow-x-hidden">
      {/* Hero Banner - Ultra Modern */}
      <section className="bg-gradient-to-br from-primary via-primary via-secondary to-primary py-12 sm:py-16 md:py-20 overflow-hidden relative w-full min-h-[400px] sm:min-h-[500px]">
        {/* Animated background elements */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjA1IiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-30"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        
        <div className="container px-3 sm:px-4 relative z-10 w-full max-w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
            {/* Banner Content - Enhanced */}
            <div className="lg:col-span-7 text-white animate-slide-up">
              <div className="inline-block mb-4 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full border border-white/30">
                <span className="text-sm sm:text-base font-semibold">✨ پیشنهاد ویژه</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 sm:mb-6 leading-tight">
                خوش آمدید به <br className="hidden sm:block" />
                <span className="bg-gradient-to-r from-white via-yellow-200 to-white bg-clip-text text-transparent animate-gradient bg-[length:200%_100%]">
                  فروشگاه Premufy
                </span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl mb-6 sm:mb-8 opacity-95 font-medium leading-relaxed">
                بهترین محصولات با بهترین قیمت‌ها 💎
                <br className="hidden sm:block" />
                <span className="text-base sm:text-lg opacity-80">ارسال سریع • تضمین کیفیت • پشتیبانی ۲۴/۷</span>
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/products">
                  <Button size="lg" className="bg-white text-primary hover:bg-gray-50 text-base sm:text-lg px-6 sm:px-10 h-14 sm:h-16 font-bold rounded-2xl w-full sm:w-auto shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105 glow">
                    🛍️ مشاهده محصولات
                    <ChevronLeft className="mr-2 h-5 w-5 sm:h-6 sm:w-6" />
                  </Button>
                </Link>
                <Link href="/products?isFlashSale=true">
                  <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white/10 text-base sm:text-lg px-6 sm:px-10 h-14 sm:h-16 font-bold rounded-2xl w-full sm:w-auto backdrop-blur-md hover:scale-105 transition-all duration-300">
                    ⚡ فروش ویژه
                    <ChevronLeft className="mr-2 h-5 w-5 sm:h-6 sm:w-6" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Banner Image/Decoration - Enhanced */}
            <div className="lg:col-span-5 hidden lg:flex items-center justify-center animate-float">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-white/10 rounded-3xl blur-2xl transform rotate-6"></div>
                <div className="relative glass rounded-3xl p-12 flex items-center justify-center border border-white/20 shadow-2xl">
                  <div className="relative">
                    <Gift className="h-48 w-48 text-white/40 animate-pulse" />
                    <div className="absolute top-0 right-0 w-16 h-16 bg-yellow-400 rounded-full blur-xl animate-ping"></div>
                    <div className="absolute bottom-0 left-0 w-20 h-20 bg-primary rounded-full blur-xl animate-pulse delay-500"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Wave decoration - Enhanced */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1200 120" className="w-full h-16 sm:h-20 fill-white">
            <path d="M0,60 Q300,120 600,60 T1200,60 L1200,120 L0,120 Z" />
          </svg>
        </div>
      </section>

      {/* Quick Access Categories - Ultra Modern */}
      <section className="py-6 sm:py-8 bg-white border-b shadow-sm w-full overflow-x-hidden">
        <div className="container px-3 sm:px-4 w-full max-w-full">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-3 sm:gap-4 md:gap-5 w-full">
            {[
              { name: 'موبایل', icon: '📱', gradient: 'from-red-400 to-red-600', bg: 'bg-red-50' },
              { name: 'لپ‌تاپ', icon: '💻', gradient: 'from-blue-400 to-blue-600', bg: 'bg-blue-50' },
              { name: 'تلویزیون', icon: '📺', gradient: 'from-purple-400 to-purple-600', bg: 'bg-purple-50' },
              { name: 'هدفون', icon: '🎧', gradient: 'from-green-400 to-green-600', bg: 'bg-green-50' },
              { name: 'ساعت', icon: '⌚', gradient: 'from-yellow-400 to-yellow-600', bg: 'bg-yellow-50' },
              { name: 'تبلت', icon: '📱', gradient: 'from-pink-400 to-pink-600', bg: 'bg-pink-50' },
              { name: 'گوشی', icon: '📱', gradient: 'from-indigo-400 to-indigo-600', bg: 'bg-indigo-50' },
              { name: 'کیبورد', icon: '⌨️', gradient: 'from-orange-400 to-orange-600', bg: 'bg-orange-50' },
              { name: 'ماوس', icon: '🖱️', gradient: 'from-teal-400 to-teal-600', bg: 'bg-teal-50' },
              { name: 'اسپیکر', icon: '🔊', gradient: 'from-cyan-400 to-cyan-600', bg: 'bg-cyan-50' },
              { name: 'دوربین', icon: '📷', gradient: 'from-rose-400 to-rose-600', bg: 'bg-rose-50' },
              { name: 'سایر', icon: '📦', gradient: 'from-gray-400 to-gray-600', bg: 'bg-gray-50' },
            ].map((cat, index) => (
              <Link key={cat.name} href={`/category/${cat.name}`} className="animate-scale-in" style={{ animationDelay: `${index * 50}ms` }}>
                <div className="flex flex-col items-center gap-2 sm:gap-3 p-3 sm:p-5 hover:shadow-2xl transition-all duration-300 rounded-2xl cursor-pointer group bg-white border border-gray-100 hover:border-transparent hover:-translate-y-2">
                  <div className={`relative ${cat.bg} w-14 h-14 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl group-hover:scale-125 transition-all duration-300 shadow-md group-hover:shadow-xl`}>
                    <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300`}></div>
                    <span className="relative z-10 group-hover:scale-110 transition-transform duration-300">{cat.icon}</span>
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold text-gray-700 group-hover:text-gray-900 text-center leading-tight transition-colors duration-300">{cat.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Flash Sale - Ultra Modern */}
      {flashSaleProducts.length > 0 && (
        <section className="py-6 sm:py-10 bg-gradient-to-b from-white to-gray-50 w-full overflow-x-hidden relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmVkIiBzdHJva2Utb3BhY2l0eT0iMC4wMyIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50"></div>
          <div className="container px-3 sm:px-4 w-full max-w-full relative z-10">
            <div className="bg-gradient-to-br from-red-500 via-red-600 to-orange-600 rounded-2xl sm:rounded-3xl p-6 sm:p-8 mb-6 sm:mb-8 shadow-2xl relative overflow-hidden">
              {/* Animated background */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/10 via-transparent to-white/10 animate-gradient bg-[length:200%_100%]"></div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-400/20 rounded-full blur-3xl"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4 sm:mb-6 flex-wrap gap-3">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="bg-white/20 backdrop-blur-md p-2 sm:p-3 rounded-xl shadow-lg">
                      <Clock className="h-6 w-6 sm:h-8 sm:w-8 text-white animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white drop-shadow-lg">⚡ فروش ویژه لحظه‌ای</h2>
                      <p className="text-xs sm:text-sm text-white/90 mt-1">فقط برای مدت محدود!</p>
                    </div>
                  </div>
                  <div className="glass bg-white/30 backdrop-blur-md px-4 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl flex items-center gap-2 sm:gap-3 text-white font-bold text-lg sm:text-2xl shadow-xl border border-white/20">
                    <span className="text-2xl sm:text-3xl animate-bounce">⏰</span>
                    <span className="font-mono tracking-wider">02:45:30</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 md:gap-5 w-full">
                  {flashSaleProducts.map((product: any, index: number) => (
                    <div key={product._id} className="animate-scale-in" style={{ animationDelay: `${index * 100}ms` }}>
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Products - Ultra Modern */}
      <section className="py-6 sm:py-10 bg-white w-full overflow-x-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="container px-3 sm:px-4 w-full max-w-full relative z-10">
          <div className="flex items-center justify-between mb-6 sm:mb-8 flex-wrap gap-3">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="bg-gradient-to-br from-orange-400 to-orange-600 p-3 sm:p-4 rounded-2xl shadow-lg">
                <Star className="h-6 w-6 sm:h-7 sm:w-7 text-white fill-white" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900">پرفروش‌ترین‌ها</h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">محصولات برتر این هفته</p>
              </div>
            </div>
            <Link href="/products">
              <Button variant="ghost" className="text-primary hover:text-secondary hover:bg-primary/10 font-semibold text-sm sm:text-base px-4 py-2 rounded-xl transition-all duration-300 hover:scale-105">
                مشاهده همه
                <ChevronLeft className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5 w-full">
            {featuredProducts.map((product: any, index: number) => (
              <div key={product._id} className="animate-scale-in" style={{ animationDelay: `${index * 50}ms` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* New Products - Ultra Modern */}
      <section className="py-6 sm:py-10 bg-gradient-to-b from-gray-50 to-white w-full overflow-x-hidden relative">
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/5 rounded-full blur-3xl"></div>
        <div className="container px-3 sm:px-4 w-full max-w-full relative z-10">
          <div className="flex items-center justify-between mb-6 sm:mb-8 flex-wrap gap-3">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="bg-gradient-to-br from-secondary to-primary p-3 sm:p-4 rounded-2xl shadow-lg">
                <Sparkles className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900">جدیدترین محصولات</h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">تازه‌ترین ورودی‌های فروشگاه</p>
              </div>
            </div>
            <Link href="/products?sort=createdAt&order=desc">
              <Button variant="ghost" className="text-secondary hover:text-primary hover:bg-secondary/10 font-semibold text-sm sm:text-base px-4 py-2 rounded-xl transition-all duration-300 hover:scale-105">
                مشاهده همه
                <ChevronLeft className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5 w-full">
            {featuredProducts.slice(0, 12).map((product: any, index: number) => (
              <div key={product._id} className="animate-scale-in" style={{ animationDelay: `${index * 50}ms` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
