'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminKycPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">مدیریت احراز هویت (KYC)</h1>
      <Card>
        <CardHeader>
          <CardTitle>درخواست‌های KYC</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">درخواستی یافت نشد</p>
        </CardContent>
      </Card>
    </div>
  );
}

