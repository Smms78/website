'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageSquare, Eye, Clock, CheckCircle, XCircle, AlertCircle, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

interface Ticket {
  _id: string;
  userId: string;
  userName: string;
  userPhone: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  messagesCount: number;
  lastMessage?: any;
  createdAt: string;
  updatedAt: string;
}

export default function AdminTicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetchTickets();
  }, [statusFilter, categoryFilter]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      if (categoryFilter !== 'all') {
        params.append('category', categoryFilter);
      }

      const res = await fetch(`/api/admin/tickets?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        setTickets(data.tickets);
      } else {
        toast.error(data.error || 'خطا در دریافت تیکت‌ها');
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (ticketId: string, newStatus: string) => {
    setUpdating(ticketId);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/tickets/${ticketId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success(data.message);
        fetchTickets();
      } else {
        toast.error(data.error || 'خطا در به‌روزرسانی وضعیت');
      }
    } catch (error) {
      console.error('Error updating ticket status:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { icon: any; color: string; label: string }> = {
      open: {
        icon: AlertCircle,
        color: 'bg-blue-100 text-blue-800',
        label: 'باز',
      },
      in_progress: {
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-800',
        label: 'در حال بررسی',
      },
      resolved: {
        icon: CheckCircle,
        color: 'bg-green-100 text-green-800',
        label: 'حل شده',
      },
      closed: {
        icon: XCircle,
        color: 'bg-gray-100 text-gray-800',
        label: 'بسته',
      },
    };

    const config = statusConfig[status] || statusConfig.open;
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {config.label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig: Record<string, { color: string; label: string }> = {
      low: { color: 'bg-gray-100 text-gray-800', label: 'پایین' },
      medium: { color: 'bg-blue-100 text-blue-800', label: 'متوسط' },
      high: { color: 'bg-orange-100 text-orange-800', label: 'بالا' },
      urgent: { color: 'bg-red-100 text-red-800', label: 'فوری' },
    };

    const config = priorityConfig[priority] || priorityConfig.medium;

    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      technical: 'پشتیبانی فنی',
      payment: 'پرداخت',
      order: 'سفارش',
      account: 'حساب کاربری',
      other: 'سایر',
    };
    return labels[category] || category;
  };

  return (
    <div className="container px-3 sm:px-4 py-4 sm:py-8 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">مدیریت تیکت‌های پشتیبانی</h1>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">وضعیت</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="open">باز</SelectItem>
                  <SelectItem value="in_progress">در حال بررسی</SelectItem>
                  <SelectItem value="resolved">حل شده</SelectItem>
                  <SelectItem value="closed">بسته</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">دسته‌بندی</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">همه</SelectItem>
                  <SelectItem value="technical">پشتیبانی فنی</SelectItem>
                  <SelectItem value="payment">پرداخت</SelectItem>
                  <SelectItem value="order">سفارش</SelectItem>
                  <SelectItem value="account">حساب کاربری</SelectItem>
                  <SelectItem value="other">سایر</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>تیکت‌ها ({tickets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">در حال بارگذاری...</p>
            </div>
          ) : tickets.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">تیکتی یافت نشد</p>
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <Card key={ticket._id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <h3 className="font-semibold text-lg">{ticket.title}</h3>
                            {getStatusBadge(ticket.status)}
                            {getPriorityBadge(ticket.priority)}
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            کاربر: <span className="font-semibold">{ticket.userName}</span> ({ticket.userPhone})
                          </p>
                          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                            {ticket.description}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                            <span>دسته: {getCategoryLabel(ticket.category)}</span>
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" />
                              {ticket.messagesCount} پیام
                            </span>
                            <span>
                              {new Date(ticket.updatedAt).toLocaleDateString('fa-IR', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/admin/tickets/${ticket._id}`)}
                        >
                          <Eye className="ml-2 h-4 w-4" />
                          مشاهده و پاسخ
                        </Button>
                        {ticket.status === 'open' && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleUpdateStatus(ticket._id, 'in_progress')}
                            disabled={updating === ticket._id}
                          >
                            شروع بررسی
                          </Button>
                        )}
                        {ticket.status === 'in_progress' && (
                          <>
                            <Button
                              variant="default"
                              size="sm"
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => handleUpdateStatus(ticket._id, 'resolved')}
                              disabled={updating === ticket._id}
                            >
                              حل شده
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleUpdateStatus(ticket._id, 'closed')}
                              disabled={updating === ticket._id}
                            >
                              بستن
                            </Button>
                          </>
                        )}
                        {ticket.status === 'resolved' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateStatus(ticket._id, 'closed')}
                            disabled={updating === ticket._id}
                          >
                            بستن تیکت
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

