'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { closeMobileMenu, openModal, toggleMobileMenu } from '@/store/slices/uiSlice';
import { selectIsAuthenticated, selectUser } from '@/store/slices/authSlice';

export default function Header() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectUser);
  const mobileMenuOpen = useSelector(state => state.ui.mobileMenuOpen);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '/', label: 'الرئيسية' },
    { href: '/about', label: 'من نحن' },
    { href: '/news', label: 'الأخبار' },
    { href: '/events', label: 'الفعاليات' },
    { href: '/gallery', label: 'المعرض' },
    { href: '/contact', label: 'اتصل بنا' },
  ];

  const authLinks = isAuthenticated
    ? [
        { href: user?.role === 'admin' || user?.role === 'superadmin' ? '/admin' : '/dashboard', label: 'لوحة التحكم' },
        { href: '/profile', label: 'الملف الشخصي' },
      ]
    : [
        { href: '/login', label: 'تسجيل الدخول', modal: 'login' },
        { href: '/register', label: 'إنشاء حساب', modal: 'register' },
      ];

  const handleNavClick = (link) => {
    if (link.modal) {
      dispatch(openModal(link.modal));
    }
    dispatch(closeMobileMenu());
  };

  return (
    <header className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white shadow-md' : 'bg-transparent'}`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" dir="rtl">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link href="/" className="flex items-center space-x-3 space-x-reverse" aria-label="جمعية الكشافة - الرئيسية">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <span className="text-xl font-bold text-gray-900 hidden sm:block">جمعية الكشافة</span>
          </Link>

          <div className="hidden lg:flex items-center space-x-8 space-x-reverse">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-600 hover:text-primary-600 font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden lg:flex items-center space-x-4 space-x-reverse">
            {authLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                onClick={(e) => link.modal && (e.preventDefault(), handleNavClick(link))}
                className={link.modal === 'register'
                  ? 'bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors'
                  : 'text-gray-600 hover:text-primary-600 font-medium'
                }
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/donate"
              className="bg-accent-500 text-white px-4 py-2 rounded-lg hover:bg-accent-600 transition-colors"
            >
              تبرع الآن
            </Link>
          </div>

          <button
            className="lg:hidden p-2 text-gray-600 hover:text-primary-600"
            onClick={() => dispatch(toggleMobileMenu())}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-gray-100 animate-slide-down">
            <div className="flex flex-col space-y-4">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-gray-600 hover:text-primary-600 font-medium px-2 py-2"
                  onClick={() => dispatch(closeMobileMenu())}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-4 border-t border-gray-100 flex flex-col space-y-2">
                {authLinks.map(link => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={(e) => link.modal && (e.preventDefault(), handleNavClick(link))}
                    className={link.modal === 'register'
                      ? 'bg-primary-600 text-white px-4 py-2 rounded-lg text-center'
                      : 'text-gray-600 hover:text-primary-600 font-medium px-2 py-2 text-center'
                    }
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/donate"
                  className="bg-accent-500 text-white px-4 py-2 rounded-lg text-center"
                >
                  تبرع الآن
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}