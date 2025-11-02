'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminSettingsPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">تنظیمات سیستم</h1>
      <Card>
        <CardHeader>
          <CardTitle>تنظیمات عمومی</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">تنظیمات به زودی اضافه می‌شود</p>
        </CardContent>
      </Card>
    </div>
  );
}

