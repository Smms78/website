'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import toast from 'react-hot-toast';

export default function TestPaymentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { clearCart } = useCart();
  const authority = searchParams.get('authority');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'pending' | 'success' | 'failed'>('pending');

  const handlePayment = async (success: boolean) => {
    setLoading(true);
    
    // Simulate payment delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (success) {
      setStatus('success');
      toast.success('پرداخت با موفقیت انجام شد!');
      
      // Clear cart
      clearCart();
      
      // Redirect to callback with success status
      setTimeout(() => {
        window.location.href = `/api/payment/callback?Authority=${encodeURIComponent(authority || '')}&status=success`;
      }, 1500);
    } else {
      setStatus('failed');
      toast.error('پرداخت ناموفق بود!');
      
      // Redirect to callback with failed status
      setTimeout(() => {
        window.location.href = `/api/payment/callback?Authority=${encodeURIComponent(authority || '')}&status=failed`;
      }, 1500);
    }
  };

  return (
    <div className="container px-4 py-16 min-h-screen bg-gray-50 flex items-center justify-center">
      <Card className="max-w-md w-full border-0 shadow-xl">
        <CardHeader className="text-center bg-gradient-to-r from-primary to-secondary text-white rounded-t-xl">
          <CardTitle className="text-2xl font-bold">صفحه تست پرداخت</CardTitle>
          <p className="text-sm opacity-90 mt-2">
            حالت تست - API زرین‌پال تنظیم نشده است
          </p>
        </CardHeader>
        <CardContent className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-sm text-gray-600">Authority:</p>
            <p className="text-xs font-mono bg-gray-100 p-2 rounded break-all">
              {authority}
            </p>
          </div>

          {status === 'pending' && (
            <div className="space-y-4">
              <p className="text-center text-gray-700">
                برای تست، یکی از گزینه‌های زیر را انتخاب کنید:
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => handlePayment(true)}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 h-14 text-lg"
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle className="ml-2 h-5 w-5" />
                      پرداخت موفق
                    </>
                  )}
                </Button>
                
                <Button
                  onClick={() => handlePayment(false)}
                  disabled={loading}
                  variant="destructive"
                  className="h-14 text-lg"
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <XCircle className="ml-2 h-5 w-5" />
                      پرداخت ناموفق
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {status === 'success' && (
            <div className="text-center space-y-4">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto animate-pulse" />
              <p className="text-lg font-semibold text-gray-900">
                پرداخت با موفقیت انجام شد!
              </p>
              <p className="text-sm text-gray-600">
                در حال پردازش و هدایت به صفحه موفقیت...
              </p>
              <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
            </div>
          )}

          {status === 'failed' && (
            <div className="text-center space-y-4">
              <XCircle className="h-16 w-16 text-red-500 mx-auto" />
              <p className="text-lg font-semibold text-gray-900">
                پرداخت ناموفق بود!
              </p>
              <p className="text-sm text-gray-600">
                در حال هدایت به صفحه خطا...
              </p>
            </div>
          )}

          <Button
            variant="outline"
            className="w-full"
            onClick={() => router.back()}
          >
            بازگشت
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

