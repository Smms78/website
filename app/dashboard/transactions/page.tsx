'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CreditCard, CheckCircle, XCircle, Clock } from 'lucide-react';
import { formatPrice, formatNumber } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    fetch('/api/user/transactions', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        const data = await res.json();
        if (data.success) {
          setTransactions(data.transactions || []);
        } else {
          if (res.status === 401) {
            router.push('/auth/login');
          } else {
            toast.error(data.error || 'خطا در دریافت تراکنش‌ها');
          }
        }
      })
      .catch((error) => {
        console.error('Error fetching transactions:', error);
        toast.error('خطای اتصال به سرور');
      })
      .finally(() => setLoading(false));
  }, [router]);

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { icon: any; color: string; label: string }> = {
      pending: {
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-800',
        label: 'در انتظار',
      },
      completed: {
        icon: CheckCircle,
        color: 'bg-green-100 text-green-800',
        label: 'موفق',
      },
      failed: {
        icon: XCircle,
        color: 'bg-red-100 text-red-800',
        label: 'ناموفق',
      },
      refunded: {
        icon: XCircle,
        color: 'bg-gray-100 text-gray-800',
        label: 'بازگشت شده',
      },
    };

    const config = statusConfig[status] || statusConfig.pending;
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
            <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
            <p className="text-muted-foreground">در حال بارگذاری...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 ml-2" />
            بازگشت
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">تراکنش‌های من</h1>
          <p className="text-sm text-muted-foreground">مشاهده تمام تراکنش‌های مالی شما</p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <Card>
          <CardContent className="p-8 sm:p-12 text-center">
            <CreditCard className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">تراکنشی یافت نشد</h3>
            <p className="text-muted-foreground mb-6">
              هنوز تراکنشی ثبت نکرده‌اید.
            </p>
            <Link href="/products">
              <Button>مشاهده محصولات</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {transactions.map((transaction: any) => (
            <Card key={transaction._id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <CardTitle className="text-base sm:text-lg">
                      تراکنش #{transaction._id.toString().slice(-8).toUpperCase()}
                    </CardTitle>
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                      {new Date(transaction.createdAt).toLocaleDateString('fa-IR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  {getStatusBadge(transaction.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">مبلغ:</span>
                    <span className="font-semibold text-lg">{formatPrice(transaction.amount)} تومان</span>
                  </div>
                  {transaction.zarinpalRef && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">کد پیگیری:</span>
                      <span className="font-mono">{transaction.zarinpalRef}</span>
                    </div>
                  )}
                  {transaction.orderId && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">سفارش:</span>
                      <span className="font-mono">#{transaction.orderId.toString().slice(-8).toUpperCase()}</span>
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

