'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminBlogPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">مدیریت وبلاگ</h1>
      <Card>
        <CardHeader>
          <CardTitle>مقالات</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">مقاله‌ای یافت نشد</p>
        </CardContent>
      </Card>
    </div>
  );
}

