import Link from 'next/link';
import { Facebook, Instagram, Twitter, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-t border-gray-700 mt-auto w-full overflow-x-hidden relative">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl"></div>
      
      <div className="container px-3 sm:px-4 py-8 sm:py-12 md:py-16 w-full max-w-full relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 md:gap-12">
          {/* About */}
          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-white mb-4 flex items-center gap-2">
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">درباره Premufy</span>
            </h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              فروشگاه آنلاین با بهترین قیمت و کیفیت 🎯
              <br />
              تجربه خرید آسان و سریع در Premufy
            </p>
            <div className="flex items-center gap-2 pt-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">P</span>
              </div>
              <span className="text-white font-bold text-lg">Premufy</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-white mb-4">🔗 دسترسی سریع</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/about" className="text-gray-300 hover:text-primary transition-colors duration-300 hover:translate-x-[-4px] inline-block">
                  → درباره ما
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-300 hover:text-primary transition-colors duration-300 hover:translate-x-[-4px] inline-block">
                  → تماس با ما
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-gray-300 hover:text-primary transition-colors duration-300 hover:translate-x-[-4px] inline-block">
                  → وبلاگ
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-gray-300 hover:text-primary transition-colors duration-300 hover:translate-x-[-4px] inline-block">
                  → محصولات
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-white mb-4">💬 خدمات مشتریان</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/faq" className="text-gray-300 hover:text-secondary transition-colors duration-300 hover:translate-x-[-4px] inline-block">
                  → سوالات متداول
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-gray-300 hover:text-secondary transition-colors duration-300 hover:translate-x-[-4px] inline-block">
                  → قوانین و مقررات
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-gray-300 hover:text-secondary transition-colors duration-300 hover:translate-x-[-4px] inline-block">
                  → حساب کاربری
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-white mb-4">📱 شبکه‌های اجتماعی</h3>
            <p className="text-gray-300 text-sm mb-4">
              ما را در شبکه‌های اجتماعی دنبال کنید
            </p>
            <div className="flex gap-3">
              <Link href="#" className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl flex items-center justify-center text-white hover:scale-110 hover:shadow-lg transition-all duration-300 hover:rotate-6">
                <Instagram className="h-6 w-6" />
              </Link>
              <Link href="#" className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center text-white hover:scale-110 hover:shadow-lg transition-all duration-300 hover:rotate-6">
                <Facebook className="h-6 w-6" />
              </Link>
              <Link href="#" className="w-12 h-12 bg-gradient-to-br from-sky-400 to-sky-600 rounded-xl flex items-center justify-center text-white hover:scale-110 hover:shadow-lg transition-all duration-300 hover:rotate-6">
                <Twitter className="h-6 w-6" />
              </Link>
              <Link href="#" className="w-12 h-12 bg-gradient-to-br from-gray-600 to-gray-700 rounded-xl flex items-center justify-center text-white hover:scale-110 hover:shadow-lg transition-all duration-300 hover:rotate-6">
                <Mail className="h-6 w-6" />
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-12 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © {new Date().getFullYear()} <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent font-bold">Premufy</span>. تمامی حقوق محفوظ است. 🛡️
          </p>
          <p className="text-gray-500 text-xs mt-2">
            طراحی و توسعه با ❤️ در ایران
          </p>
        </div>
      </div>
    </footer>
  );
}

