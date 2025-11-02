'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useCart } from '@/contexts/CartContext';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart } = useCart();
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; amount: number } | null>(null);
  const [validatingDiscount, setValidatingDiscount] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpdateQuantity = (productId: string, delta: number) => {
    const item = cart.find((i) => i.productId === productId);
    if (item) {
      updateQuantity(productId, Math.max(1, item.quantity + delta));
    }
  };

  const handleRemoveItem = (productId: string) => {
    removeFromCart(productId);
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
      // Validate cart before sending
      if (cart.length === 0) {
        toast.error('سبد خرید خالی است');
        return;
      }

      // Validate cart items
      const invalidItems = cart.filter(item => !item.productId || !item.title || !item.price || !item.quantity);
      if (invalidItems.length > 0) {
        toast.error('بعضی از محصولات در سبد خرید نامعتبر هستند');
        console.error('Invalid items:', invalidItems);
        return;
      }

      // Create order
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

      // Check response status
      if (!res.ok) {
        const errorData = await res.json();
        const errorMessage = errorData.error || errorData.details || `خطا با کد ${res.status}`;
        toast.error(errorMessage);
        console.error('Order creation failed:', errorData);
        return;
      }

      const data = await res.json();

      if (data.success) {
        // Ensure orderId is a string
        const orderId = data.order._id || data.order.id;
        if (!orderId) {
          throw new Error('شناسه سفارش دریافت نشد');
        }
        
        // Redirect to payment
        const paymentRes = await fetch('/api/payment/create', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId: String(orderId) }),
        });

        // Check payment response status
        if (!paymentRes.ok) {
          const errorData = await paymentRes.json();
          throw new Error(errorData.error || errorData.details || `خطا در پرداخت با کد ${paymentRes.status}`);
        }

        const paymentData = await paymentRes.json();
        if (paymentData.success && paymentData.paymentUrl) {
          window.location.href = paymentData.paymentUrl;
        } else {
          toast.error(paymentData.error || 'خطا در ایجاد درخواست پرداخت');
          console.error('Payment creation failed:', paymentData);
        }
      } else {
        toast.error(data.error || 'خطا در ایجاد سفارش');
        console.error('Order creation failed:', data);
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
      <div className="container px-4 py-16">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">سبد خرید شما خالی است</h2>
            <p className="text-muted-foreground mb-6">
              برای مشاهده محصولات، به صفحه اصلی بروید
            </p>
            <Link href="/">
              <Button>مشاهده محصولات</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 bg-gray-50 min-h-screen w-full max-w-full overflow-x-hidden">
      <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm p-4 sm:p-6 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">سبد خرید</h1>
        <p className="text-xs sm:text-sm text-gray-500">{cart.length} کالا در سبد خرید شما</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4">
          {cart.map((item) => (
            <Card key={item.productId} className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-3 sm:p-4 md:p-6">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <div className="w-full sm:w-24 md:w-28 h-48 sm:h-24 md:h-28 bg-gray-100 rounded-xl flex-shrink-0 overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">
                        بدون تصویر
                      </div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="mb-3 sm:mb-0">
                      <h3 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base line-clamp-2">{item.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">{formatPrice(item.price)} تومان</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                      <div className="flex items-center gap-2 sm:gap-3 bg-gray-100 rounded-lg px-2 py-1 w-full sm:w-auto justify-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 sm:h-8 sm:w-8"
                          onClick={() => handleUpdateQuantity(item.productId, -1)}
                        >
                          <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <span className="w-8 text-center font-semibold text-gray-900 text-sm sm:text-base">{item.quantity}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 sm:h-8 sm:w-8"
                          onClick={() => handleUpdateQuantity(item.productId, 1)}
                        >
                          <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="flex items-center gap-1 sm:gap-2">
                          <span className="font-bold text-base sm:text-lg text-gray-900">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                          <span className="text-xs text-gray-500 hidden sm:inline">تومان</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 sm:h-9 sm:w-9 text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleRemoveItem(item.productId)}
                        >
                          <Trash2 className="h-4 w-4 sm:h-5 sm:w-5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-20 sm:top-24 border-0 shadow-lg rounded-xl sm:rounded-2xl">
            <CardHeader className="bg-gradient-to-r from-primary to-primary/90 text-white rounded-t-xl sm:rounded-t-2xl p-4 sm:p-6">
              <CardTitle className="text-white font-bold text-base sm:text-lg">خلاصه سفارش</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span>جمع محصولات:</span>
                  <span className="font-semibold">{formatPrice(subtotal)}</span>
                </div>
                {appliedDiscount && (
                  <div className="flex justify-between text-xs sm:text-sm text-green-600">
                    <span>تخفیف ({appliedDiscount.code}):</span>
                    <span className="font-semibold">-{formatPrice(appliedDiscount.amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs sm:text-sm">
                  <span>هزینه ارسال:</span>
                  <span className="font-semibold">{formatPrice(shippingCost)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-base sm:text-lg text-primary">
                  <span>مبلغ قابل پرداخت:</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="space-y-2 border-t pt-3 sm:pt-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="کد تخفیف"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        handleApplyDiscount();
                      }
                    }}
                    disabled={!!appliedDiscount || validatingDiscount}
                    className="flex-1 text-sm sm:text-base h-10 sm:h-11"
                  />
                  <Button 
                    variant="outline" 
                    onClick={handleApplyDiscount}
                    disabled={validatingDiscount || !!appliedDiscount}
                    className="h-10 sm:h-11 px-3 sm:px-4"
                  >
                    {validatingDiscount ? '...' : appliedDiscount ? '✓' : 'اعمال'}
                  </Button>
                </div>
                {appliedDiscount && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-xs"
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

              <Button
                className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary h-12 sm:h-14 text-sm sm:text-lg font-bold rounded-xl shadow-lg"
                size="lg"
                onClick={handleCheckout}
                disabled={loading || cart.length === 0}
              >
                {loading ? 'در حال پردازش...' : 'ادامه خرید و تسویه حساب'}
              </Button>
              {cart.length === 0 && (
                <p className="text-xs text-center text-gray-500 mt-2">
                  سبد خرید خالی است
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

