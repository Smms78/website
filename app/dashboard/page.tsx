'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, CreditCard, Package, CheckCircle, XCircle, Clock, LogOut } from 'lucide-react';
import { formatPrice, formatNumber } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [ordersCount, setOrdersCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    fetch('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUser(data.user);
          // اگر کاربر ادمین است، به پنل ادمین هدایت کن
          if (data.user.role === 'admin') {
            router.push('/admin');
          } else {
            // Fetch orders count for regular users
            fetch('/api/orders', {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            })
              .then((res) => res.json())
              .then((ordersData) => {
                if (ordersData.success) {
                  setOrdersCount(ordersData.orders?.length || 0);
                }
              })
              .catch(() => {
                // Ignore error for orders count
              });
          }
        } else {
          router.push('/auth/login');
        }
      })
      .catch(() => {
        router.push('/auth/login');
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      localStorage.removeItem('token');
      setUser(null);
      toast.success('با موفقیت خارج شدید');
      router.push('/');
    } catch (error) {
      localStorage.removeItem('token');
      setUser(null);
      router.push('/');
    }
  };

  if (loading) {
    return (
      <div className="container px-4 py-16 text-center">
        <p>در حال بارگذاری...</p>
      </div>
    );
  }

  if (!user) return null;

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'gold':
        return 'text-yellow-500';
      case 'silver':
        return 'text-gray-400';
      default:
        return 'text-orange-600';
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'gold':
        return 'طلایی';
      case 'silver':
        return 'نقره‌ای';
      default:
        return 'برنزی';
    }
  };

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4 sm:mb-6 md:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">داشبورد کاربری</h1>
        <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto">
          <LogOut className="ml-2 h-4 w-4" />
          خروج
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-4 sm:mb-6 md:mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">امتیاز شما</CardTitle>
            <Trophy className={`h-4 w-4 ${getLevelColor(user.level)}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(user.points)}</div>
            <p className="text-xs text-muted-foreground">
              سطح {getLevelLabel(user.level)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">وضعیت KYC</CardTitle>
            {user.kycStatus === 'verified' ? (
              <CheckCircle className="h-4 w-4 text-green-500" />
            ) : user.kycStatus === 'pending' ? (
              <Clock className="h-4 w-4 text-yellow-500" />
            ) : (
              <XCircle className="h-4 w-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {user.kycStatus === 'verified'
                ? 'تأیید شده'
                : user.kycStatus === 'pending'
                ? 'در انتظار'
                : 'تأیید نشده'}
            </div>
            {user.kycStatus !== 'verified' && (
              <Button
                variant="link"
                className="p-0 h-auto mt-2"
                onClick={() => router.push('/dashboard/kyc')}
              >
                {user.kycStatus === 'none' ? 'شروع فرآیند' : 'مشاهده وضعیت'}
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">سفارش‌ها</CardTitle>
            <Package className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNumber(ordersCount)}</div>
            <p className="text-xs text-muted-foreground">
              <Button
                variant="link"
                className="p-0 h-auto"
                onClick={() => router.push('/dashboard/orders')}
              >
                مشاهده سفارش‌ها
              </Button>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">تراکنش‌ها</CardTitle>
            <CreditCard className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">-</div>
            <p className="text-xs text-muted-foreground">
              <Button
                variant="link"
                className="p-0 h-auto"
                onClick={() => router.push('/dashboard/transactions')}
              >
                مشاهده تراکنش‌ها
              </Button>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Loyalty Program */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>باشگاه مشتریان</CardTitle>
          <CardDescription>مشاهده امتیازات و مزایای سطح {getLevelLabel(user.level)}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span>امتیاز فعلی: {formatNumber(user.points)}</span>
                <span className={getLevelColor(user.level)}>
                  سطح {getLevelLabel(user.level)}
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className={`bg-primary h-2 rounded-full`}
                  style={{
                    width: `${Math.min((user.points / (user.level === 'gold' ? 50000 : 20000)) * 100, 100)}%`,
                  }}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-lg font-bold text-orange-600">برنزی</div>
                <div className="text-sm text-muted-foreground">۰ - ۱۹,۹۹۹</div>
              </div>
              <div>
                <div className="text-lg font-bold text-gray-400">نقره‌ای</div>
                <div className="text-sm text-muted-foreground">۲۰,۰۰۰ - ۴۹,۹۹۹</div>
              </div>
              <div>
                <div className="text-lg font-bold text-yellow-500">طلایی</div>
                <div className="text-sm text-muted-foreground">۵۰,۰۰۰+</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <Card>
          <CardHeader>
            <CardTitle>اطلاعات حساب</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="text-sm text-muted-foreground">نام:</span>
              <span className="mr-2 font-semibold">{user.name}</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">شماره موبایل:</span>
              <span className="mr-2 font-semibold">{user.phone}</span>
            </div>
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => router.push('/dashboard/profile')}
            >
              ویرایش اطلاعات
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>عملکرد سریع</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push('/dashboard/kyc')}
            >
              احراز هویت KYC
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push('/dashboard/orders')}
            >
              سفارش‌های من
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => router.push('/dashboard/tickets')}
            >
              تیکت‌های پشتیبانی
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

