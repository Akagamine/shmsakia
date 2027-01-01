'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHome,
  FiFileText,
  FiUsers,
  FiDollarSign,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiExternalLink,
  FiBell,
  FiUser,
  FiChevronLeft,
  FiPackage,
  FiImage
} from 'react-icons/fi';
import { logout } from '@/store/slices/authSlice';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading } = useSelector((state) => state.auth);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && (!isAuthenticated || (user?.role !== 'admin' && user?.role !== 'superadmin'))) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, user, router]);

  const navItems = [
    { label: 'لوحة التحكم', icon: FiHome, path: '/admin' },
    { label: 'إدارة المحتوى', icon: FiFileText, path: '/admin/content' },
    { label: 'الأعضاء والمنتسبين', icon: FiUsers, path: '/admin/members' },
    { label: 'التبرعات والمدفوعات', icon: FiDollarSign, path: '/admin/donations' },
    { label: 'معرض الصور', icon: FiImage, path: '/admin/gallery' },
    { label: 'الإعدادات العامة', icon: FiSettings, path: '/admin/settings' },
  ];

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-scout-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans" dir="rtl">

      {/* Mobile Top Header */}
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-gray-600">
          <FiMenu className="text-2xl" />
        </button>
        <div className="font-bold text-scout-blue-700 text-lg">لوحة الإدارة</div>
        <div className="w-10 h-10 rounded-full bg-scout-blue-100 flex items-center justify-center text-scout-blue-700">
          <FiUser />
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-50 lg:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 bottom-0 w-72 bg-scout-blue-900 text-white z-50 lg:hidden shadow-2xl"
            >
              <div className="p-6 flex items-center justify-between border-b border-white/10">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">⚜️</span>
                  <span className="font-bold text-lg">الجمعية الكشفية</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="text-white">
                  <FiX className="text-2xl" />
                </button>
              </div>
              <div className="py-4 px-3 space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all ${
                      pathname === item.path ? 'bg-white/15 text-white' : 'text-scout-blue-200 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <item.icon className="text-lg" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className={`hidden lg:flex flex-col bg-scout-blue-900 text-white sticky top-0 h-screen transition-all duration-300 z-30 shadow-xl ${isSidebarOpen ? 'w-72' : 'w-24'}`}>
          <div className="p-6 flex items-center gap-3 border-b border-white/10 overflow-hidden whitespace-nowrap">
            <span className="text-3xl shrink-0">⚜️</span>
            {isSidebarOpen && <span className="font-bold text-lg">الجمعية الكشفية</span>}
          </div>

          <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
            {navItems.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all relative group ${
                  pathname === item.path ? 'bg-white/15 text-white' : 'text-scout-blue-200 hover:bg-white/5 hover:text-white'
                }`}
              >
                <item.icon className={`text-xl transition-all ${!isSidebarOpen ? 'mx-auto' : ''}`} />
                {isSidebarOpen && <span>{item.label}</span>}
                {!isSidebarOpen && (
                  <div className="absolute right-full mr-4 bg-gray-900 text-white px-2 py-1.5 rounded-lg text-xs invisible group-hover:visible whitespace-nowrap z-50">
                    {item.label}
                  </div>
                )}
              </Link>
            ))}
          </div>

          <div className="p-4 border-t border-white/10 space-y-2">
            <Link
              href="/"
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-scout-blue-300 hover:bg-white/5 hover:text-white transition-all ${!isSidebarOpen ? 'justify-center' : ''}`}
            >
              <FiExternalLink className="text-lg" />
              {isSidebarOpen && <span>الموقع العام</span>}
            </Link>
            <button
              onClick={handleLogout}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/10 hover:text-red-400 transition-all ${!isSidebarOpen ? 'justify-center' : ''}`}
            >
              <FiLogOut className="text-lg" />
              {isSidebarOpen && <span>خروج</span>}
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          {/* Top Bar Desktop */}
          <header className="hidden lg:flex bg-white border-b border-gray-200 h-20 items-center justify-between px-8 sticky top-0 z-20">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 text-gray-400 hover:text-scout-blue-600 transition-colors"
              >
                <FiMenu className="text-xl" />
              </button>
              <h2 className="text-xl font-bold text-gray-800">
                {navItems.find(item => item.path === pathname)?.label || 'لوحة الإدارة'}
              </h2>
            </div>

            <div className="flex items-center gap-6">
              <button className="relative p-2 text-gray-400 hover:text-scout-blue-600 transition-colors">
                <FiBell className="text-xl" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>

              <div className="flex items-center gap-3 border-r pr-6 border-gray-200">
                <div className="text-left">
                  <p className="text-sm font-bold text-gray-900 text-right">{user.name}</p>
                  <p className="text-xs text-gray-500 text-right">{user.role === 'superadmin' ? 'مدير عام' : 'مدير'}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-scout-blue-100 flex items-center justify-center text-scout-blue-700 font-bold shadow-inner">
                  {user.name?.charAt(0)}
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <div className="p-4 sm:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
