'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Upload, CheckCircle, XCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function KycPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [cardImage, setCardImage] = useState<File | null>(null);
  const [selfieImage, setSelfieImage] = useState<File | null>(null);
  const [status, setStatus] = useState<'none' | 'pending' | 'verified' | 'rejected'>('none');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'card' | 'selfie') => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === 'card') {
        setCardImage(file);
      } else {
        setSelfieImage(file);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cardImage || !selfieImage) {
      toast.error('لطفا هر دو تصویر را آپلود کنید');
      return;
    }

    setLoading(true);

    try {
      // Upload images first (you'd need to implement image upload endpoint)
      const formData = new FormData();
      formData.append('cardImage', cardImage);
      formData.append('selfieImage', selfieImage);

      const token = localStorage.getItem('token');
      const res = await fetch('/api/kyc/submit', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        toast.success('درخواست KYC شما ثبت شد و در حال بررسی است');
        setStatus('pending');
      } else {
        toast.error(data.error || 'خطا در ثبت درخواست');
      }
    } catch (error) {
      toast.error('خطای اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">احراز هویت (KYC)</h1>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>درخواست احراز هویت</CardTitle>
          <CardDescription>
            برای تأیید هویت، لطفا تصویر کارت ملی و یک عکس سلفی واضح از خود آپلود کنید.
            تصاویر با هوش مصنوعی بررسی می‌شوند.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {status === 'pending' && (
            <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-center gap-3">
              <Clock className="h-5 w-5 text-yellow-600" />
              <span>درخواست شما در حال بررسی است</span>
            </div>
          )}

          {status === 'verified' && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <span>هویت شما تأیید شده است</span>
            </div>
          )}

          {status === 'rejected' && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3">
              <XCircle className="h-5 w-5 text-red-600" />
              <span>درخواست شما رد شده است. لطفا دوباره تلاش کنید.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                تصویر کارت ملی
              </label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  {cardImage ? cardImage.name : 'عکس کارت ملی را انتخاب کنید'}
                </p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'card')}
                  className="hidden"
                  id="card-image"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('card-image')?.click()}
                >
                  انتخاب فایل
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                عکس سلفی
              </label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  {selfieImage ? selfieImage.name : 'عکس سلفی واضح از خود بگیرید'}
                </p>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'selfie')}
                  className="hidden"
                  id="selfie-image"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('selfie-image')?.click()}
                >
                  انتخاب فایل
                </Button>
              </div>
            </div>

            {status === 'none' && (
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'در حال ارسال...' : 'ارسال درخواست'}
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

