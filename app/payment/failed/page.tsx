'use client';

import { useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { XCircle } from 'lucide-react';
import Link from 'next/link';

export default function PaymentFailedPage() {
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason');

  const getReasonMessage = () => {
    switch (reason) {
      case 'user_cancelled':
        return 'پرداخت توسط شما لغو شد';
      case 'verification_failed':
        return 'تأیید پرداخت با خطا مواجه شد';
      case 'transaction_not_found':
        return 'تراکنش یافت نشد';
      default:
        return 'پرداخت ناموفق بود. لطفا دوباره تلاش کنید';
    }
  };

  return (
    <div className="container px-4 py-16">
      <div className="max-w-md mx-auto">
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              <XCircle className="h-16 w-16 text-red-500 mx-auto" />
            </div>
            <h1 className="text-2xl font-bold mb-4">پرداخت ناموفق</h1>
            <p className="text-muted-foreground mb-6">{getReasonMessage()}</p>
            <div className="flex gap-4">
              <Link href="/cart" className="flex-1">
                <Button className="w-full">تلاش مجدد</Button>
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

