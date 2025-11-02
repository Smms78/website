'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Search, ShoppingCart, User, Menu, X, LogOut, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import toast from 'react-hot-toast';
import { useCart } from '@/contexts/CartContext';

export default function Header() {
  const pathname = usePathname();
  
  // Hide header in admin panel
  if (pathname?.startsWith('/admin')) {
    return null;
  }
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const { getCartCount } = useCart();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    // Function to check user
    const checkUser = () => {
      const token = localStorage.getItem('token');
      if (token) {
        // Fetch user data
        fetch('/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              setUser(data.user);
            } else {
              setUser(null);
            }
          })
          .catch(() => {
            setUser(null);
          });
      } else {
        setUser(null);
      }
    };

    // Check on mount
    checkUser();

    // Check periodically (every 2 seconds) or listen to storage changes
    const interval = setInterval(checkUser, 2000);

    // Listen to storage changes (when user logs in/out in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token') {
        checkUser();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Update cart count
  useEffect(() => {
    setCartCount(getCartCount());
    
    const handleCartUpdate = () => {
      setCartCount(getCartCount());
    };
    
    window.addEventListener('cartUpdated', handleCartUpdate);
    return () => window.removeEventListener('cartUpdated', handleCartUpdate);
  }, [getCartCount]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Call logout API
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Clear local storage
      localStorage.removeItem('token');
      
      // Clear user state
      setUser(null);
      
      toast.success('با موفقیت خارج شدید');
      router.push('/');
    } catch (error) {
      // Even if API fails, clear local storage
      localStorage.removeItem('token');
      setUser(null);
      router.push('/');
    }
  };

  return (
    <>
      {/* Top Bar - Modern Style */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white py-2 sm:py-2.5 text-xs w-full relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 animate-gradient bg-[length:200%_100%]"></div>
        <div className="container px-2 sm:px-4 flex items-center justify-between w-full max-w-full overflow-x-auto relative z-10">
          <div className="flex items-center gap-2 sm:gap-4 whitespace-nowrap">
            <Link href="/" className="hover:text-secondary transition-all duration-300 hover:scale-105 flex items-center gap-1">
              <span className="hidden sm:inline font-medium">🎁 فروشگاه اینترنتی Premufy</span>
              <span className="sm:hidden font-medium">🎁 Premufy</span>
            </Link>
            <span className="hidden lg:inline text-gray-400">|</span>
            <span className="hidden lg:inline bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-semibold animate-pulse-glow">
              فروش ویژه
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 text-xs whitespace-nowrap">
            <Link href="/dashboard" className="hover:text-secondary transition-all duration-300 hover:underline hidden lg:inline">
              💬 سوالی دارید؟
            </Link>
            {user && (
              <>
                <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className="hover:text-secondary transition-all duration-300 hover:scale-105 text-xs font-medium">
                  <span className="hidden sm:inline">👤 {user.name || user.phone}</span>
                  <span className="sm:hidden">👤 حساب</span>
                </Link>
                {user.role === 'admin' && (
                  <Link href="/admin" className="hover:text-secondary transition-all duration-300 hover:underline text-xs hidden sm:inline font-medium">
                    ⚙️ پنل مدیریت
                  </Link>
                )}
                <button onClick={handleLogout} className="hover:text-red-400 transition-all duration-300 hover:scale-105 text-xs font-medium">
                  خروج
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Header - Modern with Glassmorphism */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur-md shadow-lg shadow-gray-200/50">
        <div className="container px-2 sm:px-4 py-3 sm:py-4 w-full max-w-full">
          <div className="flex items-center gap-2 sm:gap-4 w-full">
            {/* Logo - Enhanced */}
            <Link href="/" className="flex items-center space-x-2 space-x-reverse flex-shrink-0 group">
              <div className="bg-gradient-to-br from-primary via-primary to-secondary p-2 sm:p-2.5 rounded-xl shadow-lg group-hover:shadow-xl group-hover:scale-110 transition-all duration-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <span className="text-base sm:text-xl font-bold text-white relative z-10">P</span>
              </div>
              <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent hidden sm:block group-hover:scale-105 transition-transform duration-300">
                Premufy
              </span>
            </Link>

            {/* Location Selector - Enhanced */}
            <div className="hidden xl:flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl cursor-pointer hover:from-primary/10 hover:to-secondary/10 transition-all duration-300 group border border-gray-200 hover:border-primary/30">
              <MapPin className="h-4 w-4 text-primary group-hover:text-secondary transition-colors duration-300" />
              <span className="text-sm text-gray-700 group-hover:text-gray-900 font-medium">تهران، میدان آزادی</span>
            </div>

            {/* Search Bar - Enhanced */}
            <div className="flex-1 min-w-0 max-w-2xl">
              <div className="relative w-full group">
                <Search className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-primary h-4 w-4 sm:h-5 sm:w-5 z-10 transition-colors duration-300" />
                <Input
                  type="text"
                  placeholder="جستجو در هزاران محصول..."
                  className="w-full pr-10 sm:pr-12 h-11 sm:h-12 text-sm sm:text-base bg-gradient-to-r from-gray-50 to-gray-100 border-0 focus:bg-white focus:ring-2 focus:ring-primary focus:shadow-lg shadow-gray-200 rounded-xl transition-all duration-300 hover:shadow-md"
                />
              </div>
            </div>

            {/* Actions - Enhanced */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link href="/cart" className="relative group">
                <Button variant="ghost" size="icon" className="relative h-11 w-11 sm:h-12 sm:w-12 rounded-xl hover:bg-primary/10 transition-all duration-300 group-hover:scale-110">
                  <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6 text-gray-700 group-hover:text-primary transition-colors duration-300" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-gradient-to-r from-primary to-secondary text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold shadow-lg animate-pulse-glow border-2 border-white">
                      {cartCount > 99 ? '99+' : cartCount}
                    </span>
                  )}
                </Button>
              </Link>

              {user ? (
                <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className="group">
                  <Button variant="ghost" size="icon" className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl hover:bg-secondary/10 transition-all duration-300 group-hover:scale-110" title={user.name}>
                    <User className="h-5 w-5 sm:h-6 sm:w-6 text-gray-700 group-hover:text-secondary transition-colors duration-300" />
                  </Button>
                </Link>
              ) : (
                <Link href="/auth/login">
                  <Button className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 h-11 sm:h-12 px-4 sm:px-7 text-sm sm:text-base font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 text-white">
                    <span className="hidden sm:inline">ورود / ثبت‌نام</span>
                    <span className="sm:hidden">ورود</span>
                  </Button>
                </Link>
              )}

              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden h-10 w-10"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="sm:hidden border-t bg-white">
            <div className="container px-4 py-4 space-y-3">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="جستجو..."
                  className="pr-10 w-full h-10"
                />
              </div>
              <div className="flex items-center gap-2 border-t pt-3">
                <MapPin className="h-4 w-4 text-gray-600" />
                <span className="text-sm text-gray-700">تهران، میدان آزادی</span>
              </div>
              {user && (
                <div className="pt-3 border-t space-y-2">
                  <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className="block py-2 text-gray-700 hover:text-primary">
                    {user.name || user.phone}
                  </Link>
                  {user.role === 'admin' && (
                    <Link href="/admin" className="block py-2 text-gray-700 hover:text-primary">
                      پنل مدیریت
                    </Link>
                  )}
                  <button onClick={handleLogout} className="block py-2 w-full text-right text-gray-700 hover:text-primary">
                    خروج
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
