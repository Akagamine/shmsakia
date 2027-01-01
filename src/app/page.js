'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFeaturedContent } from '@/store/slices/contentSlice';
import { fetchMemberStats } from '@/store/slices/memberSlice';
import { fetchDonationStats } from '@/store/slices/donationSlice';
import { selectPublicSettings } from '@/store/slices/settingsSlice';
import { setPageLoading } from '@/store/slices/uiSlice';

export default function HomePage() {
  const dispatch = useDispatch();
  const featuredContent = useSelector(state => state.content.featured);
  const memberStats = useSelector(state => state.member.stats);
  const donationStats = useSelector(state => state.donation.stats);
  const settings = useSelector(selectPublicSettings);

  const getSetting = (key, fallback) => settings[key] || fallback;

  useEffect(() => {
    dispatch(setPageLoading(true));
    Promise.all([
      dispatch(fetchFeaturedContent(6)).unwrap(),
      dispatch(fetchMemberStats()).unwrap(),
      dispatch(fetchDonationStats()).unwrap(),
    ]).finally(() => dispatch(setPageLoading(false)));
  }, [dispatch]);

  const heroTitle = getSetting('hero_title', 'نصنع قادة الغد... ونخدم مجتمع اليوم');
  const heroSubtitle = getSetting('hero_subtitle', 'الكشفية الحسنية المغربية – فرع الساقية الحمراء. فضاء تربوي يجمع بين التعلم والمغامرة والعمل التطوعي، لبناء جيل مسؤول وفاعل في مجتمعه.');
  const heroBadge = getSetting('hero_badge', 'الفرع الإقليمي – الساقية الحمراء • منذ 2006');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalMembers = memberStats?.totalMembers ?? 0;
  const totalEvents = memberStats?.totalEvents ?? 0;
  const totalDonations = donationStats?.totalAmount ?? 0;
  const yearsActive = getSetting('years_active', '20');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header / Navbar */}
      <header id="main-navbar" className="sticky top-0 z-50 bg-surface border-b border-outline-variant transition-colors duration-state-change ease-state-change">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="flex items-center justify-between gap-gutter-md py-3">
            {/* Brand Identity */}
            <a href="#hero" className="flex items-center gap-gutter-md shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
              <img src="/images/logo.png" alt="الشعار الرسمي للكشفية الحسنية المغربية – فرع الساقية الحمراء 2006" className="w-12 h-12 md:w-14 md:h-14 object-contain shrink-0" />
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface leading-tight">الكشفية الحسنية المغربية</span>
                <span className="font-label text-label-sm text-primary">فرع الساقية الحمراء • تأسس 2006</span>
              </div>
            </a>

            {/* Desktop Navigation */}
            <nav aria-label="التنقل الرئيسي" className="hidden lg:flex items-center gap-gutter-lg">
              <a href="#hero" className="font-label text-label-lg text-primary border-b-2 border-primary py-1">الرئيسية</a>
              <a href="#about" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">من نحن</a>
              <a href="#units" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">الوحدات الكشفية</a>
              <a href="#activities" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">الأنشطة</a>
              <a href="#news" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">الأخبار</a>
              <a href="#gallery" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">معرض الصور</a>
              <a href="#join" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">انضم إلينا</a>
              <a href="#contact" className="font-label text-label-lg text-on-surface hover:text-primary transition-colors duration-state-change py-1">اتصل بنا</a>
            </nav>

            {/* Actions & Language Switcher */}
            <div className="flex items-center gap-gutter-sm shrink-0">
              <Link href="/register" className="hidden md:inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-2.5 rounded font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-primary-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                انضم إلينا
              </Link>

              {/* Mobile Menu Toggle */}
              <button type="button" aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'} aria-expanded={mobileMenuOpen} aria-controls="mobile-menu" onClick={() => setMobileMenuOpen(prev => !prev)} className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container text-on-surface border border-outline-variant hover:bg-surface-container-high">
                <span className="material-symbols-outlined text-title-md">{mobileMenuOpen ? 'close' : 'menu'}</span>
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          <div id="mobile-menu" className={`lg:hidden border-t border-outline-variant py-gutter-md flex flex-col gap-gutter-sm transition-all duration-200 ${mobileMenuOpen ? 'block' : 'hidden'}`}>
            <a href="#hero" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded bg-surface-container font-label text-label-lg text-primary">الرئيسية</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">من نحن</a>
            <a href="#units" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">الوحدات الكشفية</a>
            <a href="#activities" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">الأنشطة</a>
            <a href="#news" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">الأخبار</a>
            <a href="#gallery" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">معرض الصور</a>
            <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">انضم إلينا</Link>
            <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="px-gutter-md py-2 rounded font-label text-label-lg text-on-surface hover:bg-surface-alt">اتصل بنا</a>
          </div>
        </div>
      </header>

      <main className="flex-1">
      {/* Hero Section */}
      <section id="hero" className="relative bg-primary-deep text-on-primary overflow-hidden">
        <div className="absolute inset-0">
          <img src="/images/image_1.png" alt="كشافة مغاربة بالزي الكشفي الرسمي في نشاط ميداني جماعي" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-on-surface/70" />
        </div>

        <div aria-hidden="true" className="absolute top-8 left-8 text-accent opacity-80 pointer-events-none hidden md:block">
          <svg width="56" height="56" viewBox="0 0 56 56" fill="none" className="animate-scout-star">
            <path d="M28 4L33.8 19.6L50.4 20.3L37.4 30.6L41.8 46.7L28 37.5L14.2 46.7L18.6 30.6L5.6 20.3L22.2 19.6L28 4Z" stroke="currentColor" strokeWidth="2" fill="none" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section-lg md:py-28">
          <div className="max-w-3xl flex flex-col gap-gutter-lg">
            <div className="inline-flex items-center gap-gutter-sm self-start px-3 py-1.5 rounded-sm bg-secondary text-on-secondary">
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">star</span>
              <span className="font-label text-label-md">{heroBadge}</span>
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-primary text-balance">
              {heroTitle}
            </h1>

            <p className="font-body text-body-lg text-on-primary/90 max-w-prose text-pretty">
              {heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
              <Link href="/register" className="inline-flex items-center justify-center gap-gutter-sm bg-accent text-on-accent px-gutter-xl py-3.5 rounded font-label text-label-lg transition-opacity duration-state-change hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                <span className="font-label text-label-lg">انضم إلى أسرتنا الكشفية</span>
              </Link>

              <Link href="/about" className="inline-flex items-center justify-center gap-gutter-sm bg-surface text-on-surface px-gutter-xl py-3.5 rounded font-label text-label-lg transition-colors duration-state-change hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-surface">
                <span className="font-label text-label-lg">اكتشف أنشطتنا</span>
              </Link>
            </div>
          </div>
        </div>

        <div aria-hidden="true" className="relative h-2 w-full bg-secondary flex overflow-hidden">
          <div className="w-1/3 bg-primary" />
          <div className="w-1/3 bg-secondary" />
          <div className="w-1/3 bg-accent" />
        </div>
      </section>

      {/* Stats */}
      <section className="bg-surface py-section-sm border-b border-outline-variant" aria-labelledby="stats-heading">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <h2 id="stats-heading" className="sr-only">إحصائيات الجمعية</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {[
              { icon: 'users', label: 'الأعضاء المسجلون', value: totalMembers.toLocaleString(), suffix: '+' },
              { icon: 'calendar', label: 'الفعاليات السنوية', value: totalEvents.toLocaleString(), suffix: '+' },
              { icon: 'heart', label: 'التبرعات المستلمة', value: (totalDonations / 1000).toFixed(1) + 'K', suffix: '' },
              { icon: 'award', label: 'سنوات العطاء', value: yearsActive, suffix: '' },
            ].map((stat, index) => (
              <div key={index} className="bg-surface-alt rounded-md p-gutter-lg border border-outline-variant text-center">
                <div className="text-display-md-mobile font-display text-primary mb-1">
                  {stat.value}
                  <span className="text-title-lg text-primary">{stat.suffix}</span>
                </div>
                <div className="font-label text-label-md text-on-surface-variant">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="bg-surface py-section-lg border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-secondary">هويتنا ورسالتنا التربوية</span>
                <h2 className="font-headline text-headline-lg text-on-surface">من نحن؟</h2>
              </div>

              <p className="font-body text-body-lg text-on-surface-variant text-pretty">
                يمثل فرع الساقية الحمراء امتداداً محلياً عريقاً لجمعية الكشفية الحسنية المغربية، حيث يواصل منذ تأسيسه سنة 2006 رسالته في تأطير الطفولة والشباب وفق المنهج الكشفي الوطني، عبر برامج ميدانية تجمع بين الانضباط، الإبداع، والانفتاح على قضايا المجتمع المحلي.
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm">
                {['التربية الكشفية', 'تنمية شخصية الأطفال والشباب', 'المواطنة والمسؤولية', 'العمل التطوعي', 'خدمة المجتمع'].map((pillar, i) => (
                  <li key={i} className={`flex items-center gap-gutter-sm p-gutter-md rounded bg-surface-alt border border-outline-variant ${i === 4 ? 'sm:col-span-2' : ''}`}>
                    <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">school</span>
                    <span className="font-label text-label-lg text-on-surface">{pillar}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-md overflow-hidden border border-outline-variant bg-surface-alt">
                <img src="/images/image_2.png" alt="تعاون كشفي بين القادة والأعضاء في ورشة تربوية ميدانية" className="w-full aspect-[4/3] object-cover" />
                <div className="px-gutter-lg py-gutter-md bg-surface-alt border-t border-outline-variant flex items-center justify-between gap-gutter-md">
                  <span className="font-body text-body-sm text-on-surface-variant">التعلم بالممارسة والعمل الجماعي داخل الفوج</span>
                  <span className="font-mono text-mono-sm text-primary shrink-0">SHM • 2006</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Content */}
      <section className="bg-surface-alt py-section-lg border-b border-outline-variant" aria-labelledby="featured-heading">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-xl">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span className="font-label text-label-md text-primary">آخر المستجدات</span>
              <h2 id="featured-heading" className="font-headline text-headline-lg text-on-surface">أحدث الأخبار والفعاليات</h2>
              <p className="font-body text-body-md text-on-surface-variant text-pretty">تابع أحدث مستجدات الجمعية وأنشطتها الكشفية</p>
            </div>
            <div className="flex gap-gutter-sm">
              <Link href="/news" className="font-label text-label-lg text-primary hover:text-primary-deep transition-colors">جميع الأخبار</Link>
              <Link href="/events" className="inline-flex items-center justify-center gap-gutter-sm bg-primary text-on-primary px-gutter-lg py-2.5 rounded font-label text-label-lg transition-colors hover:bg-primary-deep">الفعاليات القادمة</Link>
            </div>
          </div>

          {featuredContent?.filter(item => item.type === 'news' || item.type === 'event').length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {featuredContent?.filter(item => item.type === 'news' || item.type === 'event').map((item, index) => (
                <article key={item._id} className="bg-surface border border-outline-variant rounded-md overflow-hidden flex flex-col justify-between h-full transition-colors duration-state-change hover:border-primary">
                  {item.image && (
                    <Link href={`/${item.type === 'event' ? 'events' : 'news'}/${item.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-surface-container">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                      <div className="absolute top-gutter-sm right-gutter-sm">
                        <span className={`px-gutter-sm py-1 rounded-sm text-label-sm font-label ${item.type === 'event' ? 'bg-primary-container text-on-primary-container' : 'bg-secondary-container text-on-secondary-container'}`}>
                          {item.type === 'event' ? 'فعالية' : 'خبر'}
                        </span>
                      </div>
                    </Link>
                  )}
                  <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1">
                    <div className="flex items-center gap-gutter-sm text-body-sm text-on-surface-variant">
                      <time dateTime={item.publishedAt}>{new Date(item.publishedAt).toLocaleDateString('ar-SA')}</time>
                      {item.author && <span>• {item.author.name}</span>}
                    </div>
                    <h3 className="font-title text-title-lg text-on-surface line-clamp-2 hover:text-primary transition-colors">
                      <Link href={`/${item.type === 'event' ? 'events' : 'news'}/${item.slug}`}>{item.title}</Link>
                    </h3>
                    <p className="font-body text-body-md text-on-surface-variant line-clamp-3 flex-1">{item.excerpt || item.content?.substring(0, 150)}...</p>
                    <Link href={`/${item.type === 'event' ? 'events' : 'news'}/${item.slug}`} className="inline-flex items-center font-label text-label-lg text-primary hover:text-primary-deep">
                      اقرأ المزيد
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-section-sm bg-surface rounded-md border border-outline-variant">
              <h3 className="font-title text-title-lg text-on-surface mb-gutter-sm">لا يوجد محتوى حالياً</h3>
              <p className="font-body text-body-md text-on-surface-variant">سيظهر أحدث الأخبار والفعاليات هنا عند إضافتها</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary-deep text-on-primary py-section-lg" aria-labelledby="cta-heading">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin text-center flex flex-col gap-gutter-lg items-center">
          <h2 id="cta-heading" className="font-headline text-headline-lg text-on-primary">كن جزءاً من رحلتنا</h2>
          <p className="font-body text-body-lg text-on-primary/90 max-w-2xl">
            انضم لآلاف الكشافة والكشافات في بناء مستقبل أفضل. سجل الآن وابدأ مغامرتك الكشفية
          </p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-md">
            <Link href="/register" className="inline-flex items-center justify-center gap-gutter-sm bg-accent text-on-accent px-gutter-xl py-3.5 rounded font-label text-label-lg transition-opacity hover:opacity-90">
              سجل عضويتك الآن
            </Link>
            <Link href="/donate" className="inline-flex items-center justify-center gap-gutter-sm bg-surface/10 text-on-primary px-gutter-xl py-3.5 rounded font-label text-label-lg border border-on-primary/20 transition-colors hover:bg-surface/20">
              دعم الجمعية
            </Link>
          </div>
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-surface-alt text-on-surface border-t border-outline-variant pt-section-sm pb-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-gutter-xl pb-gutter-xl border-b border-outline-variant">
            {/* Branch Identity */}
            <div className="lg:col-span-4 flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <img src="/images/logo.png" alt="شعار الكشفية الحسنية المغربية – فرع الساقية الحمراء 2006" className="w-16 h-16 object-contain shrink-0" />
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">الكشفية الحسنية المغربية</span>
                  <span className="font-label text-label-md text-primary">فرع الساقية الحمراء • 2006</span>
                </div>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                فرع محلي تابع لجمعية الكشفية الحسنية المغربية، يُعنى بالتربية الكشفية، تنمية قدرات الناشئة والشباب، وخدمة المجتمع بروح المواطنة والتطوع.
              </p>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface mb-gutter-xs">روابط سريعة</h3>
              <a href="#about" className="font-body text-body-sm text-on-surface-variant hover:text-primary">من نحن</a>
              <a href="#units" className="font-body text-body-sm text-on-surface-variant hover:text-primary">الوحدات الكشفية</a>
              <a href="#activities" className="font-body text-body-sm text-on-surface-variant hover:text-primary">الأنشطة والمبادرات</a>
              <a href="#news" className="font-body text-body-sm text-on-surface-variant hover:text-primary">الأخبار والبلاغات</a>
              <a href="#gallery" className="font-body text-body-sm text-on-surface-variant hover:text-primary">معرض الصور</a>
            </div>

            {/* Official Contact */}
            <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface mb-gutter-xs">معلومات التواصل</h3>
              <div className="flex items-start gap-gutter-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">mail</span>
                <span className="font-body text-body-sm">shm.sakia.hamra@gmail.com</span>
              </div>
              <div className="flex items-center gap-gutter-sm text-on-surface-variant">
                <span className="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">call</span>
                <span className="font-body text-body-sm">{getSetting('contact_phone', 'لا يوجد رقم هاتف متاح')}</span>
              </div>
            </div>

            {/* National Association & Social Media */}
            <div className="lg:col-span-2 flex flex-col gap-gutter-sm">
              <h3 className="font-title text-title-md text-on-surface mb-gutter-xs">الجمعية الوطنية</h3>
              <a href="https://shm.ma" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary hover:text-primary-deep">
                <span>الموقع الرسمي shm.ma</span>
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">open_in_new</span>
              </a>
              {settings.contact_facebook && (
                <a href={settings.contact_facebook} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary hover:text-primary-deep">
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">logo_facebook</span>
                  <span>فيسبوك</span>
                </a>
              )}
              {settings.contact_instagram && (
                <a href={settings.contact_instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-primary hover:text-primary-deep">
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">logo_instagram</span>
                  <span>إنستغرام</span>
                </a>
              )}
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