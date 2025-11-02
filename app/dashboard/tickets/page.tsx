'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, MessageSquare, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

interface Ticket {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  messagesCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function TicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'other',
    priority: 'medium',
  });

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const res = await fetch('/api/tickets', {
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

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('عنوان و توضیحات الزامی است');
      return;
    }

    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        toast.success('تیکت با موفقیت ایجاد شد');
        setShowCreateDialog(false);
        setFormData({ title: '', description: '', category: 'other', priority: 'medium' });
        fetchTickets();
      } else {
        toast.error(data.error || 'خطا در ایجاد تیکت');
      }
    } catch (error) {
      console.error('Error creating ticket:', error);
      toast.error('خطای اتصال به سرور');
    } finally {
      setCreating(false);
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
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">تیکت‌های پشتیبانی</h1>
        
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <Plus className="ml-2 h-4 w-4" />
              تیکت جدید
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>ایجاد تیکت جدید</DialogTitle>
              <DialogDescription>
                مشکل یا سوال خود را شرح دهید، در اسرع وقت پاسخ خواهیم داد.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <Label htmlFor="title">عنوان</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="مثال: مشکل در پرداخت"
                  required
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="category">دسته‌بندی</Label>
                <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="technical">پشتیبانی فنی</SelectItem>
                    <SelectItem value="payment">پرداخت</SelectItem>
                    <SelectItem value="order">سفارش</SelectItem>
                    <SelectItem value="account">حساب کاربری</SelectItem>
                    <SelectItem value="other">سایر</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="priority">اولویت</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">پایین</SelectItem>
                    <SelectItem value="medium">متوسط</SelectItem>
                    <SelectItem value="high">بالا</SelectItem>
                    <SelectItem value="urgent">فوری</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description">توضیحات</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="مشکل یا سوال خود را به طور کامل شرح دهید..."
                  rows={6}
                  required
                  className="mt-1"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                  disabled={creating}
                >
                  انصراف
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? 'در حال ایجاد...' : 'ایجاد تیکت'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p className="text-muted-foreground">در حال بارگذاری...</p>
        </div>
      ) : tickets.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">هنوز تیکتی ایجاد نکرده‌اید</p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="ml-2 h-4 w-4" />
              ایجاد تیکت جدید
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <Card key={ticket._id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => router.push(`/dashboard/tickets/${ticket._id}`)}>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <h3 className="font-semibold text-lg">{ticket.title}</h3>
                      {getStatusBadge(ticket.status)}
                      {getPriorityBadge(ticket.priority)}
                    </div>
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
                        })}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/dashboard/tickets/${ticket._id}`);
                    }}
                  >
                    مشاهده
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

