'use client';

import React from 'react';
import Link from 'next/link';
import AdminLayout from '@/components/layout/AdminLayout';
import { motion } from 'framer-motion';
import {
  FiFileText,
  FiUsers,
  FiDollarSign,
  FiSettings,
  FiPlus,
  FiTrendingUp,
  FiActivity,
  FiAward,
  FiCalendar,
  FiImage,
  FiArrowRight,
  FiEdit3,
  FiEye,
  FiMoreVertical
} from 'react-icons/fi';

const statsCards = [
  {
    title: 'إجمالي المحتوى',
    value: '1,247',
    change: '+12%',
    icon: FiFileText,
    color: 'bg-blue-500',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-100',
    link: '/admin/content',
    description: 'مقالات، أخبار، إعلانات'
  },
  {
    title: 'الأعضاء المسجلين',
    value: '3,892',
    change: '+8%',
    icon: FiUsers,
    color: 'bg-green-500',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-100',
    link: '/admin/members',
    description: 'من جميع الفئات الكشفية'
  },
  {
    title: 'إجمالي التبرعات',
    value: '847,350 ر.س',
    change: '+23%',
    icon: FiDollarSign,
    color: 'bg-amber-500',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-100',
    link: '/admin/donations',
    description: 'منذ بداية العام الحالي'
  },
  {
    title: 'الأوسمة الممنوحة',
    value: '1,056',
    change: '+15%',
    icon: FiAward,
    color: 'bg-purple-500',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-100',
    link: '/admin/members?tab=badges',
    description: 'شهادات تقدير وشارات'
  },
];

const quickActions = [
  { label: 'إضافة خبر/مقالة', icon: FiPlus, path: '/admin/content/new', color: 'bg-blue-600', iconColor: 'text-blue-600', bgColor: 'bg-blue-50' },
  { label: 'تسجيل عضو جديد', icon: FiUsers, path: '/admin/members/new', color: 'bg-green-600', iconColor: 'text-green-600', bgColor: 'bg-green-50' },
  { label: 'إضافة تبرع يدوي', icon: FiDollarSign, path: '/admin/donations/new', color: 'bg-amber-600', iconColor: 'text-amber-600', bgColor: 'bg-amber-50' },
  { label: 'رفع صور المعرض', icon: FiImage, path: '/admin/gallery', color: 'bg-purple-600', iconColor: 'text-purple-600', bgColor: 'bg-purple-50' },
  { label: 'إنشاء فعالية جديدة', icon: FiCalendar, path: '/admin/content/new?type=event', color: 'bg-red-600', iconColor: 'text-red-600', bgColor: 'bg-red-50' },
  { label: 'منح وسام/شارة', icon: FiAward, path: '/admin/members?tab=badges', color: 'bg-indigo-600', iconColor: 'text-indigo-600', bgColor: 'bg-indigo-50' },
];

const recentContent = [
  { id: 1, title: 'افتتاح المخيم الكشفي السنوي 2027', type: 'event', status: 'منشور', date: '2026-12-15', author: 'أحمد محمد' },
  { id: 2, title: 'برنامج تدريبي جديد للقادة', type: 'news', status: 'منشور', date: '2026-12-14', author: 'سارة عبدالله' },
  { id: 3, title: 'إعلان عن تجديد العضويات السنوية', type: 'announcement', status: 'منشور', date: '2026-12-13', author: 'إدارة الجمعية' },
  { id: 4, title: 'نتائج مسابقة المهارات الكشفية', type: 'news', status: 'مسودة', date: '2026-12-12', author: 'محمد علي' },
  { id: 5, title: 'جدول فعاليات الربع الأول 2027', type: 'event', status: 'مجدول', date: '2026-12-11', author: 'فريق التخطيط' },
];

const recentMembers = [
  { id: 1, name: 'خالد بن عبدالله', rank: 'كشاف متقدم', unit: 'فرقة عمر بن الخطاب', status: 'مفعل', joined: '2026-12-10' },
  { id: 2, name: 'نورة بنت أحمد', rank: 'زهرات', unit: 'فرقة فاطمة الزهراء', status: 'مفعل', joined: '2026-12-09' },
  { id: 3, name: 'يوسف محمد علي', rank: 'أشبال', unit: 'فرقة الفاروق', status: 'معلق', joined: '2026-12-08' },
  { id: 4, name: 'فاطمة سلمان', rank: 'قائدة', unit: 'فرقة خديجة', status: 'مفعل', joined: '2026-12-07' },
  { id: 5, name: 'عبدالرحمن خالد', rank: 'جوالة', unit: 'فرقة سعد بن أبي وقاص', status: 'مفعل', joined: '2026-12-06' },
];

const rankColors = {
  'زهرات': 'bg-pink-100 text-pink-700',
  'أشبال': 'bg-yellow-100 text-yellow-700',
  'كشافة': 'bg-green-100 text-green-700',
  'جوالة': 'bg-blue-100 text-blue-700',
  'قادة': 'bg-purple-100 text-purple-700',
  'رواد': 'bg-red-100 text-red-700',
};

