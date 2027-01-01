'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import MainLayout from '@/components/layout/MainLayout';
import {
  FiUser,
  FiAward,
  FiCalendar,
  FiCreditCard,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiPlusCircle,
  FiRefreshCw,
  FiShield,
  FiFileText,
  FiLogOut,
  FiEdit3,
} from 'react-icons/fi';
import { logout } from '@/store/slices/authSlice';

export default function DashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading: authLoading } = useSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  if (authLoading || !user) {
    return (
      <MainLayout>
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-12 h-12 border-4 border-scout-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-gray-600 font-medium">جاري تحميل بيانات الحساب...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Mock data for demo/preview if backend details are loading
  const mockMember = {
    memberNumber: user.memberNumber || 'SCT-2026-8842',
    rank: user.rank || 'كشاف متقدم',
    unit: 'فرقة الفاروق الكشفية',
    joinDate: '2023-01-15',
    expiryDate: '2027-01-15',
    status: 'مفعل',
    achievements: [
      { id: 1, title: 'شارة الإسعافات الأولية', category: 'صحي', date: '2025-05-10', icon: '🩺' },
      { id: 2, title: 'وسام خدمة المجتمع', category: 'طوعي', date: '2025-09-20', icon: '🤝' },
      { id: 3, title: 'شارة التخييم الخلاء', category: 'مهارات', date: '2026-02-14', icon: '🏕️' },
      { id: 4, title: 'وسام التميز الكشفي', category: 'قيادي', date: '2026-11-01', icon: '⭐' },
    ],
    events: [
      { id: 101, title: 'المخيم الكشفي السنوي الربيعي', date: '2027-01-20', location: 'منتزه الكشافة الوطني', status: 'مؤكد' },
      { id: 102, title: 'ورشة الملاحة البرية والخريطة', date: '2027-02-05', location: 'مقر الجمعية الرئيسي', status: 'قيد الانتظار' },
    ],
    payments: [
      { id: 201, title: 'تجديد العضوية السنوية', amount: 150, date: '2026-01-15', status: 'مكتمل' },
      { id: 202, title: 'رسوم المشاركة بالمخيم', amount: 100, date: '2026-04-10', status: 'مكتمل' },
    ],
  };

  return (
    <MainLayout>
      <div className="bg-gray-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header Banner */}
          <div className="bg-gradient-to-r from-scout-blue-800 via-scout-blue-700 to-scout-green-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl mb-8 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-3xl transform translate-x-20 -translate-y-20 pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">

              <div className="flex items-center gap-5">
                <div className="relative w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-3xl font-bold shadow-inner overflow-hidden">
                  {user.avatar ? (
                    <Image src={user.avatar} alt={user.name} fill className="object-cover" />
                  ) : (
                    <span>{user.name ? user.name.charAt(0) : 'ك'}</span>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-bold">{user.name}</h1>
                    <span className="px-3 py-1 bg-scout-green-500/80 backdrop-blur-md text-white text-xs font-semibold rounded-full border border-scout-green-300/40">
                      {mockMember.rank}
                    </span>
                  </div>
                  <p className="text-scout-blue-100 text-sm mt-1 flex items-center gap-2">
                    <span>رقم العضوية: <strong className="font-mono text-white">{mockMember.memberNumber}</strong></span>
                    <span>•</span>
                    <span>{mockMember.unit}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <Link
                  href="/profile"
                  className="px-4 py-2.5 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/30 rounded-xl text-sm font-medium transition-all flex items-center gap-2"
                >
                  <FiEdit3 />
                  <span>تعديل الملف</span>
                </Link>

                <Link
                  href="/membership/renew"
                  className="px-4 py-2.5 bg-scout-green-500 hover:bg-scout-green-600 text-white rounded-xl text-sm font-medium transition-all shadow-md flex items-center gap-2"
                >
                  <FiRefreshCw />
                  <span>تجديد العضوية</span>
                </Link>

                <button
                  onClick={handleLogout}
                  className="p-2.5 bg-red-500/20 hover:bg-red-500/40 border border-red-300/30 text-white rounded-xl transition-all"
                  title="تسجيل الخروج"
                >
                  <FiLogOut />
                </button>
              </div>

            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-scout-blue-50 text-scout-blue-600 flex items-center justify-center text-2xl">
                <FiShield />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">حالة العضوية</p>
                <p className="text-lg font-bold text-gray-900 mt-0.5 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 inline-block" />
                  {mockMember.status}
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-scout-green-50 text-scout-green-600 flex items-center justify-center text-2xl">
                <FiAward />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">الأوسمة والشارات</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{mockMember.achievements.length}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl">
                <FiCalendar />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">الفعاليات القادمة</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">{mockMember.events.length}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center text-2xl">
                <FiCreditCard />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">تاريخ الانتهاء</p>
                <p className="text-sm font-bold text-gray-900 mt-1 font-mono">{mockMember.expiryDate}</p>
              </div>
            </motion.div>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200 mb-8 overflow-x-auto scrollbar-none">
            {[
              { id: 'overview', label: 'نظرة عامة', icon: FiFileText },
              { id: 'badges', label: 'الأوسمة والشارات', icon: FiAward },
              { id: 'events', label: 'الفعاليات المسجلة', icon: FiCalendar },
              { id: 'payments', label: 'السجلات المالية', icon: FiCreditCard },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-6 font-semibold text-sm border-b-2 whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'border-scout-blue-600 text-scout-blue-600 bg-scout-blue-50/50 rounded-t-xl'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="text-base" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Contents */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Digital Membership Card */}
              <div className="lg:col-span-1">
                <div className="bg-gradient-to-br from-scout-blue-900 to-scout-blue-700 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden border border-scout-blue-500/30">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <p className="text-xs font-semibold text-scout-blue-200 tracking-wider">بطاقة العضوية الكشفية</p>
                      <p className="text-lg font-extrabold mt-0.5">جمعية الكشافة</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-xl">
                      ⚜️
                    </div>
                  </div>

                  <div className="my-6 text-center py-4 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/10">
                    <p className="text-xs text-scout-blue-200">الرقم الكشفي الموحد</p>
                    <p className="text-xl font-mono font-bold tracking-wider mt-1">{mockMember.memberNumber}</p>
                  </div>

                  <div className="space-y-3 text-sm border-t border-white/15 pt-4">
                    <div className="flex justify-between">
                      <span className="text-scout-blue-200">حامل البطاقة:</span>
                      <span className="font-semibold">{user.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-scout-blue-200">الرتبة:</span>
                      <span className="font-semibold text-scout-green-300">{mockMember.rank}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-scout-blue-200">صلاحية البطاقة:</span>
                      <span className="font-mono text-xs">{mockMember.expiryDate}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-scout-blue-200">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-400"></span>
                      بطاقة معتمدة رسمياً
                    </span>
                    <span>SAUDI SCOUTS</span>
                  </div>
                </div>
              </div>

              {/* Main Content Info */}
              <div className="lg:col-span-2 space-y-6">
                {/* Recent Achievements Widget */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <FiAward className="text-scout-blue-600" />
                      <span>آخر الأوسمة والشارات المكتسبة</span>
                    </h3>
                    <button onClick={() => setActiveTab('badges')} className="text-xs text-scout-blue-600 font-semibold hover:underline">
                      عرض الكل
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {mockMember.achievements.slice(0, 4).map((ach) => (
                      <div key={ach.id} className="p-4 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-3">
                        <div className="text-3xl">{ach.icon}</div>
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{ach.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{ach.category} • {ach.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Registered Events Widget */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <FiCalendar className="text-scout-green-600" />
                      <span>الفعاليات والمخيمات القادمة</span>
                    </h3>
                    <Link href="/events" className="text-xs text-scout-blue-600 font-semibold hover:underline">
                      استكشاف الفعاليات
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {mockMember.events.map((ev) => (
                      <div key={ev.id} className="p-4 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-gray-900 text-sm">{ev.title}</p>
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-3">
                            <span>📅 {ev.date}</span>
                            <span>📍 {ev.location}</span>
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                          {ev.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'badges' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-6">سجل الأوسمة والشارات الكشفية</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {mockMember.achievements.map((ach) => (
                  <div key={ach.id} className="p-6 rounded-2xl bg-gradient-to-b from-gray-50 to-white border border-gray-200 text-center space-y-3 shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-16 h-16 mx-auto rounded-full bg-scout-blue-100 flex items-center justify-center text-4xl shadow-inner">
                      {ach.icon}
                    </div>
                    <h4 className="font-bold text-gray-900 text-base">{ach.title}</h4>
                    <span className="inline-block px-3 py-1 bg-scout-blue-50 text-scout-blue-700 text-xs font-semibold rounded-full">
                      تصنيف: {ach.category}
                    </span>
                    <p className="text-xs text-gray-500">تاريخ الإنجاز: {ach.date}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-6">الفعاليات والمشاركات المسجلة</h3>
              <div className="space-y-4">
                {mockMember.events.map((ev) => (
                  <div key={ev.id} className="p-5 rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h4 className="font-bold text-gray-900">{ev.title}</h4>
                      <p className="text-sm text-gray-600">المكان: {ev.location}</p>
                      <p className="text-xs text-gray-500">التاريخ: {ev.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1.5 bg-green-100 text-green-700 font-semibold text-xs rounded-lg">
                        حالة التسجيل: {ev.status}
                      </span>
                      <Link href={`/events`} className="px-4 py-2 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
                        التفاصيل
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-6">سجل المدفوعات والاشتراكات</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-600 text-xs font-bold uppercase">
                      <th className="py-3 px-4">العملية / البيان</th>
                      <th className="py-3 px-4">المبلغ</th>
                      <th className="py-3 px-4">التاريخ</th>
                      <th className="py-3 px-4">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {mockMember.payments.map((p) => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="py-4 px-4 font-semibold text-gray-900">{p.title}</td>
                        <td className="py-4 px-4 font-bold text-scout-blue-700">{p.amount} ر.س</td>
                        <td className="py-4 px-4 text-gray-500 font-mono text-xs">{p.date}</td>
                        <td className="py-4 px-4">
                          <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </MainLayout>
  );
}
