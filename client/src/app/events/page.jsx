'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContent } from '@/store/slices/contentSlice';
import { setPageLoading } from '@/store/slices/uiSlice';

export default function EventsPage() {
  const dispatch = useDispatch();
  const { items, pagination, loading } = useSelector(state => state.content);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');
  const [filter, setFilter] = useState('upcoming');

  useEffect(() => {
    dispatch(setPageLoading(true));
    dispatch(fetchContent({ page, limit: 9, type: 'event', status: 'published', sort: filter === 'upcoming' ? 'startDate' : '-startDate' })).finally(() => dispatch(setPageLoading(false)));
  }, [dispatch, page, filter]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return {
      day: date.toLocaleDateString('ar-SA', { day: '2-digit' }),
      month: date.toLocaleDateString('ar-SA', { month: 'short' }),
      full: date.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
      time: date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      isPast: date < new Date(),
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
        <section className="bg-gradient-to-br from-primary-900 via-primary-700 to-secondary-800 text-white py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-pulse">
            <div className="h-8 bg-white/20 w-3/4 mx-auto rounded mb-4" />
            <div className="h-4 bg-white/20 w-1/2 mx-auto rounded" />
          </div>
        </section>
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                  <div className="h-48 bg-gray-200" />
                  <div className="p-6 space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-6 bg-gray-200 rounded w-full" />
                    <div className="h-6 bg-gray-200 rounded w-5/6" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-primary-900 via-primary-700 to-secondary-800 text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">الفعاليات والأنشطة</h1>
          <p className="text-lg text-gray-200 max-w-2xl mx-auto">اكتشف فعالياتنا الكشفية القادمة وشارك في الأنشطة المميزة</p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilter('upcoming')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === 'upcoming' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                القادمة
              </button>
              <button
                onClick={() => setFilter('past')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === 'past' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                السابقة
              </button>
            </div>
            <div className="flex space-x-2 space-x-reverse">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                aria-label="عرض شبكي"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                aria-label="عرض قائمة"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/></svg>
              </button>
            </div>
          </div>

          {items.length > 0 ? (
            <>
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((event, index) => {
                    const dateInfo = formatDate(event.startDate);
                    const status = getEventStatus(event);
                    return (
                      <article key={event._id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 group animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                        <Link href={`/events/${event.slug}`} className="block relative h-48 overflow-hidden">
                          {event.image ? (
                            <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                              <svg className="w-16 h-16 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                            </div>
                          )}
                          <div className="absolute top-4 left-4">
                            <span className={status.color} px-3 py-1 rounded-full text-sm font-medium>{status.label}</span>
                          </div>
                          {event.featured && (
                            <div className="absolute top-4 right-4">
                              <span className="bg-accent-500 text-white px-2 py-1 rounded-full text-xs font-medium">مميز</span>
                            </div>
                          )}
                          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg px-3 py-2 text-center">
                            <span className="text-2xl font-bold text-primary-600">{dateInfo.day}</span>
                            <span className="block text-xs font-medium text-gray-600">{dateInfo.month}</span>
                          </div>
                        </Link>
                        <div className="p-6">
                          <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
                            <Link href={`/events/${event.slug}`}>{event.title}</Link>
                          </h2>
                          <div className="space-y-2 text-sm text-gray-600 mb-4">
                            {event.startDate && (
                              <div className="flex items-center">
                                <svg className="w-4 h-4 ml-1 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                                <span>{dateInfo.full} {event.endDate ? ` - ${new Date(event.endDate).toLocaleDateString('ar-SA')}` : ''}</span>
                              </div>
                            )}
                            {event.location && (
                              <div className="flex items-center">
                                <svg className="w-4 h-4 ml-1 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                                <span>{event.location}</span>
                              </div>
                            )}
                            {event.organizer && (
                              <div className="flex items-center">
                                <svg className="w-4 h-4 ml-1 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                                <span>{event.organizer}</span>
                              </div>
                            )}
                          </div>
                          <p className="text-gray-600 mb-4 line-clamp-3">{event.excerpt || event.content?.substring(0, 150)}...</p>
                          <Link href={`/events/${event.slug}`} className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium text-sm">
                            التفاصيل والتسجيل
                            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((event, index) => {
                    const dateInfo = formatDate(event.startDate);
                    const status = getEventStatus(event);
                    return (
                      <article key={event._id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 group flex flex-col md:flex-row animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                        <Link href={`/events/${event.slug}`} className="relative md:w-64 h-48 md:h-auto min-h-[200px] overflow-hidden flex-shrink-0">
                          {event.image ? (
                            <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                              <svg className="w-16 h-16 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                            </div>
                          )}
                          <div className="absolute top-4 left-4">
                            <span className={status.color} px-3 py-1 rounded-full text-sm font-medium>{status.label}</span>
                          </div>
                          <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg px-3 py-2 text-center">
                            <span className="text-2xl font-bold text-primary-600">{dateInfo.day}</span>
                            <span className="block text-xs font-medium text-gray-600">{dateInfo.month}</span>
                          </div>
                        </Link>
                        <div className="p-6 flex flex-col justify-between md:flex-1">
                          <div>
                            <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
                              <Link href={`/events/${event.slug}`}>{event.title}</Link>
                            </h2>
                            <div className="space-y-2 text-sm text-gray-600">
                              {event.startDate && (
                                <div className="flex items-center">
                                  <svg className="w-4 h-4 ml-1 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                                  <span>{dateInfo.full} {event.endDate ? ` - ${new Date(event.endDate).toLocaleDateString('ar-SA')}` : ''}</span>
                                </div>
                              )}
                              {event.location && (
                                <div className="flex items-center">
                                  <svg className="w-4 h-4 ml-1 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                                  <span>{event.location}</span>
                                </div>
                              )}
                              {event.organizer && (
                                <div className="flex items-center">
                                  <svg className="w-4 h-4 ml-1 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                                  <span>{event.organizer}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                            <p className="text-gray-600 line-clamp-2 text-sm">{event.excerpt || event.content?.substring(0, 150)}...</p>
                            <Link href={`/events/${event.slug}`} className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium">
                              التفاصيل
                              <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {pagination.pages > 1 && (
                <nav className="mt-12 flex items-center justify-center space-x-2 space-x-reverse" aria-label="التنقل بين الصفحات">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors" aria-label="الصفحة السابقة"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg></button>
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) pageNum = i + 1;
                    else if (page <= 3) pageNum = i + 1;
                    else if (page >= pagination.pages - 2) pageNum = pagination.pages - 4 + i;
                    else pageNum = page - 2 + i;
                    return <button key={pageNum} onClick={() => setPage(pageNum)} className={`w-10 h-10 rounded-lg font-medium transition-colors ${page === pageNum ? 'bg-primary-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`} aria-label={`الصفحة ${pageNum}`} aria-current={page === pageNum ? 'page' : undefined}>{pageNum}</button>;
                  })}
                  <button onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} disabled={page === pagination.pages} className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors" aria-label="الصفحة التالية"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg></button>
                </nav>
              )}
            </>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-2xl">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">لا توجد فعاليات</h3>
              <p className="text-gray-600">لا توجد فعاليات مطابقة للفلتر المحدد</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}