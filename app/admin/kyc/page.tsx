'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, Eye, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';

interface KycRequest {
  _id: string;
  userId: string;
  userName: string;
  userPhone: string;
  cardImage: string;
  selfieImage: string;
  status: 'pending' | 'verified' | 'rejected';
  verificationScore?: number;
  rejectedReason?: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminKycPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<KycRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [viewingImage, setViewingImage] = useState<{ type: 'card' | 'selfie'; url: string } | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchKycRequests();
  }, [filter]);

  const fetchKycRequests = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const statusParam = filter === 'all' ? '' : `?status=${filter}`;
      
      const res = await fetch(`/api/admin/kyc${statusParam}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        setRequests(data.requests);
      } else {
        toast.error(data.error || 'خطا در دریافت درخواست‌ها');
      }
    } catch (error) {
      console.error('Error fetching KYC requests:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (kycId: string, status: 'verified' | 'rejected', rejectedReason?: string) => {
    setUpdating(kycId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/kyc', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ kycId, status, rejectedReason }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success(data.message);
        fetchKycRequests(); // Refresh list
      } else {
        toast.error(data.error || 'خطا در به‌روزرسانی وضعیت');
      }
    } catch (error) {
      console.error('Error updating KYC status:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { icon: any; color: string; label: string }> = {
      pending: {
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-800',
        label: 'در انتظار',
      },
      verified: {
        icon: CheckCircle,
        color: 'bg-green-100 text-green-800',
        label: 'تأیید شده',
      },
      rejected: {
        icon: XCircle,
        color: 'bg-red-100 text-red-800',
        label: 'رد شده',
      },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const filteredRequests = requests;

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">مدیریت احراز هویت (KYC)</h1>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {(['all', 'pending', 'verified', 'rejected'] as const).map((status) => (
          <Button
            key={status}
            variant={filter === status ? 'default' : 'outline'}
            onClick={() => setFilter(status)}
            className="whitespace-nowrap"
          >
            {status === 'all' && 'همه'}
            {status === 'pending' && 'در انتظار'}
            {status === 'verified' && 'تأیید شده'}
            {status === 'rejected' && 'رد شده'}
            {filter === status && ` (${requests.length})`}
          </Button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>درخواست‌های KYC</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">در حال بارگذاری...</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">درخواستی یافت نشد</p>
          ) : (
            <div className="space-y-6">
              {filteredRequests.map((request) => (
                <div
                  key={request._id}
                  className="border rounded-lg p-4 sm:p-6 space-y-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{request.userName}</h3>
                        {getStatusBadge(request.status)}
                      </div>
                      <p className="text-sm text-muted-foreground">شماره موبایل: {request.userPhone}</p>
                      {request.verificationScore !== undefined && (
                        <p className="text-sm text-muted-foreground mt-1">
                          امتیاز AI: {request.verificationScore}%
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        تاریخ ثبت: {new Date(request.createdAt).toLocaleDateString('fa-IR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      {request.rejectedReason && (
                        <p className="text-sm text-red-600 mt-2">
                          دلیل رد: {request.rejectedReason}
                        </p>
                      )}
                    </div>

                    {request.status === 'pending' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleUpdateStatus(request._id, 'verified')}
                          disabled={updating === request._id}
                        >
                          <CheckCircle className="ml-2 h-4 w-4" />
                          تأیید
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            const reason = prompt('دلیل رد را وارد کنید:');
                            if (reason) {
                              handleUpdateStatus(request._id, 'rejected', reason);
                            }
                          }}
                          disabled={updating === request._id}
                        >
                          <XCircle className="ml-2 h-4 w-4" />
                          رد
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Images */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div className="relative">
                      <p className="text-sm font-medium mb-2">تصویر کارت ملی</p>
                      <div className="relative w-full aspect-video bg-gray-100 rounded-lg overflow-hidden border">
                        <img
                          src={request.cardImage}
                          alt="کارت ملی"
                          className="w-full h-full object-contain cursor-pointer"
                          onClick={() => setViewingImage({ type: 'card', url: request.cardImage })}
                        />
                        <div className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded">
                          <Eye className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                    <div className="relative">
                      <p className="text-sm font-medium mb-2">عکس سلفی</p>
                      <div className="relative w-full aspect-video bg-gray-100 rounded-lg overflow-hidden border">
                        <img
                          src={request.selfieImage}
                          alt="سلفی"
                          className="w-full h-full object-contain cursor-pointer"
                          onClick={() => setViewingImage({ type: 'selfie', url: request.selfieImage })}
                        />
                        <div className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded">
                          <Eye className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Image Modal */}
      {viewingImage && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setViewingImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] w-full">
            <button
              className="absolute top-4 left-4 bg-white rounded-full p-2 z-10"
              onClick={() => setViewingImage(null)}
            >
              <XCircle className="h-6 w-6 text-gray-800" />
            </button>
            <img
              src={viewingImage.url}
              alt={viewingImage.type === 'card' ? 'کارت ملی' : 'سلفی'}
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
