'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, Send, User, Shield, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface Message {
  _id?: string;
  senderId: string;
  senderRole: 'user' | 'admin';
  senderName: string;
  message: string;
  createdAt: string;
}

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
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

export default function AdminTicketDetailPage() {
  const router = useRouter();
  const params = useParams();
  const ticketId = params.id as string;
  
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [replying, setReplying] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (ticketId) {
      fetchTicket();
    }
  }, [ticketId]);

  const fetchTicket = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const res = await fetch(`/api/tickets/${ticketId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (data.success) {
        setTicket(data.ticket);
      } else {
        toast.error(data.error || 'خطا در دریافت تیکت');
        router.push('/admin/tickets');
      }
    } catch (error) {
      console.error('Error fetching ticket:', error);
      toast.error('خطای اتصال به سرور');
      router.push('/admin/tickets');
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async () => {
    if (!replyMessage.trim()) {
      toast.error('پیام نمی‌تواند خالی باشد');
      return;
    }

    setReplying(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/tickets/${ticketId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: replyMessage }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success('پیام با موفقیت ارسال شد');
        setReplyMessage('');
        fetchTicket();
      } else {
        toast.error(data.error || 'خطا در ارسال پیام');
      }
    } catch (error) {
      console.error('Error replying to ticket:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setReplying(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    setUpdating(true);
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
        fetchTicket();
      } else {
        toast.error(data.error || 'خطا در به‌روزرسانی وضعیت');
      }
    } catch (error) {
      console.error('Error updating ticket status:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setUpdating(false);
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

  if (loading) {
    return (
      <div className="container px-4 py-8">
        <div className="text-center py-8">
          <p className="text-muted-foreground">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="container px-4 py-8">
        <div className="text-center py-8">
          <p className="text-muted-foreground">تیکت یافت نشد</p>
        </div>
      </div>
    );
  }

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
      <Button
        variant="ghost"
        onClick={() => router.push('/admin/tickets')}
        className="mb-4"
      >
        <ArrowRight className="ml-2 h-4 w-4" />
        بازگشت به لیست تیکت‌ها
      </Button>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-xl sm:text-2xl mb-2">{ticket.title}</CardTitle>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                {getStatusBadge(ticket.status)}
                <Badge variant="outline">{getCategoryLabel(ticket.category)}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                کاربر: <span className="font-semibold">{ticket.userName}</span> ({ticket.userPhone})
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">تغییر وضعیت</label>
              <Select
                value={ticket.status}
                onValueChange={handleUpdateStatus}
                disabled={updating}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">باز</SelectItem>
                  <SelectItem value="in_progress">در حال بررسی</SelectItem>
                  <SelectItem value="resolved">حل شده</SelectItem>
                  <SelectItem value="closed">بسته</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Messages */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>مکالمه</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {ticket.messages && ticket.messages.length > 0 ? (
              ticket.messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-4 ${
                    message.senderRole === 'admin' ? 'flex-row' : 'flex-row-reverse'
                  }`}
                >
                  <div
                    className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                      message.senderRole === 'admin'
                        ? 'bg-primary text-white'
                        : 'bg-gray-400 text-white'
                    }`}
                  >
                    {message.senderRole === 'admin' ? (
                      <Shield className="h-5 w-5" />
                    ) : (
                      <User className="h-5 w-5" />
                    )}
                  </div>
                  <div
                    className={`flex-1 ${
                      message.senderRole === 'admin' ? 'text-right' : 'text-left'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm">{message.senderName}</span>
                      {message.senderRole === 'admin' && (
                        <Badge className="bg-primary text-white text-xs">مدیر</Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {new Date(message.createdAt).toLocaleString('fa-IR', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div
                      className={`rounded-lg p-4 ${
                        message.senderRole === 'admin'
                          ? 'bg-primary/10 border-r-4 border-primary'
                          : 'bg-gray-100 border-l-4 border-gray-400'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.message}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-8">هیچ پیامی وجود ندارد</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reply Form */}
      {ticket.status !== 'closed' && (
        <Card>
          <CardHeader>
            <CardTitle>ارسال پاسخ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="پاسخ خود را وارد کنید..."
                rows={4}
                className="resize-none"
              />
              <Button
                onClick={handleReply}
                disabled={replying || !replyMessage.trim()}
                className="w-full sm:w-auto"
              >
                {replying ? (
                  'در حال ارسال...'
                ) : (
                  <>
                    <Send className="ml-2 h-4 w-4" />
                    ارسال پاسخ
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {ticket.status === 'closed' && (
        <Card>
          <CardContent className="py-6 text-center">
            <p className="text-muted-foreground">این تیکت بسته شده است و امکان ارسال پیام جدید وجود ندارد.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

