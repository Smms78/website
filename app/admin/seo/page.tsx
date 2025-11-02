'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminSeoPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">تنظیمات سئو</h1>
      <Card>
        <CardHeader>
          <CardTitle>مدیریت SEO</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">تنظیمات به زودی اضافه می‌شود</p>
        </CardContent>
      </Card>
    </div>
  );
}

