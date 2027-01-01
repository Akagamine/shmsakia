'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { updateProfile, updatePassword, clearError } from '@/store/slices/authSlice';
import MainLayout from '@/components/layout/MainLayout';
import { FiUser, FiMail, FiPhone, FiLock, FiCheckCircle, FiAlertCircle, FiSave, FiKey } from 'react-icons/fi';

export default function ProfilePage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading: authLoading, error } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState('info');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register: registerInfo,
    handleSubmit: handleSubmitInfo,
    setValue: setInfoValue,
    formState: { errors: infoErrors },
  } = useForm();

  const {
    register: registerPass,
    handleSubmit: handleSubmitPass,
    watch: watchPass,
    reset: resetPass,
    formState: { errors: passErrors },
  } = useForm();

  const newPassword = watchPass('newPassword');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setInfoValue('name', user.name || '');
      setInfoValue('email', user.email || '');
      setInfoValue('phone', user.phone || '');
    }
  }, [user, setInfoValue]);

  const onUpdateInfo = async (data) => {
    dispatch(clearError());
    setProfileSuccess(false);
    setIsSubmitting(true);
    try {
      await dispatch(updateProfile(data)).unwrap();
      setProfileSuccess(true);
    } catch (err) {
      // error handled in slice
    } finally {
      setIsSubmitting(false);
    }
  };

  const onUpdatePassword = async (data) => {
    dispatch(clearError());
    setPasswordSuccess(false);
    setIsSubmitting(true);
    try {
      await dispatch(
        updatePassword({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        })
      ).unwrap();
      setPasswordSuccess(true);
      resetPass();
    } catch (err) {
      // error handled in slice
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <MainLayout>
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-scout-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="bg-gray-50 min-h-screen py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100 mb-8 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-scout-blue-600 text-white flex items-center justify-center text-4xl font-bold shadow-lg">
              {user.name ? user.name.charAt(0) : 'U'}
            </div>
            <div className="text-center sm:text-right">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">{user.name}</h1>
              <p className="text-sm text-gray-500 mt-1">{user.email}</p>
              <div className="mt-3 flex items-center justify-center sm:justify-start gap-2">
                <span className="px-3 py-1 bg-scout-blue-100 text-scout-blue-800 text-xs font-semibold rounded-full">
                  {user.role === 'admin' ? 'مدير نظام' : user.role === 'superadmin' ? 'مدير عام' : 'عضو كشفي'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-200 mb-8 bg-white rounded-2xl p-2 shadow-sm">
            <button
              onClick={() => { setActiveTab('info'); dispatch(clearError()); }}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'info'
                  ? 'bg-scout-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FiUser />
              <span>المعلومات الشخصية</span>
            </button>
            <button
              onClick={() => { setActiveTab('password'); dispatch(clearError()); }}
              className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'password'
                  ? 'bg-scout-blue-600 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FiKey />
              <span>تغيير كلمة المرور</span>
            </button>
          </div>

          {/* Alert messages */}
          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-4 bg-red-50 border-r-4 border-red-500 rounded-xl flex items-center gap-3">
              <FiAlertCircle className="text-red-500 text-xl flex-shrink-0" />
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </motion.div>
          )}

          {profileSuccess && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-4 bg-green-50 border-r-4 border-green-500 rounded-xl flex items-center gap-3">
              <FiCheckCircle className="text-green-500 text-xl flex-shrink-0" />
              <p className="text-sm text-green-700 font-medium">تم تحديث البيانات الشخصية بنجاح!</p>
            </motion.div>
          )}

          {passwordSuccess && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-4 bg-green-50 border-r-4 border-green-500 rounded-xl flex items-center gap-3">
              <FiCheckCircle className="text-green-500 text-xl flex-shrink-0" />
              <p className="text-sm text-green-700 font-medium">تم تغيير كلمة المرور بنجاح!</p>
            </motion.div>
          )}

          {/* Form Content */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-gray-100">
            {activeTab === 'info' ? (
              <form onSubmit={handleSubmitInfo(onUpdateInfo)} className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-3">تحديث البيانات الحسابية</h3>

                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الكامل</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                      <FiUser />
                    </div>
                    <input
                      {...registerInfo('name', { required: 'الاسم مطلوب' })}
                      type="text"
                      className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl text-sm focus:ring-scout-blue-500 focus:border-scout-blue-500 focus:outline-none"
                    />
                  </div>
                  {infoErrors.name && <p className="text-xs text-red-600 mt-1">{infoErrors.name.message}</p>}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                      <FiMail />
                    </div>
                    <input
                      {...registerInfo('email', { required: 'البريد الإلكتروني مطلوب' })}
                      type="email"
                      dir="ltr"
                      className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl text-sm text-right focus:ring-scout-blue-500 focus:border-scout-blue-500 focus:outline-none"
                    />
                  </div>
                  {infoErrors.email && <p className="text-xs text-red-600 mt-1">{infoErrors.email.message}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                      <FiPhone />
                    </div>
                    <input
                      {...registerInfo('phone')}
                      type="tel"
                      dir="ltr"
                      className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl text-sm text-right focus:ring-scout-blue-500 focus:border-scout-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 bg-scout-blue-600 hover:bg-scout-blue-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <FiSave />
                        <span>حفظ التغيرات</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmitPass(onUpdatePassword)} className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-3">تحديث كلمة المرور</h3>

                {/* Current Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الحالية</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                      <FiLock />
                    </div>
                    <input
                      {...registerPass('currentPassword', { required: 'كلمة المرور الحالية مطلوبة' })}
                      type="password"
                      dir="ltr"
                      className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl text-sm text-right focus:ring-scout-blue-500 focus:outline-none"
                    />
                  </div>
                  {passErrors.currentPassword && <p className="text-xs text-red-600 mt-1">{passErrors.currentPassword.message}</p>}
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور الجديدة</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                      <FiLock />
                    </div>
                    <input
                      {...registerPass('newPassword', {
                        required: 'كلمة المرور الجديدة مطلوبة',
                        minLength: { value: 6, message: '6 أحرف على الأقل' },
                      })}
                      type="password"
                      dir="ltr"
                      className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl text-sm text-right focus:ring-scout-blue-500 focus:outline-none"
                    />
                  </div>
                  {passErrors.newPassword && <p className="text-xs text-red-600 mt-1">{passErrors.newPassword.message}</p>}
                </div>

                {/* Confirm New Password */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">تأكيد كلمة المرور الجديدة</label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400">
                      <FiLock />
                    </div>
                    <input
                      {...registerPass('confirmPassword', {
                        required: 'التأكيد مطلوب',
                        validate: (val) => val === newPassword || 'كلمتا المرور غير متطابقتين',
                      })}
                      type="password"
                      dir="ltr"
                      className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-xl text-sm text-right focus:ring-scout-blue-500 focus:outline-none"
                    />
                  </div>
                  {passErrors.confirmPassword && <p className="text-xs text-red-600 mt-1">{passErrors.confirmPassword.message}</p>}
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-3 bg-scout-blue-600 hover:bg-scout-blue-700 text-white font-semibold text-sm rounded-xl shadow-md transition-all flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <FiKey />
                        <span>تحديث كلمة المرور</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
