'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ShoppingCart, Trash2, Plus, Minus, Tag, ArrowLeft, Loader2, CheckCircle2, Truck, Shield } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useCart } from '@/contexts/CartContext';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useCart();
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; amount: number } | null>(null);
  const [validatingDiscount, setValidatingDiscount] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpdateQuantity = (cartItemId: string, delta: number) => {
    const item = cart.find((i) => i.cartItemId === cartItemId);
    if (item) {
      updateQuantity(cartItemId, Math.max(1, item.quantity + delta));
    }
  };

  const handleRemoveItem = (cartItemId: string) => {
    if (confirm('آیا مطمئن هستید که می‌خواهید این محصول را از سبد خرید حذف کنید؟')) {
      removeFromCart(cartItemId);
      toast.success('محصول از سبد خرید حذف شد');
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingCost = 50000;
  const discountAmount = appliedDiscount?.amount || 0;
  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) {
      toast.error('لطفا کد تخفیف را وارد کنید');
      return;
    }

    setValidatingDiscount(true);
    try {
      const res = await fetch('/api/discount/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: discountCode,
          totalAmount: subtotal,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setAppliedDiscount({
          code: data.discount.code,
          amount: data.discount.amount,
        });
        toast.success(`کد تخفیف با موفقیت اعمال شد! ${data.discount.amount.toLocaleString()} تومان تخفیف`);
      } else {
        toast.error(data.error || 'کد تخفیف معتبر نیست');
        setAppliedDiscount(null);
      }
    } catch (error) {
      toast.error('خطای اتصال به سرور');
    } finally {
      setValidatingDiscount(false);
    }
  };

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('لطفا ابتدا وارد شوید');
      return;
    }

    setLoading(true);
    try {
      if (cart.length === 0) {
        toast.error('سبد خرید خالی است');
        return;
      }

      const invalidItems = cart.filter(item => !item.productId || !item.title || !item.price || !item.quantity);
      if (invalidItems.length > 0) {
        toast.error('بعضی از محصولات در سبد خرید نامعتبر هستند');
        return;
      }

      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cart,
          discountCode: appliedDiscount?.code || discountCode || undefined,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        toast.error(errorData.error || errorData.details || `خطا با کد ${res.status}`);
        return;
      }

      const data = await res.json();

      if (data.success) {
        const orderId = data.order._id || data.order.id;
        if (!orderId) {
          throw new Error('شناسه سفارش دریافت نشد');
        }
        
        const paymentRes = await fetch('/api/payment/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId: String(orderId) }),
        });

        if (!paymentRes.ok) {
          const errorData = await paymentRes.json();
          throw new Error(errorData.error || errorData.details || `خطا در پرداخت`);
        }

        const paymentData = await paymentRes.json();
        if (paymentData.success && paymentData.paymentUrl) {
          window.location.href = paymentData.paymentUrl;
        } else {
          toast.error(paymentData.error || 'خطا در ایجاد درخواست پرداخت');
        }
      } else {
        toast.error(data.error || 'خطا در ایجاد سفارش');
      }
    } catch (error: any) {
      console.error('Checkout error:', error);
      toast.error('خطای اتصال به سرور: ' + (error.message || 'خطای ناشناخته'));
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center w-full overflow-x-hidden">
        <Card className="max-w-md w-full mx-4 shadow-xl border-0">
          <CardContent className="flex flex-col items-center justify-center py-16 px-8">
            <div className="relative mb-6">
              <ShoppingCart className="h-20 w-20 text-gray-300 mx-auto" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-full blur-2xl"></div>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-3 text-gray-900">سبد خرید شما خالی است</h2>
            <p className="text-muted-foreground mb-8 text-center">
              برای مشاهده محصولات و افزودن به سبد خرید، به صفحه محصولات بروید
            </p>
            <Link href="/products">
              <Button size="lg" className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 h-12 px-8 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                <ShoppingCart className="h-5 w-5 ml-2" />
                مشاهده محصولات
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 via-white to-gray-50 w-full overflow-x-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary via-primary/95 to-secondary py-6 sm:py-8 shadow-lg">
        <div className="container px-3 sm:px-4 w-full max-w-full">
          <Link href="/products">
            <Button variant="ghost" className="text-white hover:bg-white/10 mb-4">
              <ArrowLeft className="h-4 w-4 ml-2" />
              بازگشت به محصولات
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2">سبد خرید</h1>
          <p className="text-white/90 text-sm sm:text-base">{cart.length} کالا در سبد خرید شما</p>
        </div>
      </div>

      <div className="container px-3 sm:px-4 py-6 sm:py-8 w-full max-w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Cart Items - Enhanced */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <Card key={item.cartItemId} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                    {/* Product Image */}
                    <Link href={`/product/${encodeURIComponent(item.slug || '')}`} className="flex-shrink-0">
                      <div className="relative w-full sm:w-32 md:w-40 h-48 sm:h-32 md:h-40 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl overflow-hidden group-hover:scale-105 transition-transform duration-300">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <ShoppingCart className="h-12 w-12" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      </div>
                    </Link>

                      {/* Product Info */}
                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div className="mb-4">
                          <Link href={`/product/${encodeURIComponent(item.slug || '')}`}>
                            <h3 className="font-bold text-lg sm:text-xl mb-2 text-gray-900 group-hover:text-primary transition-colors line-clamp-2">
                              {item.title}
                              {item.variantName && (
                                <span className="text-sm font-normal text-gray-600 mr-2">({item.variantName})</span>
                              )}
                            </h3>
                          </Link>
                          {item.formData && Object.keys(item.formData).length > 0 && (
                            <div className="mb-2 space-y-1">
                              {Object.entries(item.formData).map(([key, value]) => (
                                <p key={key} className="text-xs text-gray-600">
                                  <span className="font-semibold">{key}:</span> {String(value)}
                                </p>
                              ))}
                            </div>
                          )}
                          <div className="flex items-center gap-3 mb-3">
                            <span className="text-xl font-extrabold text-primary">
                              {formatPrice(item.price)}
                            </span>
                            <span className="text-sm text-gray-500">تومان</span>
                          </div>
                        </div>

                      {/* Controls */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-2 border-2 border-gray-200">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg hover:bg-primary/10 hover:text-primary"
                            onClick={() => handleUpdateQuantity(item.cartItemId, -1)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-12 text-center font-bold text-lg text-gray-900">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg hover:bg-primary/10 hover:text-primary"
                            onClick={() => handleUpdateQuantity(item.cartItemId, 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Total & Delete */}
                        <div className="flex items-center gap-4">
                          <div className="text-left">
                            <p className="text-xs text-gray-500 mb-1">جمع:</p>
                            <p className="text-xl font-extrabold text-gray-900">
                              {formatPrice(item.price * item.quantity)} تومان
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-10 w-10 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl"
                            onClick={() => handleRemoveItem(item.cartItemId)}
                          >
                            <Trash2 className="h-5 w-5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary - Enhanced */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 border-0 shadow-2xl bg-white">
              <CardHeader className="bg-gradient-to-br from-primary via-primary/95 to-secondary text-white rounded-t-2xl p-6">
                <CardTitle className="text-white font-bold text-xl flex items-center gap-2">
                  <ShoppingCart className="h-6 w-6" />
                  خلاصه سفارش
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Price Breakdown */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-gray-200">
                    <span className="text-gray-600">جمع محصولات:</span>
                    <span className="font-bold text-gray-900">{formatPrice(subtotal)} تومان</span>
                  </div>
                  {appliedDiscount && (
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-green-600 flex items-center gap-1">
                        <Tag className="h-4 w-4" />
                        تخفیف ({appliedDiscount.code}):
                      </span>
                      <span className="font-bold text-green-600">-{formatPrice(appliedDiscount.amount)} تومان</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center py-2 border-b border-gray-200">
                    <span className="text-gray-600">هزینه ارسال:</span>
                    <span className="font-bold text-gray-900">{formatPrice(shippingCost)} تومان</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t-2 border-gray-300">
                    <span className="text-lg font-bold text-gray-900">مبلغ قابل پرداخت:</span>
                    <span className="text-2xl font-extrabold text-primary">{formatPrice(total)} تومان</span>
                  </div>
                </div>

                {/* Discount Code */}
                <div className="space-y-3 pt-4 border-t border-gray-200">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    کد تخفیف
                  </label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="کد تخفیف را وارد کنید"
                      value={discountCode}
                      onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleApplyDiscount();
                        }
                      }}
                      disabled={!!appliedDiscount || validatingDiscount}
                      className="flex-1 h-11 rounded-xl border-2 focus:border-primary"
                    />
                    <Button 
                      variant="outline" 
                      onClick={handleApplyDiscount}
                      disabled={validatingDiscount || !!appliedDiscount}
                      className="h-11 px-4 rounded-xl"
                    >
                      {validatingDiscount ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : appliedDiscount ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        'اعمال'
                      )}
                    </Button>
                  </div>
                  {appliedDiscount && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => {
                        setAppliedDiscount(null);
                        setDiscountCode('');
                        toast.success('کد تخفیف حذف شد');
                      }}
                    >
                      حذف کد تخفیف
                    </Button>
                  )}
                </div>

                {/* Features */}
                <div className="space-y-2 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Truck className="h-5 w-5 text-primary" />
                    <span>ارسال سریع و رایگان</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Shield className="h-5 w-5 text-secondary" />
                    <span>ضمانت اصالت کالا</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <Button
                  className="w-full h-14 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-lg font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.02]"
                  size="lg"
                  onClick={handleCheckout}
                  disabled={loading || cart.length === 0}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 ml-2 animate-spin" />
                      در حال پردازش...
                    </>
                  ) : (
                    <>
                      ادامه خرید و تسویه حساب
                      <ArrowLeft className="h-5 w-5 mr-2" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
