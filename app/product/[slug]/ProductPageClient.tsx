'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Star, Heart, Share2, Check, Truck, Shield, Award, TrendingUp, ThumbsUp } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import AddToCartButton from '@/components/AddToCartButton';
import ProductCard from '@/components/ProductCard';
import CustomProductForm from '@/components/CustomProductForm';
import { useCart } from '@/contexts/CartContext';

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
    hasVariants?: boolean;
    variants?: Array<{
      name: string;
      price: number;
      stock?: number;
      sku?: string;
      isDefault?: boolean;
    }>;
    formConfig?: {
      enabled: boolean;
      title?: string;
      description?: string;
      fields: Array<{
        type: string;
        label: string;
        name: string;
        placeholder?: string;
        required: boolean;
        options?: string[];
      }>;
    } | null;
  };
  reviews: any[];
  similarProducts?: any[];
}

export default function ProductPageClient({ product, reviews, similarProducts = [] }: ProductPageClientProps) {
  const { addToCart } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [customFormData, setCustomFormData] = useState<Record<string, any>>({});
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<number | null>(() => {
    if (product.hasVariants && product.variants && product.variants.length > 0) {
      // Find variant with minimum price
      let minIndex = 0;
      let minPrice = product.variants[0].price;
      product.variants.forEach((v, index) => {
        if (v.price < minPrice) {
          minPrice = v.price;
          minIndex = index;
        }
      });
      return minIndex;
    }
    return null;
  });

  // Calculate price based on selected variant
  const getDisplayPrice = () => {
    if (product.hasVariants && product.variants && Array.isArray(product.variants) && selectedVariant !== null && selectedVariant >= 0 && selectedVariant < product.variants.length) {
      return product.variants[selectedVariant].price;
    }
    return product.price || 0;
  };

  const getDisplayStock = () => {
    if (product.hasVariants && product.variants && Array.isArray(product.variants) && selectedVariant !== null && selectedVariant >= 0 && selectedVariant < product.variants.length) {
      return product.variants[selectedVariant].stock !== undefined 
        ? product.variants[selectedVariant].stock || 0 
        : (product.stock || 0);
    }
    return product.stock || 0;
  };

  const getCurrentVariantInfo = () => {
    if (product.hasVariants && product.variants && Array.isArray(product.variants) && selectedVariant !== null && selectedVariant >= 0 && selectedVariant < product.variants.length) {
      const variant = product.variants[selectedVariant];
      return {
        name: variant.name,
        id: variant.sku || `variant-${selectedVariant}`,
      };
    }
    return null;
  };

  const finalPrice = product.discount
    ? getDisplayPrice() - (getDisplayPrice() * product.discount) / 100
    : getDisplayPrice();

  const discountPercent = product.discount || 0;
  const ratingStars = Math.floor(product.rating);

  return (
    <div className="bg-gradient-to-b from-gray-50 via-white to-gray-50 w-full overflow-x-hidden">
      {/* Breadcrumb */}
      <div className="container px-3 sm:px-4 pt-4 sm:pt-6 pb-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <a href="/" className="hover:text-primary transition-colors">خانه</a>
          <span>/</span>
          <a href="/products" className="hover:text-primary transition-colors">محصولات</a>
          <span>/</span>
          <span className="text-foreground font-medium">{product.title}</span>
        </div>
      </div>

      <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full">
        {/* Main Product Section */}
        <Card className="mb-6 sm:mb-8 shadow-lg border-0 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
            {/* Product Images - Enhanced Gallery */}
            <div className="space-y-4 bg-gradient-to-br from-gray-50 to-white p-4 sm:p-6 rounded-2xl">
              {/* Main Image */}
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-white shadow-xl group">
                {product.images && product.images[selectedImage] ? (
                  <>
                    <Image
                      src={product.images[selectedImage]}
                      alt={product.title}
                      fill
                      className="object-contain p-4 group-hover:scale-110 transition-transform duration-700"
                      priority
                    />
                    {/* Zoom effect overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/0 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                    <span className="text-muted-foreground text-lg">بدون تصویر</span>
                  </div>
                )}
                
                {/* Discount Badge */}
                {discountPercent > 0 && (
                  <div className="absolute top-4 right-4 bg-gradient-to-br from-red-500 via-red-600 to-red-700 text-white px-4 py-2 rounded-2xl text-lg font-extrabold shadow-2xl border-4 border-white/80 animate-pulse-glow z-10">
                    {discountPercent}% تخفیف
                  </div>
                )}

                {/* Stock Badge */}
                <div className={`absolute top-4 left-4 px-4 py-2 rounded-xl text-sm font-bold shadow-lg z-10 ${
                  getDisplayStock() > 0 
                    ? 'bg-green-500 text-white' 
                    : 'bg-red-500 text-white'
                }`}>
                  {getDisplayStock() > 0 ? '✓ موجود' : '✗ ناموجود'}
                </div>
              </div>

              {/* Thumbnail Gallery */}
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 sm:gap-3">
                  {product.images.map((img: string, idx: number) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImage(idx)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-4 transition-all duration-300 ${
                        selectedImage === idx
                          ? 'border-primary shadow-xl scale-105 ring-4 ring-primary/20'
                          : 'border-gray-200 hover:border-primary/50 hover:scale-105'
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${product.title} ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info - Enhanced */}
            <div className="space-y-6 sm:space-y-8 p-4 sm:p-6">
              {/* Title & Brand */}
              <div>
                {product.brand && (
                  <div className="inline-block mb-3 px-4 py-2 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
                    <span className="text-sm font-semibold text-primary">برند: {product.brand}</span>
                  </div>
                )}
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-4 leading-tight bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent">
                  {product.title}
                </h1>
              </div>

              {/* Rating & Reviews */}
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-3 bg-gradient-to-r from-yellow-50 to-orange-50 px-4 py-2 rounded-xl border border-yellow-200">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < ratingStars
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-bold text-lg">{product.rating.toFixed(1)}</span>
                  <span className="text-sm text-gray-600">({product.reviewsCount} نظر)</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-green-600 font-semibold">
                  <ThumbsUp className="h-4 w-4" />
                  <span>{Math.round((product.rating / 5) * 100)}% رضایت</span>
                </div>
              </div>

              {/* Variants Selection */}
              {product.hasVariants && product.variants && product.variants.length > 0 && (
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-gray-700">انتخاب نوع:</label>
                  <div className="flex flex-wrap gap-3">
                    {product.variants.map((variant, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedVariant(index)}
                        className={`px-6 py-3 rounded-xl border-2 font-semibold transition-all duration-300 ${
                          selectedVariant === index
                            ? 'border-primary bg-primary text-white shadow-lg scale-105'
                            : 'border-gray-200 bg-white hover:border-primary/50 hover:bg-primary/5'
                        }`}
                      >
                        <div className="flex flex-col items-center gap-1">
                          <span>{variant.name}</span>
                          {variant.stock !== undefined && variant.stock > 0 && (
                            <span className="text-xs opacity-80">موجود</span>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Section - Enhanced */}
              <div className="bg-gradient-to-br from-primary/5 via-secondary/5 to-primary/5 rounded-2xl p-6 border-2 border-primary/10 space-y-4">
                <div className="flex items-center gap-4 flex-wrap">
                  {product.discount ? (
                    <>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl sm:text-4xl font-extrabold text-primary">
                          {formatPrice(finalPrice)}
                        </span>
                        <span className="text-lg sm:text-xl text-muted-foreground">تومان</span>
                        <span className="text-lg sm:text-xl text-muted-foreground line-through mr-3">
                          {formatPrice(getDisplayPrice())}
                        </span>
                        <span className="text-lg sm:text-xl text-muted-foreground line-through">تومان</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl sm:text-4xl font-extrabold text-primary">
                        {formatPrice(getDisplayPrice())}
                      </span>
                      <span className="text-lg sm:text-xl text-muted-foreground">تومان</span>
                    </div>
                  )}
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-primary/20">
                  <div className="flex items-center gap-2 text-sm">
                    <Truck className="h-5 w-5 text-primary" />
                    <span className="text-gray-700">ارسال رایگان</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Shield className="h-5 w-5 text-secondary" />
                    <span className="text-gray-700">گارانتی اصالت</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Award className="h-5 w-5 text-yellow-500" />
                    <span className="text-gray-700">ضمانت کیفیت</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons - Enhanced */}
              <div className="space-y-3">
                {product.formConfig && product.formConfig.enabled ? (
                  <Button
                    onClick={() => setShowFormDialog(true)}
                    disabled={getDisplayStock() === 0}
                    className="w-full h-14 sm:h-16 text-lg font-bold rounded-2xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
                    size="lg"
                  >
                    <span className="ml-2">افزودن به سبد خرید</span>
                  </Button>
                ) : (
                  <AddToCartButton
                    product={{
                      _id: product._id,
                      slug: product.slug,
                      title: product.title,
                      price: finalPrice,
                      images: product.images,
                      stock: getDisplayStock(),
                      variantName: getCurrentVariantInfo()?.name,
                      variantId: getCurrentVariantInfo()?.id,
                      formData: Object.keys(customFormData).length > 0 ? customFormData : undefined,
                    }}
                    className="w-full h-14 sm:h-16 text-lg font-bold rounded-2xl bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
                  />
                )}
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="lg"
                    className="flex-1 h-14 rounded-2xl border-2 hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-all duration-300"
                    onClick={() => setIsWishlisted(!isWishlisted)}
                  >
                    <Heart className={`h-5 w-5 mr-2 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                    {isWishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="flex-1 h-14 rounded-2xl border-2 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-all duration-300"
                  >
                    <Share2 className="h-5 w-5 mr-2" />
                    اشتراک‌گذاری
                  </Button>
                </div>
              </div>

              {/* Quick Info Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 text-center">
                  <Check className="h-6 w-6 text-green-600 mx-auto mb-2" />
                  <p className="text-xs sm:text-sm font-semibold text-green-700">موجود در انبار</p>
                </div>
                <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 text-center">
                  <TrendingUp className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-xs sm:text-sm font-semibold text-blue-700">پرفروش</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Product Details with Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-8">
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0">
              <Tabs defaultValue="description" className="w-full">
                <TabsList className="w-full justify-start rounded-t-xl rounded-b-none bg-gray-100 p-1 h-auto">
                  <TabsTrigger value="description" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md px-6 py-3">
                    توضیحات
                  </TabsTrigger>
                  <TabsTrigger value="specifications" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md px-6 py-3">
                    مشخصات فنی
                  </TabsTrigger>
                  <TabsTrigger value="reviews" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md px-6 py-3">
                    نظرات ({reviews.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="description" className="p-6 sm:p-8 mt-0">
                  <div 
                    className="prose prose-lg max-w-none text-gray-700 leading-relaxed text-base sm:text-lg"
                    style={{ direction: 'rtl', textAlign: 'right' }}
                    dangerouslySetInnerHTML={{ __html: product.description }}
                  />
                </TabsContent>

                <TabsContent value="specifications" className="p-6 sm:p-8 mt-0">
                  {product.specifications && Object.keys(product.specifications).length > 0 ? (
                    <div className="space-y-4">
                      {Object.entries(product.specifications).map(([key, value], index) => (
                        <div
                          key={key}
                          className={`flex flex-col sm:flex-row gap-3 p-4 rounded-xl transition-all duration-200 ${
                            index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                          } hover:bg-primary/5 border border-gray-100`}
                        >
                          <dt className="font-bold text-gray-900 sm:w-1/3 text-sm sm:text-base">{key}</dt>
                          <dd className="text-gray-700 sm:flex-1 text-sm sm:text-base">{value as string}</dd>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">مشخصات فنی ثبت نشده است</p>
                  )}
                </TabsContent>

                <TabsContent value="reviews" className="p-6 sm:p-8 mt-0">
                  <div className="space-y-6">
                    {reviews.length > 0 ? (
                      reviews.map((review: any) => (
                        <div key={review._id} className="border-b pb-6 last:border-0 last:pb-0">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                              {(review.userId?.name || 'ک')[0]}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2 flex-wrap">
                                <span className="font-bold text-gray-900">{review.userId?.name || 'کاربر'}</span>
                                <div className="flex items-center gap-1">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${
                                        i < review.rating
                                          ? 'fill-yellow-400 text-yellow-400'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-xs sm:text-sm text-muted-foreground">
                                  {new Date(review.createdAt).toLocaleDateString('fa-IR', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                              {review.title && (
                                <h4 className="font-semibold mb-2 text-gray-900">{review.title}</h4>
                              )}
                              <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground text-lg mb-4">هنوز نظری ثبت نشده است</p>
                        <Button variant="outline">اولین نظر را بدهید</Button>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>

          {/* Sidebar - Similar Products */}
          {similarProducts && similarProducts.length > 0 && (
            <div>
              <Card className="shadow-lg border-0 sticky top-24">
                <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10">
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    محصولات مشابه
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                  {similarProducts.slice(0, 6).map((similar: any) => (
                    <Link
                      key={similar._id}
                      href={`/product/${encodeURIComponent(similar.slug)}`}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-all duration-300 group border border-gray-100 hover:border-primary/30"
                    >
                      <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                        {similar.images && similar.images[0] ? (
                          <Image
                            src={similar.images[0]}
                            alt={similar.title}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                            بدون تصویر
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm text-gray-900 group-hover:text-primary transition-colors line-clamp-2 mb-1">
                          {similar.title}
                        </h4>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-primary">
                            {formatPrice(similar.discount ? similar.price - (similar.price * similar.discount) / 100 : similar.price)}
                          </span>
                          {similar.discount && (
                            <span className="text-xs text-gray-400 line-through">
                              {formatPrice(similar.price)}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Custom Form Dialog */}
      {product.formConfig && product.formConfig.enabled && (
        <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {product.formConfig.title || 'لطفا اطلاعات مورد نیاز را وارد کنید'}
              </DialogTitle>
              {product.formConfig.description && (
                <DialogDescription>
                  {product.formConfig.description}
                </DialogDescription>
              )}
            </DialogHeader>
            <div className="mt-4">
              <CustomProductForm 
                formConfig={product.formConfig} 
                onFormDataChange={setCustomFormData}
                onValidationChange={setIsFormValid}
              />
            </div>
            <DialogFooter className="mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setShowFormDialog(false);
                  setCustomFormData({});
                  setIsFormValid(false);
                }}
              >
                انصراف
              </Button>
              <Button
                onClick={() => {
                  setShowFormDialog(false);
                  addToCart({
                    productId: product._id,
                    title: product.title,
                    price: finalPrice,
                    image: product.images?.[0],
                    slug: product.slug,
                    quantity: 1,
                    variantName: getCurrentVariantInfo()?.name,
                    variantId: getCurrentVariantInfo()?.id,
                    formData: customFormData,
                  });
                  setCustomFormData({});
                  setIsFormValid(false);
                }}
                disabled={getDisplayStock() === 0 || !isFormValid}
              >
                افزودن به سبد خرید
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
