'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContentBySlug } from '@/store/slices/contentSlice';
import { setPageLoading } from '@/store/slices/uiSlice';

export default function EventDetailPage() {
  const params = useParams();
  const slug = params.slug;
  const dispatch = useDispatch();
  const { currentItem, loading } = useSelector(state => state.content);
  const [isRegistered, setIsRegistered] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  useEffect(() => {
    dispatch(setPageLoading(true));
    dispatch(fetchContentBySlug(slug)).finally(() => dispatch(setPageLoading(false)));
  }, [dispatch, slug]);

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return {
      day: date.toLocaleDateString('ar-SA', { day: '2-digit' }),
      month: date.toLocaleDateString('ar-SA', { month: 'short' }),
      weekday: date.toLocaleDateString('ar-SA', { weekday: 'long' }),
      full: date.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      time: date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
    };
  };

  const getEventStatus = (event) => {
    if (!event.startDate) return { label: 'قيد التحديد', color: 'bg-gray-100 text-gray-700' };
    const now = new Date();
    const start = new Date(event.startDate);
    const end = event.endDate ? new Date(event.endDate) : null;

    if (end && now > end) return { label: 'منتهية', color: 'bg-gray-100 text-gray-700' };
    if (now > start && (!end || now < end)) return { label: 'جارية الآن', color: 'bg-green-100 text-green-700' };
    return { label: 'قادمة', color: 'bg-primary-100 text-primary-700' };
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <section className="bg-gradient-to-br from-primary-900 via-primary-700 to-secondary-800 text-white py-12 lg:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-pulse">
            <div className="h-8 bg-white/20 w-3/4 mx-auto rounded mb-4" />
            <div className="h-4 bg-white/20 w-1/2 mx-auto rounded" />
          </div>
        </section>
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
            <div className="grid lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3">
                <div className="h-80 lg:h-96 rounded-2xl bg-gray-200 mb-8" />
                <div className="space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-6 bg-gray-200 rounded w-full" />
                  <div className="h-6 bg-gray-200 rounded w-5/6" />
                </div>
              </div>
              <div className="lg:col-span-1">
                <div className="h-64 bg-gray-50 rounded-2xl" />
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!currentItem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center px-4">
          <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">الفعالية غير موجودة</h2>
          <p className="text-gray-600 mb-6">الفعالية التي تبحث عنها غير موجودة أو تم إلغاؤها</p>
          <Link href="/events" className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"><svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg> العودة للفعاليات</Link>
        </div>
      </div>
    );
  }

  const event = currentItem;
  const startDateInfo = formatDate(event.startDate);
  const endDateInfo = event.endDate ? formatDate(event.endDate) : null;
  const status = getEventStatus(event);

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-primary-900 via-primary-700 to-secondary-800 text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium">{status.label}</span>
              {event.featured && <span className="bg-accent-500 text-white px-3 py-1 rounded-full text-sm font-medium">مميز</span>}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-tight">{event.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-gray-200 text-sm">
              {startDateInfo && (
                <span className="flex items-center">
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  {startDateInfo.full} {endDateInfo ? ` - ${endDateInfo.full}` : ''}
                </span>
              )}
              {event.location && (
                <span className="flex items-center">
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  {event.location}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            <article className="lg:col-span-3">
              {event.image && (
                <div className="relative h-80 lg:h-96 rounded-2xl overflow-hidden mb-8">
                  <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="prose prose-lg prose-arabic max-w-none">
                <div className="text-gray-600 mb-8 leading-relaxed">
                  {event.excerpt && <p className="text-xl font-medium text-gray-700 border-r-4 border-primary-500 pr-4 mb-6">{event.excerpt}</p>}
                  <div dangerouslySetInnerHTML={{ __html: event.content }} />
                </div>

                {event.tags && event.tags.length > 0 && (
                  <div className="mt-10 pt-6 border-t border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-3">الوسوم</h3>
                    <div className="flex flex-wrap gap-2">
                      {event.tags.map((tag, index) => (
                        <Link key={index} href={`/events?tag=${encodeURIComponent(tag)}`} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm hover:bg-primary-100 transition-colors">#{tag}</Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-10 pt-6 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">شارك:</span>
                    <div className="flex gap-2">
                      <button className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors" aria-label="مشاركة على فيسبوك"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></button>
                      <button className="p-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors" aria-label="مشاركة على تويتر"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg></button>
                      <button className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors" aria-label="مشاركة على واتساب"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.52 3.48A11.95 11.95 0 0012 0C5.37 0 .16 5.2.16 11.83c0 2.16.55 4.2 1.55 6.04-.05.28-.11.55-.11.83 0 4.08 2.92 7.48 6.75 8.23.21.03.41.04.61.04.3 0 .59-.03.88-.08a6.6 6.6 0 002.15-.63c.05-.44.2-.86.48-1.13l3.72-2.66c3.47 2.43 7.8 2.1 10.2-1.7a11.7 11.7 0 001.7-6.56 11.91 11.91 0 00-1.33-6.27z"/></svg></button>
                    </div>
                  </div>
                  <Link href="/events" className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"><svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg> العودة للفعاليات</Link>
                </div>
              </div>
            </article>

            <aside className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">معلومات الفعالية</h3>
                  <dl className="space-y-4 text-sm">
                    {startDateInfo && (
                      <div>
                        <dt className="text-gray-500">تاريخ البداية</dt>
                        <dd className="font-medium text-gray-900">{startDateInfo.weekday}، {startDateInfo.full}</dd>
                      </div>
                    )}
                    {endDateInfo && (
                      <div>
                        <dt className="text-gray-500">تاريخ النهاية</dt>
                        <dd className="font-medium text-gray-900">{endDateInfo.weekday}، {endDateInfo.full}</dd>
                      </div>
                    )}
                    {event.location && (
                      <div>
                        <dt className="text-gray-500">الموقع</dt>
                        <dd className="font-medium text-gray-900">{event.location}</dd>
                      </div>
                    )}
                    {event.organizer && (
                      <div>
                        <dt className="text-gray-500">المنظم</dt>
                        <dd className="font-medium text-gray-900">{event.organizer}</dd>
                      </div>
                    )}
                    {event.capacity && (
                      <div>
                        <dt className="text-gray-500">السعة</dt>
                        <dd className="font-medium text-gray-900">{event.capacity} مشارك</dd>
                      </div>
                    )}
                    {event.registrationDeadline && (
                      <div>
                        <dt className="text-gray-500">آخر موعد للتسجيل</dt>
                        <dd className="font-medium text-gray-900">{new Date(event.registrationDeadline).toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</dd>
                      </div>
                    )}
                    {event.fees !== undefined && (
                      <div>
                        <dt className="text-gray-500">رسوم المشاركة</dt>
                        <dd className="font-medium text-gray-900">{event.fees === 0 ? 'مجاني' : `${event.fees} ريال`}</dd>
                      </div>
                    )}
                  </dl>
                </div>

                <div className="bg-primary-50 rounded-2xl p-6">
                  {status.label === 'منتهية' ? (
                    <div className="text-center">
                      <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                      <h4 className="font-semibold text-gray-900 mb-1">انتهت هذه الفعالية</h4>
                      <p className="text-gray-600 text-sm">شكراً لمشاركتك، تابع فعالياتنا القادمة</p>
                    </div>
                  ) : (
                    <>
                      <h3 className="font-semibold text-gray-900 mb-2 text-center">سجل الآن</h3>
                      <p className="text-gray-600 text-sm text-center mb-4">احجز مكانك في هذه الفعالية المميزة</p>
                      <button
                        onClick={() => setShowRegisterModal(true)}
                        disabled={isRegistered}
                        className={`w-full py-3 rounded-lg font-medium text-sm transition-colors ${isRegistered ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-primary-600 text-white hover:bg-primary-700'}`}
                      >
                        {isRegistered ? 'مسجل مسبقاً' : 'التسجيل في الفعالية'}
                      </button>
                    </>
                  )}
                </div>

                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">فعاليات قادمة</h3>
                  <div className="space-y-3" id="upcoming-events">
                    <div className="animate-pulse space-y-3">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="flex gap-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-lg flex-shrink-0" />
                          <div className="flex-1 space-y-1">
                            <div className="h-4 bg-gray-200 rounded w-3/4" />
                            <div className="h-3 bg-gray-200 rounded w-full" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">التسجيل في الفعالية</h3>
              <button onClick={() => setShowRegisterModal(false)} className="p-1 text-gray-400 hover:text-gray-600"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg></button>
            </div>
            <p className="text-gray-600 mb-6">املأ النموذج أدناه للتسجيل في "{event.title}"</p>
            <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setIsRegistered(true); setShowRegisterModal(false); }}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل</label>
                <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                <input type="email" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رقم الجوال</label>
                <input type="tel" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات</label>
                <textarea rows="3" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowRegisterModal(false)} className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">إلغاء</button>
                <button type="submit" className="flex-1 py-2 px-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">تأكيد التسجيل</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}