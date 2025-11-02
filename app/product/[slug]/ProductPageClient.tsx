'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Star, Heart, Share2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import AddToCartButton from '@/components/AddToCartButton';

interface ProductPageClientProps {
  product: {
    _id: string;
    slug: string;
    title: string;
    price: number;
    discount?: number;
    images: string[];
    rating: number;
    reviewsCount: number;
    brand?: string;
    stock: number;
    description: string;
    specifications?: Record<string, string>;
  };
  reviews: any[];
}

export default function ProductPageClient({ product, reviews }: ProductPageClientProps) {
  const finalPrice = product.discount
    ? product.price - (product.price * product.discount) / 100
    : product.price;

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-12">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
            {product.images && product.images[0] ? (
              <Image
                src={product.images[0]}
                alt={product.title}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-muted-foreground">بدون تصویر</span>
              </div>
            )}
          </div>
          {product.images && product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1, 5).map((img: string, idx: number) => (
                <div key={idx} className="relative aspect-square rounded overflow-hidden bg-muted">
                  <Image src={img} alt={`${product.title} ${idx + 2}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-4 sm:space-y-6">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2">{product.title}</h1>
            {product.brand && (
              <p className="text-sm sm:text-base text-muted-foreground">برند: {product.brand}</p>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 sm:h-5 sm:w-5 ${
                      i < Math.floor(product.rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-muted-foreground'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold text-sm sm:text-base">{product.rating.toFixed(1)}</span>
              <span className="text-xs sm:text-sm text-muted-foreground">({product.reviewsCount} نظر)</span>
            </div>
          </div>

          <div className="border-t border-b py-4 sm:py-6 space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
              {product.discount ? (
                <>
                  <span className="text-2xl sm:text-3xl font-bold text-primary">
                    {formatPrice(finalPrice)}
                  </span>
                  <span className="text-lg sm:text-xl text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="bg-primary text-primary-foreground px-2 sm:px-3 py-1 rounded-md font-semibold text-sm sm:text-base">
                    {product.discount}% تخفیف
                  </span>
                </>
              ) : (
                <span className="text-2xl sm:text-3xl font-bold">{formatPrice(product.price)}</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-sm sm:text-base ${product.stock > 0 ? 'text-green-500' : 'text-red-500'}`}>
                {product.stock > 0 ? '✓ موجود در انبار' : '✗ ناموجود'}
              </span>
            </div>
          </div>

          <div className="flex gap-2 sm:gap-4 flex-col sm:flex-row">
            <AddToCartButton
              product={{
                _id: product._id,
                slug: product.slug,
                title: product.title,
                price: finalPrice,
                images: product.images,
                stock: product.stock,
              }}
              className="flex-1 w-full sm:w-auto"
            />
            <div className="flex gap-2 sm:gap-4">
              <Button variant="outline" size="lg" className="flex-1 sm:flex-none">
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="outline" size="lg" className="flex-1 sm:flex-none">
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-4 sm:space-y-6 lg:space-y-8">
          {/* Description */}
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4">توضیحات محصول</h2>
              <p className="text-muted-foreground whitespace-pre-line">
                {product.description}
              </p>
            </CardContent>
          </Card>

          {/* Specifications */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <Card>
              <CardContent className="p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">مشخصات فنی</h2>
                <dl className="space-y-2 sm:space-y-3">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex flex-col sm:flex-row border-b pb-2 gap-1 sm:gap-0">
                      <dt className="font-semibold text-sm sm:text-base sm:w-1/3">{key}</dt>
                      <dd className="text-xs sm:text-sm sm:text-base text-muted-foreground sm:flex-1">{value as string}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          )}

          {/* Reviews */}
          <Card>
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">نظرات کاربران</h2>
              <div className="space-y-3 sm:space-y-4">
                {reviews.length > 0 ? (
                  reviews.map((review: any) => (
                    <div key={review._id} className="border-b pb-4 last:border-0">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-muted-foreground'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-semibold">{review.userId?.name || 'کاربر'}</span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString('fa-IR')}
                        </span>
                      </div>
                      {review.title && (
                        <h4 className="font-semibold mb-1">{review.title}</h4>
                      )}
                      <p className="text-muted-foreground">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    هنوز نظری ثبت نشده است
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar - Similar Products */}
        <div>
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4">محصولات مشابه</h2>
              <p className="text-muted-foreground">به زودی...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

