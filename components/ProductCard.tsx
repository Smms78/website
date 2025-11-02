import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice, calculateDiscountPercentage } from '@/lib/utils';
import { Star, Clock } from 'lucide-react';

interface ProductCardProps {
  product: {
    _id: string;
    slug: string;
    title: string;
    price: number;
    discount?: number;
    images: string[];
    rating: number;
    reviewsCount: number;
    isFlashSale?: boolean;
    flashSaleExpiry?: Date;
    stock?: number;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const finalPrice = product.discount
    ? product.price - (product.price * product.discount) / 100
    : product.price;

  const discountPercent = product.discount || 0;

  return (
    <Link href={`/product/${encodeURIComponent(product.slug)}`} className="w-full block group">
      <Card className="group/card hover:shadow-2xl transition-all duration-300 cursor-pointer h-full border border-gray-200 bg-white rounded-2xl overflow-hidden hover:-translate-y-2 w-full relative">
        {/* Shine effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/card:translate-x-full transition-transform duration-1000"></div>
        </div>

        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-2xl">
          {product.images && product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.title}
              fill
              className="object-cover group-hover/card:scale-110 transition-transform duration-700"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 flex items-center justify-center">
              <span className="text-gray-400 text-sm">بدون تصویر</span>
            </div>
          )}

          {/* Gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300"></div>

          {discountPercent > 0 && (
            <div className="absolute top-3 right-3 bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold shadow-xl border-2 border-white/50 group-hover/card:scale-110 transition-transform duration-300 z-10">
              <span className="drop-shadow-lg">{discountPercent}%</span>
            </div>
          )}

          {product.isFlashSale && (
            <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 via-red-500 to-red-600 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-xl border-2 border-white/50 animate-pulse-glow z-10">
              <Clock className="h-3.5 w-3.5" />
              <span className="drop-shadow-lg">⚡ فلش</span>
            </div>
          )}
        </div>

        <CardContent className="p-3 sm:p-4 md:p-5 bg-white relative z-10">
          <h3 className="font-semibold mb-3 sm:mb-4 line-clamp-2 min-h-[3rem] text-sm sm:text-base text-gray-800 leading-relaxed group-hover/card:text-primary transition-colors duration-300">
            {product.title}
          </h3>

          <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4 flex-wrap">
            <div className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-50 to-orange-50 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border border-yellow-200">
              <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-yellow-400 text-yellow-400" />
              <span className="text-xs sm:text-sm font-bold text-gray-800">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-[10px] sm:text-xs text-gray-500 font-medium">
              ({product.reviewsCount} نظر)
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div className="flex flex-col gap-1">
              {product.discount ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-base sm:text-lg font-extrabold text-gray-900">
                      {formatPrice(finalPrice)}
                    </span>
                    <span className="text-[10px] sm:text-xs text-gray-400 line-through font-medium">
                      {formatPrice(product.price)}
                    </span>
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-500 font-medium">تومان</span>
                </>
              ) : (
                <>
                  <span className="text-base sm:text-lg font-extrabold text-gray-900">{formatPrice(product.price)}</span>
                  <span className="text-[10px] sm:text-xs text-gray-500 font-medium">تومان</span>
                </>
              )}
            </div>
            {product.stock !== undefined && product.stock > 0 && (
              <div className="flex items-center gap-1 text-[10px] sm:text-xs text-green-600 font-semibold">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                موجود
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

