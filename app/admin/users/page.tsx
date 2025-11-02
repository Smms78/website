'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatNumber } from '@/lib/utils';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/admin/users', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (data.success) {
          setUsers(data.users);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'gold':
        return 'text-yellow-500';
      case 'silver':
        return 'text-gray-400';
      default:
        return 'text-orange-600';
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'gold':
        return 'طلایی';
      case 'silver':
        return 'نقره‌ای';
      default:
        return 'برنزی';
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">مدیریت کاربران</h1>
      <Card>
        <CardHeader>
          <CardTitle>لیست کاربران ({formatNumber(users.length)})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center py-8">در حال بارگذاری...</p>
          ) : users.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">کاربری یافت نشد</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4">نام</th>
                    <th className="text-right p-4">شماره موبایل</th>
                    <th className="text-right p-4">نقش</th>
                    <th className="text-right p-4">امتیاز</th>
                    <th className="text-right p-4">سطح</th>
                    <th className="text-right p-4">KYC</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b">
                      <td className="p-4">{user.name}</td>
                      <td className="p-4">{user.phone}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs ${
                          user.role === 'admin' 
                            ? 'bg-primary/20 text-primary' 
                            : 'bg-gray-200 text-gray-700'
                        }`}>
                          {user.role === 'admin' ? 'مدیر' : 'کاربر'}
                        </span>
                      </td>
                      <td className="p-4">{formatNumber(user.points || 0)}</td>
                      <td className="p-4">
                        <span className={getLevelColor(user.level || 'bronze')}>
                          {getLevelLabel(user.level || 'bronze')}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs ${
                          user.kycStatus === 'verified' 
                            ? 'bg-green-100 text-green-700' 
                            : user.kycStatus === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {user.kycStatus === 'verified' 
                            ? 'تأیید شده' 
                            : user.kycStatus === 'pending'
                            ? 'در انتظار'
                            : 'تأیید نشده'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

