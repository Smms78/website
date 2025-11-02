'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, Clock, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import { formatPrice, formatNumber } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    fetch('/api/orders', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setOrders(data.orders || []);
        } else {
          toast.error(data.error || 'خطا در دریافت سفارش‌ها');
        }
      })
      .catch((error) => {
        console.error('Error fetching orders:', error);
        toast.error('خطای اتصال به سرور');
      })
      .finally(() => setLoading(false));
  }, [router]);

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { icon: any; color: string; label: string }> = {
      completed: {
        icon: CheckCircle,
        color: 'bg-green-100 text-green-800',
        label: 'پرداخت شده',
      },
      cancelled: {
        icon: XCircle,
        color: 'bg-red-100 text-red-800',
        label: 'لغو شده',
      },
    };

    const config = statusConfig[status] || statusConfig.completed;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${config.color}`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
            <p className="text-muted-foreground">در حال بارگذاری...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">سفارش‌های من</h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            مشاهده و پیگیری تمام سفارش‌های شما
          </p>
        </div>
        <Link href="/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 ml-2" />
            بازگشت
          </Button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="p-8 sm:p-12 text-center">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">سفارشی یافت نشد</h3>
            <p className="text-muted-foreground mb-6">
              هنوز سفارشی ثبت نکرده‌اید. می‌توانید از فروشگاه ما خرید کنید.
            </p>
            <Link href="/products">
              <Button>مشاهده محصولات</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <Card key={order._id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <CardTitle className="text-base sm:text-lg">
                      سفارش #{order._id.toString().slice(-8).toUpperCase()}
                    </CardTitle>
                    <CardDescription className="text-xs sm:text-sm mt-1">
                      {new Date(order.createdAt).toLocaleDateString('fa-IR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </CardDescription>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Order Items */}
                  <div className="space-y-2">
                    {order.items?.map((item: any, index: number) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg"
                      >
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-12 h-12 sm:w-16 sm:h-16 object-cover rounded"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm sm:text-base truncate">{item.title}</p>
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            تعداد: {formatNumber(item.quantity)} × {formatPrice(item.price)} تومان
                          </p>
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-sm sm:text-base">
                            {formatPrice(item.price * item.quantity)} تومان
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="border-t pt-3 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">جمع کل:</span>
                      <span className="font-semibold">{formatPrice(order.totalAmount)} تومان</span>
                    </div>
                    {order.discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>تخفیف:</span>
                        <span>-{formatPrice(order.discountAmount)} تومان</span>
                      </div>
                    )}
                    {order.shippingCost > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">هزینه ارسال:</span>
                        <span>{formatPrice(order.shippingCost)} تومان</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base sm:text-lg font-bold border-t pt-2">
                      <span>مبلغ نهایی:</span>
                      <span className="text-primary">{formatPrice(order.finalAmount)} تومان</span>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  {order.shippingAddress && (
                    <div className="border-t pt-3">
                      <p className="text-xs sm:text-sm font-semibold mb-1">آدرس ارسال:</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {order.shippingAddress.name && `${order.shippingAddress.name} - `}
                        {order.shippingAddress.phone && `${order.shippingAddress.phone} - `}
                        {order.shippingAddress.city && `${order.shippingAddress.city}، `}
                        {order.shippingAddress.address}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

