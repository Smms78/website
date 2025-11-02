'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AdminTransactionsPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">تراکنش‌ها</h1>
      <Card>
        <CardHeader>
          <CardTitle>لیست تراکنش‌ها</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">تراکنشی یافت نشد</p>
        </CardContent>
      </Card>
    </div>
  );
}

