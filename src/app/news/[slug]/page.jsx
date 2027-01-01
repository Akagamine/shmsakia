'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContentBySlug } from '@/store/slices/contentSlice';
import { setPageLoading } from '@/store/slices/uiSlice';

const typeLabels = {
  news: 'أخبار',
  event: 'فعاليات',
  announcement: 'إعلانات',
  gallery: 'معرض',
};

const typeColors = {
  news: 'bg-primary-100 text-primary-700',
  event: 'bg-secondary-100 text-secondary-700',
  announcement: 'bg-accent-100 text-accent-700',
  gallery: 'bg-purple-100 text-purple-700',
};

export default function NewsDetailPage() {
  const params = useParams();
  const slug = params.slug;
  const dispatch = useDispatch();
  const { currentItem, loading } = useSelector(state => state.content);

  useEffect(() => {
    dispatch(setPageLoading(true));
    dispatch(fetchContentBySlug(slug)).finally(() => dispatch(setPageLoading(false)));
  }, [dispatch, slug]);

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
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
            <div className="h-48 bg-gray-200 rounded-2xl mb-8" />
            <div className="space-y-4">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-6 bg-gray-200 rounded w-full" />
              <div className="h-6 bg-gray-200 rounded w-5/6" />
              <div className="h-6 bg-gray-200 rounded w-full" />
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
          <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">الصفحة غير موجودة</h2>
          <p className="text-gray-600 mb-6">المقال الذي تبحث عنه غير موجود أو تم حذفه</p>
          <Link href="/news" className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors">
            <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
            العودة للأخبار
          </Link>
        </div>
      </div>
    );
  }

  const item = currentItem;

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-primary-900 via-primary-700 to-secondary-800 text-white py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-2 space-x-reverse mb-4">
              <span className={typeColors[item.type] || 'bg-gray-100 text-gray-700'}>{typeLabels[item.type] || item.type}</span>
              {item.featured && <span className="bg-accent-500 text-white px-3 py-1 rounded-full text-sm font-medium">مميز</span>}
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-tight">{item.title}</h1>
            <div className="flex flex-wrap items-center space-x-4 space-x-reverse text-gray-200 text-sm">
              <time dateTime={item.publishedAt} className="flex items-center">
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                {new Date(item.publishedAt).toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </time>
              {item.author && (
                <span className="flex items-center">
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                  {item.author.name}
                </span>
              )}
              {item.views && (
                <span className="flex items-center">
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  {item.views.toLocaleString()} مشاهدة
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
              {item.image && (
                <div className="relative h-80 lg:h-96 rounded-2xl overflow-hidden mb-8">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="prose prose-lg prose-arabic max-w-none">
                <div className="text-gray-600 mb-8 leading-relaxed">
                  {item.excerpt && (
                    <p className="text-xl font-medium text-gray-700 border-r-4 border-primary-500 pr-4 mb-6">{item.excerpt}</p>
                  )}
                  <div dangerouslySetInnerHTML={{ __html: item.content }} />
                </div>

                {item.tags && item.tags.length > 0 && (
                  <div className="mt-10 pt-6 border-t border-gray-200">
                    <h3 className="font-semibold text-gray-900 mb-3">الوسوم</h3>
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map((tag, index) => (
                        <Link
                          key={index}
                          href={`/news?tag=${encodeURIComponent(tag)}`}
                          className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm hover:bg-primary-100 transition-colors"
                        >
                          #{tag}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-10 pt-6 border-t border-gray-200 flex items-center justify-between">
                  <div className="flex items-center space-x-4 space-x-reverse">
                    <span className="text-sm text-gray-500">شارك هذا المقال:</span>
                    <div className="flex space-x-2 space-x-reverse">
                      <button className="p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors" aria-label="مشاركة على فيسبوك">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                      </button>
                      <button className="p-2 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors" aria-label="مشاركة على تويتر">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
                      </button>
                      <button className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors" aria-label="مشاركة على واتساب">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.52 3.48A11.95 11.95 0 0012 0C5.37 0 .16 5.2.16 11.83c0 2.16.55 4.2 1.55 6.04-.05.28-.11.55-.11.83 0 4.08 2.92 7.48 6.75 8.23.21.03.41.04.61.04.3 0 .59-.03.88-.08a6.6 6.6 0 002.15-.63c.05-.44.2-.86.48-1.13l3.72-2.66c3.47 2.43 7.8 2.1 10.2-1.7a11.7 11.7 0 001.7-6.56 11.91 11.91 0 00-1.33-6.27z"/></svg>
                      </button>
                      <button className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors" aria-label="نسخ الرابط">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/></svg>
                      </button>
                    </div>
                  </div>
                  <Link
                    href="/news"
                    className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
                    العودة للأخبار
                  </Link>
                </div>
              </div>
            </article>

            <aside className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">أحدث الأخبار</h3>
                  <div className="space-y-4" id="latest-news">
                    <div className="animate-pulse space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="flex space-x-3 space-x-reverse">
                          <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-3/4" />
                            <div className="h-3 bg-gray-200 rounded w-full" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-primary-50 rounded-2xl p-6 text-center">
                  <h3 className="font-semibold text-gray-900 mb-2">ابقَ على اطلاع</h3>
                  <p className="text-gray-600 text-sm mb-4">اشترك في نشرتنا البريدية لتصلك أحدث الأخبار</p>
                  <form className="space-y-2">
                    <input type="email" placeholder="بريدك الإلكتروني" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm" />
                    <button type="submit" className="w-full py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium">اشتراك</button>
                  </form>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}