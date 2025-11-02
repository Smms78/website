'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Save, User } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
  });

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
          setFormData({
            name: data.user.name || '',
            phone: data.user.phone || '',
          });
        } else {
          router.push('/auth/login');
        }
      })
      .catch(() => {
        router.push('/auth/login');
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        toast.success('اطلاعات با موفقیت به‌روزرسانی شد');
        setUser(data.user);
      } else {
        toast.error(data.error || 'خطا در به‌روزرسانی اطلاعات');
      }
    } catch (error) {
      console.error('Update profile error:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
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
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">ویرایش اطلاعات</h1>
          <p className="text-sm text-muted-foreground">ویرایش اطلاعات حساب کاربری شما</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>اطلاعات شخصی</CardTitle>
          <CardDescription>اطلاعات حساب کاربری خود را ویرایش کنید</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-2">
                نام و نام خانوادگی
              </label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-2">
                شماره موبایل
              </label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                required
                pattern="09\d{9}"
                className="w-full"
                disabled
              />
              <p className="text-xs text-muted-foreground mt-1">
                شماره موبایل قابل تغییر نیست
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={saving} className="flex-1 sm:flex-initial">
                {saving ? (
                  <>
                    <span className="ml-2">در حال ذخیره...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 ml-2" />
                    ذخیره تغییرات
                  </>
                )}
              </Button>
              <Link href="/dashboard" className="flex-1 sm:flex-initial">
                <Button type="button" variant="outline" className="w-full sm:w-auto">
                  انصراف
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

