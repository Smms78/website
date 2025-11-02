'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const transactionId = searchParams.get('transactionId');
  const orderId = searchParams.get('orderId');

  useEffect(() => {
    // Clear cart after successful payment
    localStorage.removeItem('cart');
  }, []);

  return (
    <div className="container px-4 py-16">
      <div className="max-w-md mx-auto">
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
            </div>
            <h1 className="text-2xl font-bold mb-4">پرداخت موفقیت‌آمیز بود!</h1>
            <p className="text-muted-foreground mb-6">
              سفارش شما با موفقیت ثبت شد و در حال پردازش است.
            </p>
            {transactionId && (
              <p className="text-sm text-muted-foreground mb-2">
                شماره تراکنش: {transactionId}
              </p>
            )}
            {orderId && (
              <p className="text-sm text-muted-foreground mb-6">
                شماره سفارش: {orderId}
              </p>
            )}
            <div className="flex gap-4">
              <Link href="/dashboard/orders" className="flex-1">
                <Button className="w-full">مشاهده سفارش‌ها</Button>
              </Link>
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full">
                  بازگشت به خانه
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

