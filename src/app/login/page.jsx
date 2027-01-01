'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { login, clearError } from '@/store/slices/authSlice';
import { FiMail, FiLock, FiEye, FiEyeOff, FiLogIn, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAuthenticated, user, loading, error } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      setLoginSuccess(true);
      const timer = setTimeout(() => {
        if (user.role === 'admin' || user.role === 'superadmin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, user, router]);

  const onSubmit = async (data) => {
    dispatch(clearError());
    dispatch(login({ email: data.email, password: data.password }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      {/* Header / Navbar */}
      <header id="main-navbar" className="sticky top-0 z-50 bg-surface border-b border-outline-variant transition-colors duration-state-change ease-state-change">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="flex items-center justify-between gap-gutter-md py-3">
            <a href="/" className="flex items-center gap-gutter-md shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
              <img src="/images/logo.png" alt="الشعار الرسمي للكشفية الحسنية المغربية" className="w-12 h-12 md:w-14 md:h-14 object-contain shrink-0" />
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface leading-tight">الكشفية الحسنية المغربية</span>
                <span className="font-label text-label-sm text-primary">فرع الساقية الحمراء • تأسس 2006</span>
              </div>
            </a>

            <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-gutter-lg">
              <Link href="/" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">الرئيسية</Link>
              <Link href="/about" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">من نحن</Link>
              <Link href="/units" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">الوحدات الكشفية</Link>
              <Link href="/activities" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">الأنشطة</Link>
              <Link href="/news" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">الأخبار</Link>
              <Link href="/gallery" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">معرض الصور</Link>
              <Link href="/contact" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">اتصل بنا</Link>
            </nav>

            <div className="flex items-center gap-gutter-sm shrink-0">
              <Link href="/register" className="hidden md:inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                انضم إلينا
              </Link>

              <button type="button" aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu" onClick={() => setMobileMenuOpen(prev => !prev)} className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container text-on-surface border border-outline-variant hover:bg-surface-container-high">
                <span className="material-symbols-outlined text-title-md">{mobileMenuOpen ? 'close' : 'menu'}</span>
              </button>
            </div>
          </div>

          <div id="mobile-menu" className={`lg:hidden border-t border-outline-variant py-gutter-md flex flex-col gap-gutter-sm transition-all duration-200 ${mobileMenuOpen ? 'block' : 'hidden'}`}>
            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded bg-surface-container font-label text-label-lg text-primary">الرئيسية</Link>
            <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">من نحن</Link>
            <Link href="/units" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">الوحدات الكشفية</Link>
            <Link href="/activities" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">الأنشطة</Link>
            <Link href="/news" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">الأخبار</Link>
            <Link href="/gallery" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">معرض الصور</Link>
            <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">انضم إلينا</Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">اتصل بنا</Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center py-section-lg px-gutter-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full space-y-8 bg-surface p-gutter-xl rounded-md shadow-md border border-outline-variant"
        >
          <div className="text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-primary-container flex items-center justify-center mb-gutter-md text-primary shadow-inner">
              <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
            </div>
            <h2 className="font-headline text-headline-lg text-on-surface tracking-tight">تسجيل الدخول</h2>
            <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">
              أهلاً بك مجدداً في منصة الجمعية الكشفية
            </p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-red-50 border-r-4 border-red-500 p-4 rounded-md flex items-center gap-gutter-sm"
            >
              <FiAlertCircle className="text-red-500 text-xl flex-shrink-0" />
              <p className="font-body text-body-sm text-red-700 font-medium">{error}</p>
            </motion.div>
          )}

          {loginSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-green-50 border-r-4 border-green-500 p-4 rounded-md flex items-center gap-gutter-sm"
            >
              <FiCheckCircle className="text-green-500 text-xl flex-shrink-0" />
              <p className="font-body text-body-sm text-green-700 font-medium">
                تم تسجيل الدخول بنجاح! جاري التوجيه...
              </p>
            </motion.div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-gutter-xs">
                  البريد الإلكتروني
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-on-surface-variant">
                    <FiMail />
                  </div>
                  <input
                    {...registerField('email', {
                      required: 'البريد الإلكتروني مطلوب',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'بريد إلكتروني غير سارٍ',
                      },
                    })}
                    type="email"
                    dir="ltr"
                    className={`block w-full pr-10 pl-3 py-3 border ${
                      errors.email ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-outline-variant focus:ring-primary focus:border-primary'
                    } rounded-md shadow-sm text-right placeholder-on-surface-variant/60 text-sm focus:outline-none transition-colors bg-surface text-on-surface`}
                    placeholder="name@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-gutter-xs">
                  كلمة المرور
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-on-surface-variant">
                    <FiLock />
                  </div>
                  <input
                    {...registerField('password', {
                      required: 'كلمة المرور مطلوبة',
                      minLength: { value: 6, message: 'كلمة المرور يجب أن لا تقل عن 6 أحرف' },
                    })}
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    className={`block w-full pr-10 pl-10 py-3 border ${
                      errors.password ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : 'border-outline-variant focus:ring-primary focus:border-primary'
                    } rounded-md shadow-sm text-right placeholder-on-surface-variant/60 text-sm focus:outline-none transition-colors bg-surface text-on-surface`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 left-0 pl-3 flex items-center text-on-surface-variant hover:text-on-surface focus:outline-none"
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center cursor-pointer">
                <input
                  {...registerField('rememberMe')}
                  type="checkbox"
                  className="h-4 w-4 text-primary focus:ring-primary border-outline-variant rounded"
                />
                <span className="mr-2 text-on-surface-variant">تذكرني</span>
              </label>

              <Link
                href="/contact"
                className="font-medium text-primary hover:text-primary-deep transition-colors"
              >
                نسيت كلمة المرور؟
              </Link>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-gutter-sm py-3.5 px-4 border border-transparent rounded-md shadow-md font-label text-label-lg text-on-primary bg-primary hover:bg-primary-deep focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:-translate-y-0.5"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <FiLogIn className="text-lg" />
                    <span>تسجيل الدخول</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="text-center pt-4 border-t border-outline-variant">
            <p className="font-body text-body-sm text-on-surface-variant">
              ليس لديك حساب بعد؟{' '}
              <Link
                href="/register"
                className="font-semibold text-secondary hover:text-primary transition-colors"
              >
                إنشاء حساب جديد
              </Link>
            </p>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-surface-alt text-on-surface border-t border-outline-variant pt-section-sm pb-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter-xl pb-gutter-xl border-b border-outline-variant">
            <div className="lg:col-span-4 flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <img src="/images/logo.png" alt="شعار الكشفية الحسنية المغربية" className="w-16 h-16 object-contain shrink-0" />
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">الكشفية الحسنية المغربية</span>
                  <span className="font-label text-label-md text-primary">فرع الساقية الحمراء • 2006</span>
                </div>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                فرع محلي تابع لجمعية الكشفية الحسنية المغربية، يُعنى بالتربية الكشفية، تنمية قدرات الناشئة والشباب، وخدمة المجتمع بروح المواطنة والتطوع.
              </p>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface mb-gutter-xs">روابط سريعة</h3>
              <Link href="/" className="font-body text-body-sm text-on-surface-variant hover:text-primary">الرئيسية</Link>
              <Link href="/about" className="font-body text-body-sm text-on-surface-variant hover:text-primary">من نحن</Link>
              <Link href="/activities" className="font-body text-body-sm text-on-surface-variant hover:text-primary">الأنشطة والمبادرات</Link>
              <Link href="/news" className="font-body text-body-sm text-on-surface-variant hover:text-primary">الأخبار والبلاغات</Link>
              <Link href="/gallery" className="font-body text-body-sm text-on-surface-variant hover:text-primary">معرض الصور</Link>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface mb-gutter-xs">معلومات التواصل</h3>
              <div className="flex items-start gap-gutter-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">mail</span>
                <span className="font-body text-body-sm">shm.sakia.hamra@gmail.com</span>
              </div>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface mb-gutter-xs">الجمعية الوطنية</h3>
              <a href="https://shm.ma" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary hover:text-primary-deep">
                <span>الموقع الرسمي shm.ma</span>
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">open_in_new</span>
              </a>
            </div>
          </div>

          <div className="pt-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-on-surface-variant">
            <p className="font-body text-body-sm">
              © 2026 الكشفية الحسنية المغربية – فرع الساقية الحمراء. جميع الحقوق محفوظة.
            </p>
            <span className="font-label text-label-sm">مهيأ لدعم العربية والفرنسية مستقبلاً</span>
          </div>
        </div>
      </footer>
    </div>
  );
}