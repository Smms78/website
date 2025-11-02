import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils';
import { Star, Clock, ShoppingCart, Sparkles } from 'lucide-react';

interface ProductCardProps {
  product: {
    _id: string;
    slug: string;
    title: string;
    price?: number;
    discount?: number;
    images: string[];
    rating: number;
    reviewsCount: number;
    isFlashSale?: boolean;
    flashSaleExpiry?: Date;
    stock?: number;
    hasVariants?: boolean;
    variants?: Array<{
      price: number;
      stock?: number;
    }>;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  // Calculate display price based on variants or base price
  let finalPrice: number = product.price || 0;
  let hasPriceRange = false;
  let minPrice: number = 0;
  let maxPrice: number = 0;

  if (product.hasVariants && product.variants && product.variants.length > 0) {
    const variantPrices = product.variants.map(v => v.price);
    minPrice = Math.min(...variantPrices);
    maxPrice = Math.max(...variantPrices);
    hasPriceRange = minPrice !== maxPrice;
    finalPrice = minPrice; // Use min price for final price calculation
  }

  const finalDisplayPrice = product.discount
    ? finalPrice - (finalPrice * product.discount) / 100
    : finalPrice;

  const discountPercent = product.discount || 0;
  const ratingStars = Math.floor(product.rating);

  return (
    <Link href={`/product/${encodeURIComponent(product.slug)}`} className="w-full block group">
      <Card className="group/card hover:shadow-2xl transition-all duration-500 cursor-pointer h-full border-2 border-gray-200 bg-white rounded-3xl overflow-hidden hover:-translate-y-3 hover:border-primary/30 w-full relative">
        {/* Shine effect on hover */}
        <div className="absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-700 z-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover/card:translate-x-full transition-transform duration-1000"></div>
        </div>

        {/* Image Section */}
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50 rounded-t-3xl">
          {product.images && product.images[0] ? (
            <>
              <Image
                src={product.images[0]}
                alt={product.title}
                fill
                className="object-cover group-hover/card:scale-125 transition-transform duration-1000"
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              />
              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500"></div>
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-100 via-gray-200 to-gray-100 flex items-center justify-center">
              <ShoppingCart className="h-16 w-16 text-gray-300" />
            </div>
          )}

          {/* Discount Badge */}
          {discountPercent > 0 && (
            <div className="absolute top-4 right-4 bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white px-3 py-2 rounded-2xl text-xs font-extrabold shadow-2xl border-4 border-white/80 group-hover/card:scale-110 group-hover/card:rotate-3 transition-all duration-300 z-10 animate-pulse-glow">
              <span className="drop-shadow-lg">{discountPercent}%</span>
            </div>
          )}

          {/* Flash Sale Badge */}
          {product.isFlashSale && (
            <div className="absolute top-4 left-4 bg-gradient-to-r from-orange-500 via-red-500 to-red-600 text-white px-3 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 shadow-2xl border-4 border-white/80 z-10 animate-pulse-glow">
              <Clock className="h-4 w-4" />
              <span className="drop-shadow-lg">⚡ فلش</span>
            </div>
          )}

          {/* Stock Badge */}
          {product.stock !== undefined && product.stock > 0 && (
            <div className="absolute bottom-4 left-4 bg-green-500 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-lg border-2 border-white/80 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-10">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                موجود
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <CardContent className="p-4 sm:p-5 bg-white relative z-10">
          {/* Title */}
          <h3 className="font-bold mb-3 line-clamp-2 min-h-[3.5rem] text-sm sm:text-base text-gray-900 leading-relaxed group-hover/card:text-primary transition-colors duration-300">
            {product.title}
          </h3>

          {/* Rating & Reviews */}
          <div className="flex items-center gap-2 sm:gap-3 mb-4 flex-wrap">
            <div className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-50 to-orange-50 px-3 py-1.5 rounded-xl border border-yellow-200">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < ratingStars
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-gray-900">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-xs text-gray-500 font-medium">
              ({product.reviewsCount} نظر)
            </span>
          </div>

          {/* Price Section */}
          <div className="flex items-center justify-between pt-3 border-t-2 border-gray-100 gap-2">
            <div className="flex items-baseline gap-1 flex-wrap">
              {product.discount ? (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg sm:text-xl font-extrabold text-primary">
                      {formatPrice(finalDisplayPrice)}
                    </span>
                    <span className="text-xs text-gray-500">تومان</span>
                  </div>
                  <span className="text-xs text-gray-400 line-through font-medium mr-2">
                    {formatPrice(finalPrice)}
                  </span>
                </>
              ) : (
                <div className="flex items-baseline gap-1">
                  <span className="text-lg sm:text-xl font-extrabold text-gray-900">{formatPrice(finalPrice)}</span>
                  <span className="text-xs text-gray-500">تومان</span>
                </div>
              )}
            </div>
            
            {/* Quick Add Button (appears on hover) */}
            <div className="opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex-shrink-0">
              <div className="bg-gradient-to-r from-primary to-secondary text-white p-2.5 rounded-xl shadow-lg">
                <ShoppingCart className="h-5 w-5" />
              </div>
            </div>
          </div>
        </CardContent>

        {/* Sparkle effect */}
        <div className="absolute top-2 left-2 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 pointer-events-none">
          <Sparkles className="h-6 w-6 text-yellow-400 animate-pulse" />
        </div>
      </Card>
    </Link>
  );
}
