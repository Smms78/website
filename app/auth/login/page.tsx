'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, Lock, ArrowRight, Loader2, Shield, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedPhone = phone.trim().replace(/\s+/g, '');
    
    if (!normalizedPhone || !/^09\d{9}$/.test(normalizedPhone)) {
      toast.error('لطفا شماره موبایل معتبر وارد کنید');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: normalizedPhone }),
      });

      const data = await res.json();

      if (data.success) {
        if (data.testMode && data.code) {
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

    const normalizedPhone = phone.trim().replace(/\s+/g, '');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: normalizedPhone, code: otp, name }),
      });

      const data = await res.json();

      if (data.success) {
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        toast.success('ورود موفقیت‌آمیز بود!');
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
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-white to-secondary/10 flex items-center justify-center p-4 w-full overflow-x-hidden relative">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/5 rounded-full blur-3xl"></div>
      </div>

      <div className="container max-w-md w-full relative z-10">
        <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-md">
          {/* Header */}
          <CardHeader className="text-center pb-4 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 rounded-t-xl">
            <Link href="/" className="inline-block mb-4">
              <div className="text-3xl font-extrabold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Premufy
              </div>
            </Link>
            <CardTitle className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              {step === 'phone' ? 'ورود / ثبت‌نام' : 'تایید شماره موبایل'}
            </CardTitle>
            <CardDescription className="text-base">
              {step === 'phone'
                ? 'برای ادامه، شماره موبایل خود را وارد کنید'
                : `کد تایید به شماره ${phone} ارسال شد`}
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 sm:p-8">
            {step === 'phone' ? (
              <form onSubmit={handleSendOTP} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    نام (برای ثبت‌نام جدید)
                  </label>
                  <Input
                    type="text"
                    placeholder="نام و نام خانوادگی"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12 rounded-xl border-2 focus:border-primary"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    شماره موبایل
                  </label>
                  <div className="relative">
                    <Phone className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      type="tel"
                      placeholder="09123456789"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 11))}
                      className="pr-12 h-12 rounded-xl border-2 focus:border-primary text-lg"
                      maxLength={11}
                    />
                  </div>
                </div>
                <Button 
                  type="submit" 
                  className="w-full h-12 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 ml-2 animate-spin" />
                      در حال ارسال...
                    </>
                  ) : (
                    <>
                      ارسال کد تایید
                      <ArrowRight className="h-5 w-5 mr-2" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    کد تایید ۶ رقمی
                  </label>
                  <div className="relative">
                    <Lock className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      type="text"
                      placeholder="------"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="pr-12 text-center text-3xl tracking-[1rem] h-16 rounded-xl border-2 focus:border-primary font-mono font-bold"
                      maxLength={6}
                    />
                  </div>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    کد را در ۵ دقیقه وارد کنید
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-12 rounded-xl border-2"
                    onClick={() => {
                      setStep('phone');
                      setOtp('');
                    }}
                  >
                    بازگشت
                  </Button>
                  <Button 
                    type="submit" 
                    className="flex-1 h-12 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 ml-2 animate-spin" />
                        در حال بررسی...
                      </>
                    ) : (
                      <>
                        تایید و ورود
                        <CheckCircle2 className="h-5 w-5 mr-2" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {/* Features */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>احراز هویت امن</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-secondary" />
                  <span>ورود سریع</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
