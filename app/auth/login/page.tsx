'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !/^09\d{9}$/.test(phone)) {
      toast.error('لطفا شماره موبایل معتبر وارد کنید');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });

      const data = await res.json();

      if (data.success) {
        if (data.testMode && data.code) {
          // حالت تست - نمایش کد به کاربر
          toast.success(`کد تست: ${data.code}`, { duration: 10000 });
          alert(`🔐 حالت تست\nکد OTP: ${data.code}\n\nاین کد را در فیلد کد تایید وارد کن.`);
        } else {
          toast.success('کد تایید ارسال شد');
        }
        setStep('otp');
      } else {
        toast.error(data.error || 'خطا در ارسال کد');
      }
    } catch (error) {
      toast.error('خطای اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length !== 6) {
      toast.error('لطفا کد ۶ رقمی را وارد کنید');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code: otp, name }),
      });

      const data = await res.json();

      if (data.success) {
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        toast.success('ورود موفقیت‌آمیز بود');
        router.push('/dashboard');
      } else {
        toast.error(data.error || 'کد تایید نامعتبر است');
      }
    } catch (error) {
      toast.error('خطای اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container px-3 sm:px-4 py-8 sm:py-16 flex items-center justify-center min-h-[80vh] w-full max-w-full overflow-x-hidden">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">ورود / ثبت‌نام</CardTitle>
          <CardDescription className="text-center">
            {step === 'phone'
              ? 'شماره موبایل خود را وارد کنید'
              : 'کد تایید ارسال شده را وارد کنید'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 'phone' ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">نام (برای ثبت‌نام جدید)</label>
                <Input
                  type="text"
                  placeholder="نام و نام خانوادگی"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">شماره موبایل</label>
                <div className="relative">
                  <Phone className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    type="tel"
                    placeholder="09123456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pr-10"
                    maxLength={11}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'در حال ارسال...' : 'ارسال کد تایید'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">کد تایید</label>
                <div className="relative">
                  <Lock className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    type="text"
                    placeholder="کد ۶ رقمی"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="pr-10 text-center text-2xl tracking-widest"
                    maxLength={6}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setStep('phone');
                    setOtp('');
                  }}
                >
                  بازگشت
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? 'در حال بررسی...' : 'تایید و ورود'}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

