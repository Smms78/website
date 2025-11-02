import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice, calculateDiscountPercentage } from '@/lib/utils';
import { Star, Clock } from 'lucide-react';
import AddToCartButton from './AddToCartButton';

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
    stock: number;
  };
}

export default function ProductCardWithCart({ product }: ProductCardProps) {
  const finalPrice = product.discount
    ? product.price - (product.price * product.discount) / 100
    : product.price;

  const discountPercent = product.discount || 0;

  return (
    <Card className="group hover:shadow-lg transition-shadow h-full flex flex-col">
      <Link href={`/product/${encodeURIComponent(product.slug)}`} className="flex-1">
        <div className="relative aspect-square overflow-hidden rounded-t-lg">
          {product.images && product.images[0] ? (
            <Image
              src={product.images[0]}
              alt={product.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-muted flex items-center justify-center">
              <span className="text-muted-foreground">بدون تصویر</span>
            </div>
          )}

          {discountPercent > 0 && (
            <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded-md text-xs font-semibold">
              %{discountPercent} تخفیف
            </div>
          )}

          {product.isFlashSale && (
            <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-md text-xs font-semibold flex items-center gap-1">
              <Clock className="h-3 w-3" />
              فروش ویژه
            </div>
          )}
        </div>

        <CardContent className="p-4 flex-1 flex flex-col">
          <h3 className="font-semibold mb-2 line-clamp-2 h-14">{product.title}</h3>

          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm">{product.rating.toFixed(1)}</span>
            </div>
            <span className="text-xs text-muted-foreground">
              ({product.reviewsCount} نظر)
            </span>
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-baseline gap-1">
              {product.discount ? (
                <>
                  <span className="text-lg font-bold text-primary">
                    {formatPrice(finalPrice)}
                  </span>
                  <span className="text-xs text-gray-500">تومان</span>
                  <span className="text-sm text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-lg font-bold">{formatPrice(product.price)}</span>
                  <span className="text-xs text-gray-500">تومان</span>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Link>
      
      <div className="p-4 pt-0">
        <AddToCartButton
          product={{
            _id: product._id,
            slug: product.slug,
            title: product.title,
            price: finalPrice,
            images: product.images,
            stock: product.stock,
          }}
          className="w-full"
          size="sm"
        />
      </div>
    </Card>
  );
}

