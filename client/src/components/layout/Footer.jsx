'use client';

import Link from 'next/link';
import { useSelector } from 'react-redux';
import { selectPublicSettings } from '@/store/slices/settingsSlice';

export default function Footer() {
  const settings = useSelector(selectPublicSettings);

  const getSetting = (key, fallback) => settings[key] || fallback;

  const footerLinks = {
    association: [
      { href: '/about', label: 'من نحن' },
      { href: '/about#vision', label: 'رؤيتنا ورسالتنا' },
      { href: '/about#team', label: 'فريق العمل' },
      { href: '/about#history', label: 'تاريخ الجمعية' },
    ],
    activities: [
      { href: '/news', label: 'الأخبار' },
      { href: '/events', label: 'الفعاليات' },
      { href: '/gallery', label: 'المعرض' },
      { href: '/programs', label: 'البرامج الكشفية' },
    ],
    support: [
      { href: '/donate', label: 'تبرع الآن' },
      { href: '/volunteer', label: 'تطوع معنا' },
      { href: '/membership', label: 'العضوية' },
      { href: '/contact', label: 'اتصل بنا' },
    ],
    legal: [
      { href: '/privacy', label: 'سياسة الخصوصية' },
      { href: '/terms', label: 'شروط الاستخدام' },
      { href: '/cookies', label: 'سياسة الكوكيز' },
    ],
  };

  const socialLinks = [
    { href: getSetting('social_facebook', '#'), label: 'فيسبوك', icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
    )},
    { href: getSetting('social_twitter', '#'), label: 'تويتر', icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
    )},
    { href: getSetting('social_instagram', '#'), label: 'انستغرام', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
    )},
    { href: getSetting('social_youtube', '#'), label: 'يوتيوب', icon: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
    )},
  ];

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center space-x-3 space-x-reverse mb-6" aria-label="جمعية الكشافة - الرئيسية">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                </svg>
              </div>
              <span className="text-2xl font-bold text-white">جمعية الكشافة</span>
            </Link>
            <p className="text-gray-400 mb-6 leading-relaxed max-w-xs">
              جمعية كشفية رائدة تسعى لبناء جيل واعٍ ومسؤول من خلال البرامج الكشفية المتنوعة والقيم النبيلة.
            </p>
            <div className="flex space-x-4 space-x-reverse">
              {socialLinks.map(social => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:text-primary-400 hover:bg-gray-700 transition-all duration-300"
                  aria-label={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">الجمعية</h3>
            <ul className="space-y-2">
              {footerLinks.association.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">الأنشطة</h3>
            <ul className="space-y-2">
              {footerLinks.activities.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">دعمنا</h3>
            <ul className="space-y-2">
              {footerLinks.support.map(link => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary-400 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <p className="text-gray-500 text-sm">
              © {currentYear} {getSetting('association_name', 'جمعية الكشافة')}. جميع الحقوق محفوظة.
            </p>
            <div className="flex flex-wrap justify-center space-x-6 space-x-reverse text-sm text-gray-500">
              {footerLinks.legal.map(link => (
                <Link key={link.href} href={link.href} className="hover:text-primary-400 transition-colors">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}