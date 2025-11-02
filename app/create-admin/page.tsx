'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import toast from 'react-hot-toast';

export default function CreateAdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/admin/create-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
        toast.success('کاربر ادمین با موفقیت ایجاد شد!');
        setTimeout(() => {
          router.push('/admin');
        }, 1000);
      } else {
        toast.error(data.error || 'خطا در ایجاد کاربر ادمین');
        console.error('Error response:', data);
      }
    } catch (error: any) {
      console.error('Create admin error:', error);
      toast.error('خطای اتصال به سرور: ' + (error.message || 'مشکل شبکه'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container px-4 py-16 flex items-center justify-center min-h-screen">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">ایجاد کاربر ادمین</CardTitle>
          <CardDescription className="text-center">
            این صفحه فقط برای اولین بار استفاده می‌شود
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">نام و نام خانوادگی</label>
              <Input
                type="text"
                placeholder="مثال: علی احمدی"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">شماره موبایل</label>
              <Input
                type="tel"
                placeholder="09123456789"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                pattern="09\d{9}"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'در حال ایجاد...' : 'ایجاد کاربر ادمین'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

