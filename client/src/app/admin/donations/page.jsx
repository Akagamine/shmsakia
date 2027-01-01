'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '@/components/layout/AdminLayout';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiHeart,
  FiPlus,
  FiSearch,
  FiFilter,
  FiEdit3,
  FiTrash2,
  FiEye,
  FiMoreVertical,
  FiX,
  FiSave,
  FiCreditCard,
  FiDollarSign,
  FiCheckCircle,
  FiAlertCircle,
  FiClock,
  FiAlertTriangle,
  FiDownload,
  FiUpload,
  FiRefreshCw,
  FiTrendingUp,
  FiActivity,
  FiAward,
  FiMail,
  FiPhone,
  FiUser,
  FiShield,
  FiStar,
  FiChevronDown,
  FiChevronUp,
  FiExternalLink,
  FiInfo,
  FiXCircle,
  FiEdit2,
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { fetchDonations, fetchDonationStats, createDonation, updateDonation, deleteDonation, verifyDonation } from '@/store/slices/donationSlice';

const donationTypes = [
  { value: 'general', label: 'تبرع عام', icon: FiHeart, color: 'bg-red-100 text-red-700' },
  { value: 'zakat', label: 'زكاة', icon: FiDollarSign, color: 'bg-green-100 text-green-700' },
  { value: 'sadaqah', label: 'صدقة', icon: FiHeart, color: 'bg-pink-100 text-pink-700' },
  { value: 'project', label: 'مشاريع', icon: FiShield, color: 'bg-blue-100 text-blue-700' },
  { value: 'emergency', label: 'طوارئ', icon: FiAlertTriangle, color: 'bg-orange-100 text-orange-700' },
  { value: 'orphan', label: 'كفالة يتيم', icon: FiUser, color: 'bg-purple-100 text-purple-700' },
  { value: 'education', label: 'تعليم', icon: FiStar, color: 'bg-indigo-100 text-indigo-700' },
  { value: 'health', label: 'صحة', icon: FiActivity, color: 'bg-teal-100 text-teal-700' },
];

const statusOptions = [
  { value: 'pending', label: 'معلق', color: 'bg-yellow-100 text-yellow-700', icon: FiClock },
  { value: 'completed', label: 'مكتمل', color: 'bg-green-100 text-green-700', icon: FiCheckCircle },
  { value: 'failed', label: 'فشل', color: 'bg-red-100 text-red-700', icon: FiAlertCircle },
  { value: 'refunded', label: 'مسترد', color: 'bg-gray-100 text-gray-700', icon: FiXCircle },
];

const paymentMethods = [
  { value: 'credit_card', label: 'بطاقة ائتمان' },
  { value: 'bank_transfer', label: 'تحويل بنكي' },
  { value: 'stc_pay', label: 'STC Pay' },
  { value: 'apple_pay', label: 'Apple Pay' },
  { value: 'google_pay', label: 'Google Pay' },
  { value: 'cash', label: 'نقداً' },
  { value: 'other', label: 'أخرى' },
];

const initialFormData = {
  donorName: '',
  donorEmail: '',
  donorPhone: '',
  amount: 0,
  type: 'general',
  paymentMethod: 'credit_card',
  transactionId: '',
  status: 'pending',
  isAnonymous: false,
  message: '',
  projectId: '',
  isRecurring: false,
  recurringInterval: 'monthly',
  notes: '',
};

const tabs = [
  { id: 'donations', label: 'التبرعات', icon: FiHeart },
  { id: 'stats', label: 'إحصائيات', icon: FiTrendingUp },
  { id: 'verification', label: 'التحقق', icon: FiCheckCircle },
];