const statusColors = {
  'مفعل': 'bg-green-100 text-green-700',
  'معلق': 'bg-yellow-100 text-yellow-700',
  'منتهي': 'bg-red-100 text-red-700',
  'مسودة': 'bg-gray-100 text-gray-700',
  'منشور': 'bg-green-100 text-green-700',
  'مجدول': 'bg-blue-100 text-blue-700',
};

const typeIcons = {
  news: FiFileText,
  event: FiCalendar,
  announcement: FiActivity,
  gallery: FiImage,
};

export default function AdminDashboardPage() {
  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">لوحة التحكم الإدارية</h1>
            <p className="text-gray-600 mt-1">نظرة عامة على إحصائيات ونشاطات الجمعية الكشفية</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/content/new"
              className="px-4 py-2 bg-scout-blue-600 text-white rounded-xl font-medium text-sm hover:bg-scout-blue-700 transition-colors flex items-center gap-2"
            >
              <FiPlus className="text-lg" />
              <span>محتوى جديد</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statsCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white rounded-2xl p-6 shadow-sm border ${stat.borderColor} hover:shadow-md transition-shadow`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-xs text-green-600 font-semibold mt-1 flex items-center gap-1">
                    <FiTrendingUp className="text-xs" />
                    <span>{stat.change} عن الشهر الماضي</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{stat.description}</p>
                </div>
                <div className={`${stat.bgColor} ${stat.color} p-4 rounded-xl`}>
                  <stat.icon className="text-3xl text-white" />
                </div>
              </div>
              <Link
                href={stat.link}
                className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-scout-blue-600 hover:text-scout-blue-700 transition-colors"
              >
                عرض التفاصيل <FiArrowRight className="text-xs" />
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <FiActivity className="text-scout-blue-600" />
            <span>إجراءات سريعة</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={action.label}
                href={action.path}
                className={`flex items-center gap-4 p-4 rounded-xl border ${action.bgColor} border-transparent hover:border-current/20 transition-all group`}
              >
                <div className={`${action.color} p-3 rounded-xl`}>
                  <action.icon className={`text-xl ${action.iconColor}`} />
                </div>
                <span className="font-medium text-gray-900 group-hover:text-scout-blue-600 transition-colors">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Content */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FiFileText className="text-scout-blue-600" />
                <span>أحدث المحتوى</span>
              </h3>
              <Link href="/admin/content" className="text-sm text-scout-blue-600 font-medium hover:underline">
                عرض الكل
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                    <th className="py-3 px-4">العنوان</th>
                    <th className="py-3 px-4">النوع</th>
                    <th className="py-3 px-4">الحالة</th>
                    <th className="py-3 px-4">التاريخ</th>
                    <th className="py-3 px-4">الكاتب</th>
                    <th className="py-3 px-4 w-20">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentContent.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900 text-sm">{item.title}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                          {React.createElement(typeIcons[item.type], { className: "text-scout-blue-600" })}
                          {item.type === 'news' && 'خبر'}
                          {item.type === 'event' && 'فعالية'}
                          {item.type === 'announcement' && 'إعلان'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${statusColors[item.status] || 'bg-gray-100 text-gray-700'}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500 font-mono text-xs">{item.date}</td>
                      <td className="py-3 px-4 text-sm text-gray-500">{item.author}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button className="p-1.5 text-gray-400 hover:text-scout-blue-600 rounded" title="عرض"><FiEye className="text-sm" /></button>
                          <button className="p-1.5 text-gray-400 hover:text-scout-green-600 rounded" title="تعديل"><FiEdit3 className="text-sm" /></button>
                          <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded" title="المزيد"><FiMoreVertical className="text-sm" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Members */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <FiUsers className="text-scout-green-600" />
                <span>آخر الأعضاء المسجلين</span>
              </h3>
              <Link href="/admin/members" className="text-sm text-scout-blue-600 font-medium hover:underline">
                عرض الكل
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                    <th className="py-3 px-4">الاسم</th>
                    <th className="py-3 px-4">الرتبة</th>
                    <th className="py-3 px-4">الفرقة</th>
                    <th className="py-3 px-4">الحالة</th>
                    <th className="py-3 px-4">تاريخ الانضمام</th>
                    <th className="py-3 px-4 w-20">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {recentMembers.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900 text-sm">{member.name}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${rankColors[member.rank] || 'bg-gray-100 text-gray-700'}`}>
                          {member.rank}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500">{member.unit}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${statusColors[member.status] || 'bg-gray-100 text-gray-700'}`}>
                          {member.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-500 font-mono text-xs">{member.joined}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button className="p-1.5 text-gray-400 hover:text-scout-blue-600 rounded" title="عرض"><FiEye className="text-sm" /></button>
                          <button className="p-1.5 text-gray-400 hover:text-scout-green-600 rounded" title="تعديل"><FiEdit3 className="text-sm" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </AdminLayout>
  );
}
