'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { fetchMembers, fetchMemberStats } from '@/store/slices/memberSlice';
import { fetchSettings } from '@/store/slices/settingsSlice';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

const rankLabels = {
  zahra: 'زهرات',
  ashbal: 'أشبال',
  kashafa: 'كشافة',
  jawala: 'جوالة',
  quada: 'قادة',
  ruwad: 'رواد',
};

const rankColors = {
  zahra: 'bg-pink-100 text-pink-800',
  ashbal: 'bg-yellow-100 text-yellow-800',
  kashafa: 'bg-green-100 text-green-800',
  jawala: 'bg-blue-100 text-blue-800',
  quada: 'bg-purple-100 text-purple-800',
  ruwad: 'bg-orange-100 text-orange-800',
};

const rankIcons = {
  zahra: '🌸',
  ashbal: '🐺',
  kashafa: '🏕️',
  jawala: '🗺️',
  quada: '🎖️',
  ruwad: '🏔️',
};

export default function MembershipPage() {
  const dispatch = useDispatch();
  const { members, stats, loading, pagination } = useSelector((state) => state.member);
  const { settings } = useSelector((state) => state.settings);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    dispatch(fetchSettings({ group: 'public' }));
    dispatch(fetchMemberStats());
    dispatch(fetchMembers({ page: 1, limit: 12 }));
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchMembers({ page: 1, limit: 12, search: searchTerm, rank: activeFilter !== 'all' ? activeFilter : '' }));
  }, [searchTerm, activeFilter, dispatch]);

  const filteredMembers = (members || []).filter((member) => {
    if (activeFilter !== 'all' && member.rank !== activeFilter) return false;
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      return (
        member.fullName.toLowerCase().includes(search) ||
        member.memberNumber.toLowerCase().includes(search) ||
        member.email.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const getMemberSinceYear = (date) => new Date(date).getFullYear();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-20">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white overflow-hidden">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width%3D%2260%22 height%3D%2260%22 viewBox%3D%220 0 60 60%22 xmlns%3D%22http://www.w3.org/2000/svg%22%3E%3Cg fill%3D%22none%22 fill-rule%3D%22evenodd%22%3E%3Cg fill%3D%22%23ffffff%22 fill-opacity%3D%220.03%22%3E%3Cpath d%3D%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-50" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <span className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-sm font-medium mb-6">
                <span className="mr-2">🏕️</span>
                أعضاء الجمعية الكشفية
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                عائلة كشفية واحدة
                <br />
                <span className="text-accent-400"> قلوب متحدة</span>
              </h1>
              <p className="text-xl text-primary-100 max-w-3xl mx-auto leading-relaxed">
                انضم إلى آلاف الكشافة والكشافات في رحلة البناء والقيادة والخدمة.
                سجل عضويتك اليوم وكن جزءاً من حركة عالمية تصنع التغيير.
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6"
            >
              <div className="text-center p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                <div className="text-3xl sm:text-4xl font-bold text-accent-400">
                  {stats?.totalMembers ?? 0}
                </div>
                <div className="text-primary-200 text-sm mt-1">إجمالي الأعضاء</div>
              </div>
              <div className="text-center p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                <div className="text-3xl sm:text-4xl font-bold text-green-400">
                  {stats?.activeMembers ?? 0}
                </div>
                <div className="text-primary-200 text-sm mt-1">أعضاء نشطون</div>
              </div>
              <div className="text-center p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                <div className="text-3xl sm:text-4xl font-bold text-blue-400">
                  {stats?.newThisMonth ?? 0}
                </div>
                <div className="text-primary-200 text-sm mt-1">منضمون هذا الشهر</div>
              </div>
              <div className="text-center p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                <div className="text-3xl sm:text-4xl font-bold text-purple-400">
                  {stats?.byRank ? Object.values(stats.byRank).reduce((a, b) => a + b, 0) : 0}
                </div>
                <div className="text-primary-200 text-sm mt-1">بمختلف المراحل</div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Ranks Overview */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">مراحل الحركة الكشفية</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">كل مرحلة تلبي احتياجات عمرية محددة وتطور مهارات القيادة والمسؤولية</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Object.entries(rankLabels).map(([key, label]) => (
                <Link
                  key={key}
                  href={`/membership?rank=${key}`}
                  className={`group p-6 rounded-2xl border-2 transition-all duration-300 ${
                    activeFilter === key
                      ? 'border-primary-500 bg-primary-50 shadow-lg shadow-primary-500/10'
                      : 'border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveFilter(activeFilter === key ? 'all' : key);
                  }}
                >
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-2xl ${rankColors[key]} group-hover:scale-110 transition-transform`}>
                      <span className="text-3xl">{rankIcons[key]}</span>
                    </div>
                    <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{label}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {stats?.byRank?.[key] ?? 0} عضو
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {activeFilter !== 'all' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 text-center"
              >
                <button
                  onClick={() => setActiveFilter('all')}
                  className="inline-flex items-center px-6 py-3 text-primary-600 hover:text-primary-700 font-medium transition-colors"
                >
                  ← عرض جميع المراحل
                </button>
              </motion.div>
            )}
          </div>
        </section>

        {/* Members Directory */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">دليل الأعضاء</h2>
                <p className="text-gray-600 mt-1">
                  {pagination.total} عضو{' '}
                  {activeFilter !== 'all' && `في مرحلة ${rankLabels[activeFilter]}`}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="ابحث بالاسم، الرقم، أو البريد..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
                  />
                  <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <Link
                  href="/membership/register"
                  className="inline-flex items-center justify-center px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/25"
                >
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  تسجيل عضوية جديدة
                </Link>
              </div>
            </div>

            {/* Members Grid */}
            {loading && (members?.length ?? 0) === 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl shadow-sm p-6 animate-pulse">
                    <div className="h-24 w-24 mx-auto rounded-full bg-gray-200 mb-4" />
                    <div className="h-6 w-3/4 mx-auto bg-gray-200 rounded mb-2" />
                    <div className="h-4 w-1/2 mx-auto bg-gray-200 rounded" />
                  </div>
                ))}
              </div>
            ) : filteredMembers.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredMembers.map((member) => (
                    <motion.article
                      key={member._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
                    >
                      <div className="relative h-48 bg-gradient-to-br from-primary-100 to-primary-200">
                        {member.profileImage ? (
                          <Image
                            src={member.profileImage}
                            alt={member.fullName}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-6xl">{rankIcons[member.rank] || '🏕️'}</span>
                          </div>
                        )}
                        <div className="absolute top-3 left-3">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${rankColors[member.rank]}`}>
                            {rankIcons[member.rank]} {rankLabels[member.rank]}
                          </span>
                        </div>
                        <div className="absolute bottom-3 right-3">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                            member.status === 'active' ? 'bg-green-100 text-green-800' :
                            member.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {member.status === 'active' && 'نشط'}
                            {member.status === 'pending' && 'قيد المراجعة'}
                            {member.status === 'inactive' && 'غير نشط'}
                            {member.status === 'expired' && 'منتهية'}
                          </span>
                        </div>
                      </div>

                      <div className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="text-lg font-bold text-gray-900">{member.fullName}</h3>
                          <span className="text-sm text-gray-500">#{member.memberNumber}</span>
                        </div>

                        <div className="space-y-2 text-sm text-gray-600">
                          <p className="flex items-center">
                            <svg className="w-4 h-4 ml-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            {member.age} عاماً
                          </p>
                          <p className="flex items-center">
                            <svg className="w-4 h-4 ml-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            {member.email}
                          </p>
                          <p className="flex items-center">
                            <svg className="w-4 h-4 ml-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            عضو منذ {getMemberSinceYear(member.memberSince)}
                          </p>
                        </div>

                        {member.emergencyContact && (
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <p className="text-xs text-gray-500 flex items-center">
                              <svg className="w-3 h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                              </svg>
                              طوارئ: {member.emergencyContact.name} - {member.emergencyContact.phone}
                            </p>
                          </div>
                        )}
                      </div>
                    </motion.article>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
                    <button
                      onClick={() => dispatch(fetchMembers({ page: pagination.page - 1, limit: 12, search: searchTerm, rank: activeFilter !== 'all' ? activeFilter : '' }))}
                      disabled={pagination.page === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      السابق
                    </button>
                    <span className="px-4 py-2 text-gray-600">
                      الصفحة {pagination.page} من {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => dispatch(fetchMembers({ page: pagination.page + 1, limit: 12, search: searchTerm, rank: activeFilter !== 'all' ? activeFilter : '' }))}
                      disabled={pagination.page === pagination.totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      التالي
                    </button>
                  </nav>
                )}
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16"
              >
                <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">لا توجد أعضاء</h3>
                <p className="text-gray-600 mb-6">
                  {activeFilter !== 'all'
                    ? `لا يوجد أعضاء في مرحلة ${rankLabels[activeFilter]} حالياً`
                    : 'لم يتم العثور على أعضاء يطابقون بحثك'
                  }
                </p>
                {activeFilter !== 'all' && (
                  <button
                    onClick={() => setActiveFilter('all')}
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    عرض جميع المراحل
                  </button>
                )}
              </motion.div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">هل أنت جاهز للانضمام؟</h2>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              ابدأ رحلتك الكشفية اليوم وكن جزءاً من عائلة عالمية تصنع الفرق في المجتمعات
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/membership/register"
                className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary-600 font-bold rounded-xl hover:bg-primary-50 transition-colors shadow-lg"
              >
                سجل عضويتك الآن
                <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-bold rounded-xl hover:bg-white/10 transition-colors"
              >
                تواصل معنا للاستفسار
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}