export default function AdminDonationsPage() {
  const dispatch = useDispatch();
  const { donations, loading, stats, pagination } = useSelector((state) => state.donation);
  const [activeTab, setActiveTab] = useState('donations');
  const [showForm, setShowForm] = useState(false);
  const [editingDonation, setEditingDonation] = useState(null);
  const [showDetail, setShowDetail] = useState(null);
  const [showVerify, setShowVerify] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [verifyData, setVerifyData] = useState({ receiptNumber: '', notes: '' });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    defaultValues: initialFormData,
  });

  useEffect(() => {
    dispatch(fetchDonations({ page: currentPage, limit: 10, search: searchQuery, type: typeFilter, status: statusFilter, date: dateFilter }));
    dispatch(fetchDonationStats());
  }, [dispatch, currentPage, searchQuery, typeFilter, statusFilter, dateFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleEdit = (donation) => {
    setEditingDonation(donation);
    reset({
      ...initialFormData,
      donorName: donation.donorName,
      donorEmail: donation.donorEmail,
      donorPhone: donation.donorPhone,
      amount: donation.amount,
      type: donation.type,
      paymentMethod: donation.paymentMethod,
      transactionId: donation.transactionId,
      status: donation.status,
      isAnonymous: donation.isAnonymous,
      message: donation.message,
      projectId: donation.projectId,
      isRecurring: donation.isRecurring,
      recurringInterval: donation.recurringInterval,
      notes: donation.notes,
    });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا التبرع؟')) {
      try {
        await dispatch(deleteDonation(id)).unwrap();
        toast.success('تم الحذف بنجاح');
      } catch (error) {
        toast.error('فشل في الحذف');
      }
    }
  };

  const handleViewDetail = (donation) => {
    setShowDetail(donation);
  };

  const handleCloseDetail = () => {
    setShowDetail(null);
  };

  const handleVerify = (donation) => {
    setShowVerify(donation);
    setVerifyData({ receiptNumber: donation.receiptNumber || '', notes: '' });
  };

  const handleCloseVerify = () => {
    setShowVerify(null);
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (!verifyData.receiptNumber.trim()) return;
    try {
      await dispatch(verifyDonation({ id: showVerify._id, data: verifyData })).unwrap();
      toast.success('تم التحقق وإصدار الإيصال بنجاح');
      setShowVerify(null);
    } catch (error) {
      toast.error('فشل في التحقق');
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data };
      if (editingDonation) {
        await dispatch(updateDonation({ id: editingDonation._id, data: payload })).unwrap();
        toast.success('تم تحديث التبرع بنجاح');
      } else {
        await dispatch(createDonation(payload)).unwrap();
        toast.success('تم إضافة التبرع بنجاح');
      }
      setShowForm(false);
      setEditingDonation(null);
      reset(initialFormData);
    } catch (error) {
      toast.error(error?.message || 'فشل في الحفظ');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingDonation(null);
    reset(initialFormData);
  };

  const getTypeInfo = (type) => donationTypes.find(t => t.value === type) || donationTypes[0];
  const getStatusInfo = (status) => statusOptions.find(s => s.value === status) || statusOptions[0];
  const getPaymentMethodLabel = (method) => paymentMethods.find(p => p.value === method)?.label || method;

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', minimumFractionDigits: 0 }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatDateTime = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('ar-SA');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">إدارة التبرعات</h1>
            <p className="text-gray-600 mt-1">إدارة التبرعات، الإحصائيات، التحقق والإيصالات</p>
          </div>
          <button
            onClick={() => { setEditingDonation(null); reset(initialFormData); setShowForm(true); }}
            className="px-4 py-2 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors flex items-center gap-2"
          >
            <FiPlus className="text-lg" />
            <span>إضافة تبرع جديد</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <nav className="flex border-b border-gray-100 overflow-x-auto" aria-label="أقسام التبرعات">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-scout-blue-600 text-scout-blue-600 bg-scout-blue-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="text-lg" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>

          {/* Donations Tab */}
          {activeTab === 'donations' && (
            <div className="p-6 space-y-6">
              {/* Filters & Search */}
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <FiSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث في اسم المتبرع، البريد، رقم المعاملة، الإيصال..."
                      className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={typeFilter}
                    onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
                    className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white min-w-[160px]"
                  >
                    <option value="all">جميع الأنواع</option>
                    {donationTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white min-w-[160px]"
                  >
                    <option value="all">جميع الحالات</option>
                    {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <select
                    value={dateFilter}
                    onChange={(e) => { setDateFilter(e.target.value); setCurrentPage(1); }}
                    className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white min-w-[160px]"
                  >
                    <option value="all">كل الوقت</option>
                    <option value="today">اليوم</option>
                    <option value="week">هذا الأسبوع</option>
                    <option value="month">هذا الشهر</option>
                    <option value="year">هذا العام</option>
                  </select>
                </div>
              </form>

              {/* Donations Table */}
              <div className="overflow-x-auto">
                {loading ? (
                  <div className="p-8 text-center">
                    <FiRefreshCw className="text-3xl text-scout-blue-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-500">جاري تحميل التبرعات...</p>
                  </div>
                ) : (donations || []).length === 0 ? (
                  <div className="p-12 text-center">
                    <FiHeart className="text-4xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">لا يوجد تبرعات</h3>
                    <p className="text-gray-500 mb-6">ابدأ بإضافة أول تبرع</p>
                    <button
                      onClick={() => { setEditingDonation(null); reset(initialFormData); setShowForm(true); }}
                      className="px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors inline-flex items-center gap-2"
                    >
                      <FiPlus />
                      <span>إضافة تبرع جديد</span>
                    </button>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                        <th className="py-3 px-4">المتبرع</th>
                        <th className="py-3 px-4">النوع</th>
                        <th className="py-3 px-4">المبلغ</th>
                        <th className="py-3 px-4">طريقة الدفع</th>
                        <th className="py-3 px-4">الحالة</th>
                        <th className="py-3 px-4">الإيصال</th>
                        <th className="py-3 px-4">التاريخ</th>
                        <th className="py-3 px-4 w-56">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {donations.map((donation) => (
                        <tr key={donation._id} className="hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-lg">
                                {donation.isAnonymous ? 'م' : donation.donorName?.[0]}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900 text-sm">
                                  {donation.isAnonymous ? 'متبرع مجهول' : donation.donorName}
                                </div>
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                  <FiMail className="text-xs" />{donation.donorEmail || '-'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${getTypeInfo(donation.type).color}`}>
                              {React.createElement(getTypeInfo(donation.type).icon, { className: "text-xs" })}
                              {getTypeInfo(donation.type).label}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-lg font-semibold text-scout-green-600">
                            {formatAmount(donation.amount)}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-500">
                            {getPaymentMethodLabel(donation.paymentMethod)}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${getStatusInfo(donation.status).color}`}>
                              {React.createElement(getStatusInfo(donation.status).icon, { className: "text-xs" })}
                              {getStatusInfo(donation.status).label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {donation.receiptNumber ? (
                              <span className="font-mono text-sm text-scout-blue-600">{donation.receiptNumber}</span>
                            ) : (
                              <span className="text-gray-400 text-sm">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-500">
                            {formatDateTime(donation.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => handleViewDetail(donation)} className="p-1.5 text-gray-400 hover:text-scout-blue-600 rounded" title="عرض التفاصيل"><FiEye className="text-sm" /></button>
                              <button onClick={() => handleEdit(donation)} className="p-1.5 text-gray-400 hover:text-scout-green-600 rounded" title="تعديل"><FiEdit3 className="text-sm" /></button>
                              {donation.status === 'pending' && (
                                <button onClick={() => handleVerify(donation)} className="p-1.5 text-gray-400 hover:text-scout-purple-600 rounded" title="تحقق وإصدار إيصال"><FiCheckCircle className="text-sm" /></button>
                              )}
                              <button onClick={() => handleDelete(donation._id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded" title="حذف"><FiTrash2 className="text-sm" /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Pagination */}
              {pagination && pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    السابق
                  </button>
                  <span className="px-4 py-2 text-sm font-medium text-gray-700">
                    صفحة {currentPage} من {pagination.pages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(pagination.pages, p + 1))}
                    disabled={currentPage === pagination.pages}
                    className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    التالي
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Stats Tab */}
          {activeTab === 'stats' && (
            <div className="p-6 space-y-6">
              {stats && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { label: 'إجمالي التبرعات', value: formatAmount(stats.totalAmount), icon: FiHeart, color: 'bg-red-500', bgColor: 'bg-red-50', borderColor: 'border-red-100' },
                      { label: 'عدد التبرعات', value: stats.totalDonations?.toLocaleString('ar-SA') || 0, icon: FiActivity, color: 'bg-blue-500', bgColor: 'bg-blue-50', borderColor: 'border-blue-100' },
                      { label: 'متوسط التبرع', value: formatAmount(stats.averageDonation), icon: FiTrendingUp, color: 'bg-green-500', bgColor: 'bg-green-50', borderColor: 'border-green-100' },
                      { label: 'هذا الشهر', value: formatAmount(stats.thisMonthAmount), icon: FiCalendar, color: 'bg-purple-500', bgColor: 'bg-purple-50', borderColor: 'border-purple-100' },
                    ].map((stat, index) => (
                      <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`bg-white rounded-2xl p-6 shadow-sm border ${stat.borderColor} hover:shadow-md transition-shadow`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                          </div>
                          <div className={`${stat.bgColor} ${stat.color} p-4 rounded-xl`}>
                            <stat.icon className="text-3xl text-white" />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                      <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <FiDollarSign className="text-scout-green-600" />
                        <span>التبرعات حسب النوع</span>
                      </h3>
                      <div className="space-y-4">
                        {donationTypes.map(type => {
                          const typeStats = stats.byType?.[type.value] || { count: 0, amount: 0 };
                          const percentage = stats.totalDonations ? ((typeStats.count / stats.totalDonations) * 100).toFixed(1) : 0;
                          return (
                            <div key={type.value} className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                  <type.icon className={`text-lg ${type.color.replace('bg-', 'text-').replace('100', '600')}`} />
                                  <span className="font-medium text-gray-700">{type.label}</span>
                                </span>
                                <span className="font-semibold text-gray-900">{typeStats.count} ({formatAmount(typeStats.amount)})</span>
                              </div>
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full rounded-full bg-gradient-to-r from-scout-blue-500 to-scout-green-500" style={{ width: `${percentage}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                      <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <FiCreditCard className="text-scout-blue-600" />
                        <span>طرق الدفع</span>
                      </h3>
                      <div className="space-y-4">
                        {paymentMethods.map(method => {
                          const methodStats = stats.byPaymentMethod?.[method.value] || { count: 0, amount: 0 };
                          const percentage = stats.totalDonations ? ((methodStats.count / stats.totalDonations) * 100).toFixed(1) : 0;
                          return (
                            <div key={method.value} className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                  <FiCreditCard className="text-lg text-scout-blue-600" />
                                  <span className="font-medium text-gray-700">{method.label}</span>
                                </span>
                                <span className="font-semibold text-gray-900">{methodStats.count} ({formatAmount(methodStats.amount)})</span>
                              </div>
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full rounded-full bg-gradient-to-r from-scout-green-500 to-scout-amber-500" style={{ width: `${percentage}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 lg:col-span-2">
                      <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <FiClock className="text-scout-amber-600" />
                        <span>التبرعات الأخيرة</span>
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                              <th className="py-3 px-4">المتبرع</th>
                              <th className="py-3 px-4">النوع</th>
                              <th className="py-3 px-4">المبلغ</th>
                              <th className="py-3 px-4">الحالة</th>
                              <th className="py-3 px-4">التاريخ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {stats.recentDonations?.slice(0, 10).map((donation) => (
                              <tr key={donation._id} className="hover:bg-gray-50">
                                <td className="py-3 px-4 font-medium text-gray-900 text-sm">{donation.isAnonymous ? 'مجهول' : donation.donorName}</td>
                                <td className="py-3 px-4"><span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getTypeInfo(donation.type).color}`}>{getTypeInfo(donation.type).label}</span></td>
                                <td className="py-3 px-4 font-mono text-sm text-scout-green-600">{formatAmount(donation.amount)}</td>
                                <td className="py-3 px-4"><span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getStatusInfo(donation.status).color}`}>{getStatusInfo(donation.status).label}</span></td>
                                <td className="py-3 px-4 text-sm text-gray-500">{formatDateTime(donation.createdAt)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Verification Tab */}
          {activeTab === 'verification' && (
            <div className="p-6 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <FiCheckCircle className="text-scout-purple-600" />
                  <span>التبرعات المعلقة التحقق</span>
                </h3>
                <p className="text-gray-600 mb-6">قم بمراجعة التبرعات المعلقة وإصدار الإيصالات الرسمية</p>
                <div className="overflow-x-auto">
                  {(donations || []).filter(d => d.status === 'pending').length === 0 ? (
                    <div className="p-12 text-center">
                      <FiCheckCircle className="text-4xl text-green-400 mx-auto mb-4" />
                      <h4 className="text-lg font-medium text-gray-900 mb-2">لا توجد تبرعات معلقة</h4>
                      <p className="text-gray-500">جميع التبرعات تم التحقق منها</p>
                    </div>
                  ) : (
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                          <th className="py-3 px-4">المتبرع</th>
                          <th className="py-3 px-4">النوع</th>
                          <th className="py-3 px-4">المبلغ</th>
                          <th className="py-3 px-4">طريقة الدفع</th>
                          <th className="py-3 px-4">رقم المعاملة</th>
                          <th className="py-3 px-4">التاريخ</th>
                          <th className="py-3 px-4 w-40">إجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {(donations || []).filter(d => d.status === 'pending').map((donation) => (
                          <tr key={donation._id} className="hover:bg-gray-50">
                            <td className="py-3 px-4 font-medium text-gray-900 text-sm">{donation.isAnonymous ? 'مجهول' : donation.donorName}</td>
                            <td className="py-3 px-4"><span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getTypeInfo(donation.type).color}`}>{getTypeInfo(donation.type).label}</span></td>
                            <td className="py-3 px-4 font-mono text-sm text-scout-green-600">{formatAmount(donation.amount)}</td>
                            <td className="py-3 px-4 text-sm text-gray-500">{getPaymentMethodLabel(donation.paymentMethod)}</td>
                            <td className="py-3 px-4 font-mono text-sm text-gray-500">{donation.transactionId || '-'}</td>
                            <td className="py-3 px-4 text-sm text-gray-500">{formatDateTime(donation.createdAt)}</td>
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-1">
                                <button onClick={() => handleViewDetail(donation)} className="p-1.5 text-gray-400 hover:text-scout-blue-600 rounded" title="عرض التفاصيل"><FiEye className="text-sm" /></button>
                                <button onClick={() => handleVerify(donation)} className="px-3 py-1.5 text-sm bg-scout-purple-600 text-white rounded-lg hover:bg-scout-purple-700 flex items-center gap-1"><FiCheckCircle className="text-xs" /><span>تحقق</span></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Donation Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto bg-black/50"
            onClick={handleCancel}
          >
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">{editingDonation ? 'تعديل التبرع' : 'إضافة تبرع جديد'}</h2>
                <button onClick={handleCancel} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><FiX className="text-xl" /></button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiUser className="text-scout-blue-600" />
                    <span>معلومات المتبرع</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">اسم المتبرع</label><input {...register('donorName')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="اسم المتبرع" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label><input type="email" {...register('donorEmail')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="email@example.com" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف</label><input type="tel" {...register('donorPhone')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="05xxxxxxxx" /></div>
                    <div><label className="flex items-center gap-2"><input type="checkbox" {...register('isAnonymous')} className="w-4 h-4 text-scout-blue-600 rounded border-gray-300 focus:ring-scout-blue-500" /> <span className="text-sm text-gray-700">متبرع مجهول</span></label></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiHeart className="text-red-500" />
                    <span>تفاصيل التبرع</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">المبلغ *</label><input type="number" {...register('amount', { required: true, min: 1 })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="100" />{errors.amount && <p className="text-red-500 text-sm mt-1">مطلوب</p>}</div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">نوع التبرع *</label><select {...register('type', { required: true })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 bg-white">{donationTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}</select>{errors.type && <p className="text-red-500 text-sm mt-1">مطلوب</p>}</div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">طريقة الدفع *</label><select {...register('paymentMethod', { required: true })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 bg-white">{paymentMethods.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}</select>{errors.paymentMethod && <p className="text-red-500 text-sm mt-1">مطلوب</p>}</div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">رقم المعاملة</label><input {...register('transactionId')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="رقم مرجعي للبنك/البوابة" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">المشروع (اختياري)</label><input {...register('projectId')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="كود المشروع" /></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiClock className="text-scout-amber-600" />
                    <span>الحالة والتحقق</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label><select {...register('status')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 bg-white">{statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></div>
                    <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">رسالة المتبرع</label><textarea {...register('message')} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="أي رسالة من المتبرع" /></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiActivity className="text-scout-green-600" />
                    <span>إعدادات دورية (اختياري)</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="flex items-center gap-2"><input type="checkbox" {...register('isRecurring')} className="w-4 h-4 text-scout-blue-600 rounded border-gray-300 focus:ring-scout-blue-500" /> <span className="text-sm text-gray-700">تبرع دوري</span></label></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">فترة التكرار</label><select {...register('recurringInterval')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 bg-white"><option value="monthly">شهري</option><option value="quarterly">ربع سنوي</option><option value="yearly">سنوي</option></select></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiInfo className="text-scout-gray-600" />
                    <span>ملاحظات إدارية</span>
                  </h3>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات</label><textarea {...register('notes')} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="ملاحظات داخلية..." /></div>
                </div>

                <div className="sticky bottom-0 bg-white border-t border-gray-100 p-6 flex items-center justify-end gap-4">
                  <button type="button" onClick={handleCancel} className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200">إلغاء</button>
                  <button type="submit" disabled={isSubmitting || !isValid} className="px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 disabled:opacity-50 flex items-center gap-2"><FiSave /><span>{isSubmitting ? 'جاري الحفظ...' : (editingDonation ? 'تحديث' : 'إضافة')}</span></button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Donation Detail Modal */}
      <AnimatePresence>
        {showDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/50"
            onClick={handleCloseDetail}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">تفاصيل التبرع</h2>
                <button onClick={handleCloseDetail} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><FiX className="text-xl" /></button>
              </div>
              <div className="p-6 space-y-6">
                <div className="p-4 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold">{formatAmount(showDetail.amount)}</h3>
                      <p className="text-red-100 mt-1">{getTypeInfo(showDetail.type).label}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-xl text-sm font-medium ${getStatusInfo(showDetail.status).color.replace('100', '200').replace('700', '600')} bg-white/20`}>
                      {getStatusInfo(showDetail.status).label}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'المتبرع', value: showDetail.isAnonymous ? 'متبرع مجهول' : showDetail.donorName, icon: FiUser },
                    { label: 'البريد الإلكتروني', value: showDetail.donorEmail || '-', icon: FiMail },
                    { label: 'الهاتف', value: showDetail.donorPhone || '-', icon: FiPhone },
                    { label: 'طريقة الدفع', value: getPaymentMethodLabel(showDetail.paymentMethod), icon: FiCreditCard },
                    { label: 'رقم المعاملة', value: showDetail.transactionId || '-', icon: FiShield },
                    { label: 'رقم الإيصال', value: showDetail.receiptNumber || '-', icon: FiAward },
                    { label: 'المشروع', value: showDetail.projectId || '-', icon: FiShield },
                    { label: 'تاريخ التبرع', value: formatDateTime(showDetail.createdAt), icon: FiClock },
                    { label: 'تاريخ التحقق', value: showDetail.verifiedAt ? formatDateTime(showDetail.verifiedAt) : '-', icon: FiCheckCircle },
                    { label: 'دوري', value: showDetail.isRecurring ? 'نعم' : 'لا', icon: FiActivity },
                  ].map(item => (
                    <div key={item.label} className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 flex items-center gap-1">{React.createElement(item.icon, { className: 'text-sm' })} {item.label}</p>
                      <p className="font-medium text-gray-900 mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>

                {showDetail.message && (
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-xs text-blue-700 flex items-center gap-1"><FiMail className="text-sm" /> رسالة المتبرع</p>
                    <p className="font-medium text-gray-900 mt-1">{showDetail.message}</p>
                  </div>
                )}

                {showDetail.notes && (
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500">ملاحظات إدارية</p>
                    <p className="font-medium text-gray-900 mt-1">{showDetail.notes}</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Verify Modal */}
      <AnimatePresence>
        {showVerify && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={handleCloseVerify}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><FiCheckCircle className="text-scout-purple-600" /> التحقق من التبرع وإصدار الإيصال</h3>
              <p className="text-gray-600 mb-6">المتبرع: {showVerify.isAnonymous ? 'مجهول' : showVerify.donorName} - المبلغ: {formatAmount(showVerify.amount)}</p>
              <form onSubmit={handleVerifySubmit} className="space-y-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">رقم الإيصال *</label><input value={verifyData.receiptNumber} onChange={e => setVerifyData({...verifyData, receiptNumber: e.target.value})} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="سيتم توليده تلقائياً إذا ترك فارغاً" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات التحقق</label><textarea value={verifyData.notes} onChange={e => setVerifyData({...verifyData, notes: e.target.value})} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="ملاحظات داخلية عن التحقق" /></div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={handleCloseVerify} className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200">إلغاء</button>
                  <button type="submit" className="flex-1 px-4 py-2 bg-scout-purple-600 text-white rounded-xl font-medium hover:bg-scout-purple-700 flex items-center justify-center gap-2"><FiCheckCircle /><span>تحقق وإصدار إيصال</span></button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}