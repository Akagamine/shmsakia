'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { register as registerUser, clearError } from '@/store/slices/authSlice';
import { FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff, FiUserPlus, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAuthenticated, user, loading, error } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [regSuccess, setRegSuccess] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    register: registerField,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      roleInterest: 'member',
      agreeTerms: false,
    },
  });

  const password = watch('password');

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      setRegSuccess(true);
      const timer = setTimeout(() => {
        router.push('/dashboard');
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, user, router]);

  const onSubmit = async (data) => {
    dispatch(clearError());
    dispatch(
      registerUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        roleInterest: data.roleInterest,
      })
    );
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
          className="max-w-lg w-full space-y-6 bg-surface p-gutter-xl rounded-md shadow-md border border-outline-variant"
        >
          <div className="text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-secondary-container flex items-center justify-center mb-gutter-md text-secondary shadow-inner">
              <FiUserPlus className="w-10 h-10" />
            </div>
            <h2 className="font-headline text-headline-lg text-on-surface tracking-tight">إنشاء حساب جديد</h2>
            <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">
              انضم إلى أسرة الحركة الكشفية واستفد من جميع خدمات المنصة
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

          {regSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-green-50 border-r-4 border-green-500 p-4 rounded-md flex items-center gap-gutter-sm"
            >
              <FiCheckCircle className="text-green-500 text-xl flex-shrink-0" />
              <p className="font-body text-body-sm text-green-700 font-medium">
                تم إنشاء الحساب بنجاح! جاري التوجيه للوحة التحكم...
              </p>
            </motion.div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div>
              <label className="block font-label text-label-md text-on-surface-variant mb-gutter-xs">
                الاسم الكامل <span className="text-red-500">*</span>
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-on-surface-variant">
                  <FiUser />
                </div>
                <input
                  {...registerField('name', {
                    required: 'الاسم الكامل مطلوب',
                    minLength: { value: 3, message: 'الاسم يجب أن يحتوي على 3 أحرف على الأقل' },
                  })}
                  type="text"
                  className={`block w-full pr-10 pl-3 py-3 border ${
                    errors.name ? 'border-red-300 focus:ring-red-500' : 'border-outline-variant focus:ring-primary'
                  } rounded-md shadow-sm text-right text-sm focus:outline-none transition-colors bg-surface text-on-surface`}
                  placeholder="محمد أحمد الكشفي"
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-gutter-xs">
                  البريد الإلكتروني <span className="text-red-500">*</span>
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
                        message: 'بريد غير سارٍ',
                      },
                    })}
                    type="email"
                    dir="ltr"
                    className={`block w-full pr-10 pl-3 py-3 border ${
                      errors.email ? 'border-red-300' : 'border-outline-variant'
                    } rounded-md shadow-sm text-right text-sm focus:ring-primary focus:outline-none bg-surface text-on-surface`}
                    placeholder="name@domain.com"
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-gutter-xs">
                  رقم الهاتف <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-on-surface-variant">
                    <FiPhone />
                  </div>
                  <input
                    {...registerField('phone', {
                      required: 'رقم الهاتف مطلوب',
                      pattern: {
                        value: /^[0-9+\s-]{8,15}$/,
                        message: 'رقم هاتف غير صحيح',
                      },
                    })}
                    type="tel"
                    dir="ltr"
                    className={`block w-full pr-10 pl-3 py-3 border ${
                      errors.phone ? 'border-red-300' : 'border-outline-variant'
                    } rounded-md shadow-sm text-right text-sm focus:ring-primary focus:outline-none bg-surface text-on-surface`}
                    placeholder="0501234567"
                  />
                </div>
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
              </div>
            </div>

            <div>
              <label className="block font-label text-label-md text-on-surface-variant mb-gutter-xs">
                نوع العضوية / الاهتمام
              </label>
              <select
                {...registerField('roleInterest')}
                className="block w-full px-4 py-3 border border-outline-variant rounded-md shadow-sm bg-surface text-on-surface text-sm focus:ring-primary focus:border-primary focus:outline-none"
              >
                <option value="member">عضو كشفي / قائد</option>
                <option value="guardian">ولي أمر كشفي</option>
                <option value="volunteer">متطوع</option>
                <option value="supporter">داعم / محب للكشافة</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-gutter-xs">
                  كلمة المرور <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-on-surface-variant">
                    <FiLock />
                  </div>
                  <input
                    {...registerField('password', {
                      required: 'كلمة المرور مطلوبة',
                      minLength: { value: 6, message: 'أقصر طول 6 أحرف' },
                    })}
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    className={`block w-full pr-10 pl-9 py-3 border ${
                      errors.password ? 'border-red-300' : 'border-outline-variant'
                    } rounded-md shadow-sm text-right text-sm focus:ring-primary focus:outline-none bg-surface text-on-surface`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-on-surface-variant hover:text-on-surface"
                  >
                    {showPassword ? <FiEyeOff className="text-xs" /> : <FiEye className="text-xs" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block font-label text-label-md text-on-surface-variant mb-gutter-xs">
                  تأكيد كلمة المرور <span className="text-red-500">*</span>
                </label>
                <div className="relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-on-surface-variant">
                    <FiLock />
                  </div>
                  <input
                    {...registerField('confirmPassword', {
                      required: 'تأكيد كلمة المرور مطلوب',
                      validate: (val) => val === password || 'كلمتا المرور غير متطابقتين',
                    })}
                    type={showConfirmPassword ? 'text' : 'password'}
                    dir="ltr"
                    className={`block w-full pr-10 pl-9 py-3 border ${
                      errors.confirmPassword ? 'border-red-300' : 'border-outline-variant'
                    } rounded-md shadow-sm text-right text-sm focus:ring-primary focus:outline-none bg-surface text-on-surface`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-on-surface-variant hover:text-on-surface"
                  >
                    {showConfirmPassword ? <FiEyeOff className="text-xs" /> : <FiEye className="text-xs" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="flex items-start cursor-pointer">
                <input
                  {...registerField('agreeTerms', {
                    required: 'يجب الموافقة على الشروط والأحكام وميثاق الشرف الكشفي',
                  })}
                  type="checkbox"
                  className="h-4 w-4 text-primary focus:ring-primary border-outline-variant rounded mt-1"
                />
                <span className="mr-2 text-xs text-on-surface-variant leading-relaxed">
                  أوافق على{' '}
                  <Link href="/about" className="text-primary underline">
                    الشروط والأحكام
                  </Link>{' '}
                  وميثاق الشرف الكشفي وسياسة الخصوصية الخاصة بالجمعية.
                </span>
              </label>
              {errors.agreeTerms && (
                <p className="mt-1 text-xs text-red-600">{errors.agreeTerms.message}</p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-gutter-sm py-3.5 px-4 border border-transparent rounded-md shadow-md font-label text-label-lg text-on-primary bg-secondary hover:bg-primary-deep focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:-translate-y-0.5"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <FiUserPlus className="text-lg" />
                    <span>إنشاء الحساب</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="text-center pt-4 border-t border-outline-variant">
            <p className="font-body text-body-sm text-on-surface-variant">
              لديك حساب بالفعل؟{' '}
              <Link
                href="/login"
                className="font-semibold text-primary hover:text-primary-deep transition-colors"
              >
                تسجيل الدخول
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