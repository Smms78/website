'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Shield,
  Trophy,
  DollarSign,
  Settings,
  FileText,
  BarChart3,
  Menu,
  X,
  LogOut,
  MessageSquare,
  FolderTree,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import toast from 'react-hot-toast';

const menuItems = [
  { href: '/admin', label: 'داشبورد', icon: LayoutDashboard },
  { href: '/admin/categories', label: 'دسته‌بندی‌ها', icon: FolderTree },
  { href: '/admin/products', label: 'محصولات', icon: Package },
  { href: '/admin/orders', label: 'سفارش‌ها', icon: ShoppingCart },
  { href: '/admin/users', label: 'کاربران', icon: Users },
  { href: '/admin/tickets', label: 'تیکت‌های پشتیبانی', icon: MessageSquare },
  { href: '/admin/kyc', label: 'احراز هویت', icon: Shield },
  { href: '/admin/loyalty', label: 'باشگاه مشتریان', icon: Trophy },
  { href: '/admin/transactions', label: 'تراکنش‌ها', icon: DollarSign },
  { href: '/admin/blog', label: 'وبلاگ', icon: FileText },
  { href: '/admin/seo', label: 'سئو', icon: BarChart3 },
  { href: '/admin/settings', label: 'تنظیمات', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    fetch('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user.role === 'admin') {
          setUser(data.user);
        } else {
          router.push('/');
        }
      })
      .catch(() => {
        router.push('/');
      });
  }, [router]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      localStorage.removeItem('token');
      setUser(null);
      toast.success('با موفقیت خارج شدید');
      router.push('/');
    } catch (error) {
      localStorage.removeItem('token');
      setUser(null);
      router.push('/');
    }
  };

  if (!user) {
    return (
      <div className="container px-4 py-16 text-center">
        <p>در حال بارگذاری...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`fixed right-0 top-0 z-40 h-screen w-56 sm:w-64 bg-gray-900 border-l border-gray-800 transition-transform ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between p-4 border-b border-gray-800">
            <h2 className="text-xl font-bold text-white">
              پنل مدیریت
            </h2>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-white hover:bg-white/10"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <nav className="flex-1 space-y-1 p-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-primary text-white font-semibold shadow-md'
                        : 'text-gray-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-800 space-y-2">
            <div className="text-sm text-gray-300 px-4 py-2">
              {user?.name}
            </div>
            <Link href="/">
              <Button variant="outline" className="w-full bg-gray-800 text-white border-gray-700 hover:bg-gray-700">
                بازگشت به سایت
              </Button>
            </Link>
            <Button 
              variant="outline" 
              className="w-full bg-red-600/20 text-red-400 border-red-700 hover:bg-red-600/30 hover:text-red-300"
              onClick={handleLogout}
            >
              <LogOut className="ml-2 h-4 w-4" />
              خروج
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="md:mr-64">
        {/* Top Bar - Sticky Header */}
        <header className="sticky top-0 z-50 w-full border-b bg-white dark:bg-gray-900 backdrop-blur-md bg-opacity-95 shadow-md">
          <div className="flex h-16 items-center justify-between px-4">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">مدیریت سیستم</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">{children}</main>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}

