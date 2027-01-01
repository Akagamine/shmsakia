'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { fetchContent } from '@/store/slices/contentSlice';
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

export default function NewsPage() {
  const dispatch = useDispatch();
  const { items, pagination, loading } = useSelector(state => state.content);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');

  useEffect(() => {
    dispatch(setPageLoading(true));
    dispatch(fetchContent({ page, limit: 9, type: typeFilter, status: 'published' })).finally(() => dispatch(setPageLoading(false)));
  }, [dispatch, page, typeFilter]);

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-primary-900 via-primary-700 to-secondary-800 text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">الأخبار والمستجدات</h1>
          <p className="text-lg text-gray-200 max-w-2xl mx-auto">تابع أحدث أخبار الجمعية وفعالياتها وأنشطتها الكشفية</p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => setTypeFilter('')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !typeFilter ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              الكل
            </button>
            {Object.entries(typeLabels).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTypeFilter(key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  typeFilter === key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                  <div className="h-48 bg-gray-200" />
                  <div className="p-6 space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-6 bg-gray-200 rounded w-full" />
                    <div className="h-6 bg-gray-200 rounded w-5/6" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.map((item, index) => (
                  <article key={item._id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 group animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                    {item.image && (
                      <Link href={`/news/${item.slug}`} className="block relative h-48 overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <div className="absolute top-4 left-4">
                          <span className={typeColors[item.type] || 'bg-gray-100 text-gray-700'}>
                            {typeLabels[item.type] || item.type}
                          </span>
                        </div>
                        {item.featured && (
                          <div className="absolute top-4 right-4">
                            <span className="bg-accent-500 text-white px-2 py-1 rounded-full text-xs font-medium">مميز</span>
                          </div>
                        )}
                      </Link>
                    )}
                    <div className="p-6">
                      <div className="flex items-center space-x-2 space-x-reverse text-sm text-gray-500 mb-3">
                        <time dateTime={item.publishedAt}>{new Date(item.publishedAt).toLocaleDateString('ar-SA')}</time>
                        {item.author && <span>• {item.author.name}</span>}
                        {item.views && <span className="flex items-center"><svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg> {item.views.toLocaleString()}</span>}
                      </div>
                      <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
                        <Link href={`/news/${item.slug}`}>{item.title}</Link>
                      </h2>
                      <p className="text-gray-600 mb-4 line-clamp-3">{item.excerpt || item.content?.substring(0, 150)}...</p>
                      <Link href={`/news/${item.slug}`} className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium text-sm">
                        اقرأ المزيد
                        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>

              {pagination.pages > 1 && (
                <nav className="mt-12 flex items-center justify-center space-x-2 space-x-reverse" aria-label="التنقل بين الصفحات">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    aria-label="الصفحة السابقة"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
                  </button>
                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) pageNum = i + 1;
                    else if (page <= 3) pageNum = i + 1;
                    else if (page >= pagination.pages - 2) pageNum = pagination.pages - 4 + i;
                    else pageNum = page - 2 + i;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                          page === pageNum ? 'bg-primary-600 text-white' : 'text-gray-700 hover:bg-gray-100'
                        }`}
                        aria-label={`الصفحة ${pageNum}`}
                        aria-current={page === pageNum ? 'page' : undefined}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setPage(p => Math.min(pagination.pages, p + 1))}
                    disabled={page === pagination.pages}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    aria-label="الصفحة التالية"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="text-center py-16 bg-gray-50 rounded-2xl">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/>
              </svg>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">لا يوجد محتوى</h3>
              <p className="text-gray-600">لا توجد أخبار أو فعاليات مطابقة للفلتر المحدد</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}