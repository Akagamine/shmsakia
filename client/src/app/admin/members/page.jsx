'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '@/components/layout/AdminLayout';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiUsers,
  FiPlus,
  FiSearch,
  FiFilter,
  FiEdit3,
  FiTrash2,
  FiEye,
  FiMoreVertical,
  FiX,
  FiSave,
  FiAward,
  FiCreditCard,
  FiCalendar,
  FiMail,
  FiPhone,
  FiMapPin,
  FiUser,
  FiShield,
  FiStar,
  FiDownload,
  FiUpload,
  FiRefreshCw,
  FiTrendingUp,
  FiActivity,
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiChevronDown,
  FiChevronUp
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { fetchMembers, fetchMemberStats, createMember, updateMember, deleteMember, renewMembership, addBadge } from '@/store/slices/memberSlice';

const rankOptions = [
  { value: 'zahrat', label: 'زهرات', ageRange: '7-11', color: 'bg-pink-100 text-pink-700', icon: FiStar },
  { value: 'ashbal', label: 'أشبال', ageRange: '12-15', color: 'bg-yellow-100 text-yellow-700', icon: FiActivity },
  { value: 'kashafa', label: 'كشافة', ageRange: '15-18', color: 'bg-green-100 text-green-700', icon: FiAward },
  { value: 'jawala', label: 'جوالة', ageRange: '18-25', color: 'bg-blue-100 text-blue-700', icon: FiShield },
  { value: 'quada', label: 'قادة', ageRange: '25+', color: 'bg-purple-100 text-purple-700', icon: FiAward },
  { value: 'ruwad', label: 'رواد', ageRange: '35+', color: 'bg-red-100 text-red-700', icon: FiTrendingUp },
];

const statusOptions = [
  { value: 'active', label: 'مفعل', color: 'bg-green-100 text-green-700' },
  { value: 'pending', label: 'معلق', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'expired', label: 'منتهي', color: 'bg-red-100 text-red-700' },
  { value: 'suspended', label: 'موقوف', color: 'bg-gray-100 text-gray-700' },
];

const paymentStatusOptions = [
  { value: 'paid', label: 'مدفوع', color: 'bg-green-100 text-green-700' },
  { value: 'partial', label: 'جزئي', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'pending', label: 'معلق', color: 'bg-blue-100 text-blue-700' },
  { value: 'overdue', label: 'متأخر', color: 'bg-red-100 text-red-700' },
];

const initialFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  nationalId: '',
  dateOfBirth: '',
  gender: 'male',
  rank: 'ashbal',
  unit: '',
  address: '',
  emergencyContact: '',
  emergencyPhone: '',
  medicalInfo: '',
  guardianName: '',
  guardianPhone: '',
  guardianEmail: '',
  membershipStartDate: '',
  membershipEndDate: '',
  paymentStatus: 'pending',
  amountPaid: 0,
  totalAmount: 0,
  notes: '',
};

const tabs = [
  { id: 'members', label: 'الأعضاء', icon: FiUsers },
  { id: 'stats', label: 'إحصائيات', icon: FiTrendingUp },
  { id: 'badges', label: 'الأوسمة والشارات', icon: FiAward },
  { id: 'payments', label: 'المدفوعات', icon: FiCreditCard },
];

export default function AdminMembersPage() {
  const dispatch = useDispatch();
  const { members, loading, stats, pagination } = useSelector((state) => state.member);
  const [activeTab, setActiveTab] = useState('members');
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [showDetail, setShowDetail] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [rankFilter, setRankFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMemberForBadge, setSelectedMemberForBadge] = useState(null);
  const [badgeForm, setBadgeForm] = useState({ name: '', description: '', icon: '' });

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
    dispatch(fetchMembers({ page: currentPage, limit: 10, search: searchQuery, rank: rankFilter, status: statusFilter }));
    dispatch(fetchMemberStats());
  }, [dispatch, currentPage, searchQuery, rankFilter, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleEdit = (member) => {
    setEditingMember(member);
    reset({
      ...initialFormData,
      firstName: member.firstName,
      lastName: member.lastName,
      email: member.email,
      phone: member.phone,
      nationalId: member.nationalId,
      dateOfBirth: member.dateOfBirth ? member.dateOfBirth.split('T')[0] : '',
      gender: member.gender,
      rank: member.rank,
      unit: member.unit,
      address: member.address,
      emergencyContact: member.emergencyContact,
      emergencyPhone: member.emergencyPhone,
      medicalInfo: member.medicalInfo,
      guardianName: member.guardianName,
      guardianPhone: member.guardianPhone,
      guardianEmail: member.guardianEmail,
      membershipStartDate: member.membershipStartDate ? member.membershipStartDate.split('T')[0] : '',
      membershipEndDate: member.membershipEndDate ? member.membershipEndDate.split('T')[0] : '',
      paymentStatus: member.paymentStatus,
      amountPaid: member.amountPaid || 0,
      totalAmount: member.totalAmount || 0,
      notes: member.notes,
    });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العضو؟')) {
      try {
        await dispatch(deleteMember(id)).unwrap();
        toast.success('تم الحذف بنجاح');
      } catch (error) {
        toast.error('فشل في الحذف');
      }
    }
  };

  const handleViewDetail = (member) => {
    setShowDetail(member);
  };

  const handleCloseDetail = () => {
    setShowDetail(null);
  };

  const handleAddBadge = (member) => {
    setSelectedMemberForBadge(member);
    setBadgeForm({ name: '', description: '', icon: '' });
  };

  const handleBadgeSubmit = async (e) => {
    e.preventDefault();
    if (!badgeForm.name.trim()) return;
    try {
      await dispatch(addBadge({ memberId: selectedMemberForBadge._id, badge: badgeForm })).unwrap();
      toast.success('تم إضافة الوسام بنجاح');
      setSelectedMemberForBadge(null);
    } catch (error) {
      toast.error('فشل في إضافة الوسام');
    }
  };

  const handleRenew = async (member) => {
    const duration = prompt('مدة التجديد بالأشهر (افتراضي 12):', '12');
    if (duration) {
      try {
        await dispatch(renewMembership({ memberId: member._id, duration: parseInt(duration) })).unwrap();
        toast.success('تم تجديد العضوية بنجاح');
      } catch (error) {
        toast.error('فشل في تجديد العضوية');
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data };
      if (editingMember) {
        await dispatch(updateMember({ id: editingMember._id, data: payload })).unwrap();
        toast.success('تم تحديث العضو بنجاح');
      } else {
        await dispatch(createMember(payload)).unwrap();
        toast.success('تم إضافة العضو بنجاح');
      }
      setShowForm(false);
      setEditingMember(null);
      reset(initialFormData);
    } catch (error) {
      toast.error(error?.message || 'فشل في الحفظ');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingMember(null);
    reset(initialFormData);
  };

  const getRankInfo = (rank) => rankOptions.find(r => r.value === rank) || rankOptions[0];
  const getStatusInfo = (status) => statusOptions.find(s => s.value === status) || statusOptions[0];
  const getPaymentStatusInfo = (status) => paymentStatusOptions.find(s => s.value === status) || paymentStatusOptions[0];

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return '-';
    const today = new Date();
    const birth = new Date(dateOfBirth);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  };

  const isMembershipExpiring = (endDate) => {
    if (!endDate) return false;
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30 && diffDays > 0;
  };

  const isMembershipExpired = (endDate) => {
    if (!endDate) return false;
    return new Date(endDate) < new Date();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">إدارة الأعضاء</h1>
            <p className="text-gray-600 mt-1">إدارة الأعضاء، الإحصائيات، الأوسمة والمدفوعات</p>
          </div>
          <button
            onClick={() => { setEditingMember(null); reset(initialFormData); setShowForm(true); }}
            className="px-4 py-2 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors flex items-center gap-2"
          >
            <FiPlus className="text-lg" />
            <span>إضافة عضو جديد</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <nav className="flex border-b border-gray-100 overflow-x-auto" aria-label="أقسام الأعضاء">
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

          {/* Members Tab */}
          {activeTab === 'members' && (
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
                      placeholder="ابحث في الاسم، البريد، الهوية، الفرقة..."
                      className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={rankFilter}
                    onChange={(e) => { setRankFilter(e.target.value); setCurrentPage(1); }}
                    className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white min-w-[180px]"
                  >
                    <option value="all">جميع الرتب</option>
                    {rankOptions.map(r => <option key={r.value} value={r.value}>{r.label} ({r.ageRange})</option>)}
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                    className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white min-w-[180px]"
                  >
                    <option value="all">جميع الحالات</option>
                    {statusOptions.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              </form>

              {/* Members Table */}
              <div className="overflow-x-auto">
                {loading ? (
                  <div className="p-8 text-center">
                    <FiRefreshCw className="text-3xl text-scout-blue-600 animate-spin mx-auto mb-4" />
                    <p className="text-gray-500">جاري تحميل الأعضاء...</p>
                  </div>
                ) : (members?.length ?? 0) === 0 ? (
                  <div className="p-12 text-center">
                    <FiUsers className="text-4xl text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">لا يوجد أعضاء</h3>
                    <p className="text-gray-500 mb-6">ابدأ بإضافة أول عضو</p>
                    <button
                      onClick={() => { setEditingMember(null); reset(initialFormData); setShowForm(true); }}
                      className="px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors inline-flex items-center gap-2"
                    >
                      <FiPlus />
                      <span>إضافة عضو جديد</span>
                    </button>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                        <th className="py-3 px-4">العضو</th>
                        <th className="py-3 px-4">الرتبة</th>
                        <th className="py-3 px-4">الفرقة</th>
                        <th className="py-3 px-4">العمر</th>
                        <th className="py-3 px-4">الحالة</th>
                        <th className="py-3 px-4">الدفع</th>
                        <th className="py-3 px-4">انتهاء العضوية</th>
                        <th className="py-3 px-4 w-48">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {members.map((member) => (
                        <tr key={member._id} className="hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-scout-blue-100 flex items-center justify-center text-scout-blue-600 font-bold text-lg">
                                {member.firstName?.[0]}{member.lastName?.[0]}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900 text-sm">{member.firstName} {member.lastName}</div>
                                <div className="text-xs text-gray-500">{member.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${getRankInfo(member.rank).color}`}>
                              {React.createElement(getRankInfo(member.rank).icon, { className: "text-xs" })}
                              {getRankInfo(member.rank).label}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-500">{member.unit || '-'}</td>
                          <td className="py-3 px-4 text-sm text-gray-700 font-mono">{calculateAge(member.dateOfBirth)} سنة</td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getStatusInfo(member.status).color}`}>
                              {getStatusInfo(member.status).label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusInfo(member.paymentStatus).color}`}>
                              {getPaymentStatusInfo(member.paymentStatus).label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {member.membershipEndDate ? (
                              <span className={`text-sm font-mono ${isMembershipExpired(member.membershipEndDate) ? 'text-red-600' : isMembershipExpiring(member.membershipEndDate) ? 'text-amber-600' : 'text-gray-700'}`}>
                                {new Date(member.membershipEndDate).toLocaleDateString('ar-SA')}
                                {isMembershipExpired(member.membershipEndDate) && ' (منتهي)'}
                                {isMembershipExpiring(member.membershipEndDate) && ' (قريباً)'}
                              </span>
                            ) : (
                              <span className="text-gray-400 text-sm">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => handleViewDetail(member)} className="p-1.5 text-gray-400 hover:text-scout-blue-600 rounded" title="عرض التفاصيل"><FiEye className="text-sm" /></button>
                              <button onClick={() => handleEdit(member)} className="p-1.5 text-gray-400 hover:text-scout-green-600 rounded" title="تعديل"><FiEdit3 className="text-sm" /></button>
                              <button onClick={() => handleRenew(member)} className="p-1.5 text-gray-400 hover:text-scout-amber-600 rounded" title="تجديد"><FiCalendar className="text-sm" /></button>
                              <button onClick={() => handleAddBadge(member)} className="p-1.5 text-gray-400 hover:text-scout-purple-600 rounded" title="إضافة وسام"><FiAward className="text-sm" /></button>
                              <button onClick={() => handleDelete(member._id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded" title="حذف"><FiTrash2 className="text-sm" /></button>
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
                      { label: 'إجمالي الأعضاء', value: stats.totalMembers, icon: FiUsers, color: 'bg-blue-500', bgColor: 'bg-blue-50', borderColor: 'border-blue-100' },
                      { label: 'الأعضاء النشطين', value: stats.activeMembers, icon: FiCheckCircle, color: 'bg-green-500', bgColor: 'bg-green-50', borderColor: 'border-green-100' },
                      { label: 'العضويات المنتهية', value: stats.expiredMembers, icon: FiAlertCircle, color: 'bg-red-500', bgColor: 'bg-red-50', borderColor: 'border-red-100' },
                      { label: 'إجمالي المدفوعات', value: `${stats.totalRevenue?.toLocaleString('ar-SA') || 0} ر.س`, icon: FiCreditCard, color: 'bg-amber-500', bgColor: 'bg-amber-50', borderColor: 'border-amber-100' },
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
                        <FiActivity className="text-scout-blue-600" />
                        <span>توزيع الأعضاء حسب الرتب</span>
                      </h3>
                      <div className="space-y-4">
                        {rankOptions.map(rank => {
                          const count = stats.byRank?.[rank.value] || 0;
                          const percentage = stats.totalMembers ? ((count / stats.totalMembers) * 100).toFixed(1) : 0;
                          return (
                            <div key={rank.value} className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                  <rank.icon className={`text-lg ${rank.color.replace('bg-', 'text-').replace('100', '600')}`} />
                                  <span className="font-medium text-gray-700">{rank.label}</span>
                                </span>
                                <span className="font-semibold text-gray-900">{count} ({percentage}%)</span>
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
                        <FiAlertTriangle className="text-scout-amber-600" />
                        <span>العضويات القريبة من الانتهاء (30 يوم)</span>
                      </h3>
                      <div className="space-y-3">
                        {stats.expiringSoon?.slice(0, 10).map((member) => (
                          <div key={member._id} className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold text-sm">
                                {member.firstName?.[0]}{member.lastName?.[0]}
                              </div>
                              <div>
                                <div className="font-medium text-gray-900 text-sm">{member.firstName} {member.lastName}</div>
                                <div className="text-xs text-gray-500">{getRankInfo(member.rank).label}</div>
                              </div>
                            </div>
                            <span className="text-sm font-medium text-amber-700">
                              {new Date(member.membershipEndDate).toLocaleDateString('ar-SA')}
                            </span>
                          </div>
                        ))}
                        {(!stats.expiringSoon || stats.expiringSoon.length === 0) && (
                          <p className="text-center text-gray-500 py-4">لا توجد عضويات قريبة من الانتهاء</p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Badges Tab */}
          {activeTab === 'badges' && (
            <div className="p-6 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <FiAward className="text-scout-purple-600" />
                  <span>إدارة الأوسمة والشارات</span>
                </h3>
                <p className="text-gray-600 mb-6">اختر عضواً من القائمة لإضافة وسام أو شارة جديدة</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {members.slice(0, 12).map(member => (
                    <button
                      key={member._id}
                      onClick={() => handleAddBadge(member)}
                      className="p-4 border-2 rounded-xl text-right hover:border-scout-blue-300 hover:bg-scout-blue-50 transition-colors"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-full bg-scout-blue-100 flex items-center justify-center text-scout-blue-600 font-bold text-lg">
                          {member.firstName?.[0]}{member.lastName?.[0]}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{member.firstName} {member.lastName}</div>
                          <span className={`text-xs px-2 py-1 rounded-full ${getRankInfo(member.rank).color}`}>{getRankInfo(member.rank).label}</span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-500">أوسمة: {member.badges?.length || 0}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Payments Tab */}
          {activeTab === 'payments' && (
            <div className="p-6 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <FiCreditCard className="text-scout-green-600" />
                  <span>إدارة المدفوعات</span>
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                        <th className="py-3 px-4">العضو</th>
                        <th className="py-3 px-4">الرتبة</th>
                        <th className="py-3 px-4">المبلغ الكلي</th>
                        <th className="py-3 px-4">المدفوع</th>
                        <th className="py-3 px-4">المتبقي</th>
                        <th className="py-3 px-4">الحالة</th>
                        <th className="py-3 px-4">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {members.map(member => (
                        <tr key={member._id} className="hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium text-gray-900 text-sm">{member.firstName} {member.lastName}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getRankInfo(member.rank).color}`}>
                              {getRankInfo(member.rank).label}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-700 font-mono">{member.totalAmount?.toLocaleString('ar-SA') || 0} ر.س</td>
                          <td className="py-3 px-4 text-sm text-green-700 font-mono">{member.amountPaid?.toLocaleString('ar-SA') || 0} ر.س</td>
                          <td className="py-3 px-4 text-sm text-red-700 font-mono">{(member.totalAmount - member.amountPaid)?.toLocaleString('ar-SA') || 0} ر.س</td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusInfo(member.paymentStatus).color}`}>
                              {getPaymentStatusInfo(member.paymentStatus).label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-2">
                              <button className="px-3 py-1.5 text-xs bg-scout-blue-600 text-white rounded-lg hover:bg-scout-blue-700">تسجيل دفعة</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Member Form Modal */}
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
              className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">{editingMember ? 'تعديل العضو' : 'إضافة عضو جديد'}</h2>
                <button onClick={handleCancel} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><FiX className="text-xl" /></button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiUser className="text-scout-blue-600" />
                    <span>معلومات شخصية</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">الاسم الأول *</label><input {...register('firstName', { required: true })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="الاسم الأول" />{errors.firstName && <p className="text-red-500 text-sm mt-1">مطلوب</p>}</div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">الاسم الأخير *</label><input {...register('lastName', { required: true })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="الاسم الأخير" />{errors.lastName && <p className="text-red-500 text-sm mt-1">مطلوب</p>}</div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label><input type="email" {...register('email')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="email@example.com" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">رقم الهاتف *</label><input type="tel" {...register('phone', { required: true })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="05xxxxxxxx" />{errors.phone && <p className="text-red-500 text-sm mt-1">مطلوب</p>}</div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">الهوية الوطنية</label><input {...register('nationalId')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="رقم الهوية" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الميلاد *</label><input type="date" {...register('dateOfBirth', { required: true })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" />{errors.dateOfBirth && <p className="text-red-500 text-sm mt-1">مطلوب</p>}</div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">الجنس</label><select {...register('gender')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 bg-white"><option value="male">ذكر</option><option value="female">أنثى</option></select></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiShield className="text-scout-green-600" />
                    <span>معلومات كشفية</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">الرتبة *</label>
                      <select {...register('rank', { required: true })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 bg-white">
                        {rankOptions.map(r => <option key={r.value} value={r.value}>{r.label} ({r.ageRange} سنة)</option>)}
                      </select>
                      {errors.rank && <p className="text-red-500 text-sm mt-1">مطلوب</p>}
                    </div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">الفرقة/الوحدة</label><input {...register('unit')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="اسم الفرقة" /></div>
                    <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label><textarea {...register('address')} rows={2} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="العنوان الكامل" /></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiPhone className="text-scout-amber-600" />
                    <span>جهة اتصال للطوارئ</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">اسم جهة الاتصال</label><input {...register('emergencyContact')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="الاسم" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">هاتف جهة الاتصال</label><input type="tel" {...register('emergencyPhone')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="رقم الهاتف" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني</label><input type="email" {...register('emergencyEmail')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="البريد" /></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiAward className="text-scout-purple-600" />
                    <span>معلومات العضوية والدفع</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">تاريخ بداية العضوية</label><input type="date" {...register('membershipStartDate')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">تاريخ انتهاء العضوية</label><input type="date" {...register('membershipEndDate')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">حالة الدفع</label><select {...register('paymentStatus')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 bg-white">{paymentStatusOptions.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}</select></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">المبلغ الكلي</label><input type="number" {...register('totalAmount')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="0" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">المبلغ المدفوع</label><input type="number" {...register('amountPaid')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="0" /></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiMail className="text-scout-green-600" />
                    <span>معلومات ولي الأمر (للقصر)</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">اسم ولي الأمر</label><input {...register('guardianName')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">هاتف ولي الأمر</label><input type="tel" {...register('guardianPhone')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">بريد ولي الأمر</label><input type="email" {...register('guardianEmail')} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" /></div>
                  </div>
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                    <FiActivity className="text-scout-amber-600" />
                    <span>معلومات طبية وملاحظات</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">معلومات طبية (حساسية، أدوية، حالات طبية)</label><textarea {...register('medicalInfo')} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="أي معلومات طبية مهمة..." /></div>
                    <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات إدارية</label><textarea {...register('notes')} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="ملاحظات داخلية..." /></div>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-white border-t border-gray-100 p-6 flex items-center justify-end gap-4">
                  <button type="button" onClick={handleCancel} className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200">إلغاء</button>
                  <button type="submit" disabled={isSubmitting || !isValid} className="px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 disabled:opacity-50 flex items-center gap-2"><FiSave /><span>{isSubmitting ? 'جاري الحفظ...' : (editingMember ? 'تحديث' : 'إضافة')}</span></button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Member Detail Modal */}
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
                <h2 className="text-xl font-bold text-gray-900">تفاصيل العضو</h2>
                <button onClick={handleCloseDetail} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"><FiX className="text-xl" /></button>
              </div>
              <div className="p-6 space-y-6">
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                  <div className="w-20 h-20 rounded-full bg-scout-blue-100 flex items-center justify-center text-scout-blue-600 font-bold text-2xl">
                    {showDetail.firstName?.[0]}{showDetail.lastName?.[0]}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{showDetail.firstName} {showDetail.lastName}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                      <span className="flex items-center gap-1"><FiMail />{showDetail.email}</span>
                      <span className="flex items-center gap-1"><FiPhone />{showDetail.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'الرتبة', value: getRankInfo(showDetail.rank).label, icon: FiShield },
                    { label: 'الفرقة', value: showDetail.unit || '-', icon: FiUsers },
                    { label: 'العمر', value: `${calculateAge(showDetail.dateOfBirth)} سنة`, icon: FiCalendar },
                    { label: 'الجنس', value: showDetail.gender === 'male' ? 'ذكر' : 'أنثى', icon: FiUser },
                    { label: 'حالة العضوية', value: getStatusInfo(showDetail.status).label, icon: FiActivity },
                    { label: 'حالة الدفع', value: getPaymentStatusInfo(showDetail.paymentStatus).label, icon: FiCreditCard },
                    { label: 'بداية العضوية', value: showDetail.membershipStartDate ? new Date(showDetail.membershipStartDate).toLocaleDateString('ar-SA') : '-', icon: FiCalendar },
                    { label: 'نهاية العضوية', value: showDetail.membershipEndDate ? new Date(showDetail.membershipEndDate).toLocaleDateString('ar-SA') : '-', icon: FiCalendar },
                    { label: 'المبلغ الكلي', value: `${showDetail.totalAmount?.toLocaleString('ar-SA') || 0} ر.س`, icon: FiCreditCard },
                    { label: 'المبلغ المدفوع', value: `${showDetail.amountPaid?.toLocaleString('ar-SA') || 0} ر.س`, icon: FiCheckCircle },
                    { label: 'الهوية', value: showDetail.nationalId || '-', icon: FiShield },
                    { label: 'تاريخ التسجيل', value: showDetail.createdAt ? new Date(showDetail.createdAt).toLocaleDateString('ar-SA') : '-', icon: FiClock },
                  ].map(item => (
                    <div key={item.label} className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-xs text-gray-500 flex items-center gap-1">{React.createElement(item.icon, { className: 'text-sm' })} {item.label}</p>
                      <p className="font-medium text-gray-900 mt-1">{item.value}</p>
                    </div>
                  ))}
                </div>

                {showDetail.address && (
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <p className="text-xs text-gray-500 flex items-center gap-1"><FiMapPin className="text-sm" /> العنوان</p>
                    <p className="font-medium text-gray-900 mt-1">{showDetail.address}</p>
                  </div>
                )}

                {showDetail.emergencyContact && (
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <p className="text-xs text-blue-700 flex items-center gap-1"><FiPhone className="text-sm" /> جهة اتصال للطوارئ</p>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                      <div><span className="text-gray-500">الاسم:</span> <span className="font-medium text-gray-900">{showDetail.emergencyContact}</span></div>
                      <div><span className="text-gray-500">الهاتف:</span> <span className="font-medium text-gray-900">{showDetail.emergencyPhone}</span></div>
                      <div><span className="text-gray-500">البريد:</span> <span className="font-medium text-gray-900">{showDetail.emergencyEmail || '-'}</span></div>
                    </div>
                  </div>
                )}

                {showDetail.guardianName && (
                  <div className="p-4 bg-purple-50 rounded-xl border border-purple-100">
                    <p className="text-xs text-purple-700 flex items-center gap-1"><FiUser className="text-sm" /> ولي الأمر</p>
                    <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
                      <div><span className="text-gray-500">الاسم:</span> <span className="font-medium text-gray-900">{showDetail.guardianName}</span></div>
                      <div><span className="text-gray-500">الهاتف:</span> <span className="font-medium text-gray-900">{showDetail.guardianPhone}</span></div>
                      <div><span className="text-gray-500">البريد:</span> <span className="font-medium text-gray-900">{showDetail.guardianEmail || '-'}</span></div>
                    </div>
                  </div>
                )}

                {showDetail.medicalInfo && (
                  <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                    <p className="text-xs text-red-700 flex items-center gap-1"><FiAlertCircle className="text-sm" /> معلومات طبية</p>
                    <p className="font-medium text-gray-900 mt-1">{showDetail.medicalInfo}</p>
                  </div>
                )}

                {showDetail.badges && showDetail.badges.length > 0 && (
                  <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                    <p className="text-xs text-amber-700 flex items-center gap-1"><FiAward className="text-sm" /> الأوسمة والشارات ({showDetail.badges.length})</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {showDetail.badges.map((badge, i) => (
                        <span key={i} className="px-3 py-1 bg-amber-100 text-amber-700 text-sm rounded-full">{badge.name}</span>
                      ))}
                    </div>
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

      {/* Add Badge Modal */}
      <AnimatePresence>
        {selectedMemberForBadge && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setSelectedMemberForBadge(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl w-full max-w-md shadow-xl p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><FiAward className="text-scout-purple-600" /> إضافة وسام لـ {selectedMemberForBadge.firstName} {selectedMemberForBadge.lastName}</h3>
              <form onSubmit={handleBadgeSubmit} className="space-y-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">اسم الوسام/الشارة *</label><input value={badgeForm.name} onChange={e => setBadgeForm({...badgeForm, name: e.target.value})} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="مثال: وسام القيادة، شارة الإسعافات الأولية" required /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label><textarea value={badgeForm.description} onChange={e => setBadgeForm({...badgeForm, description: e.target.value})} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="وصف مختصر للوسام" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">أيقونة (اختياري)</label><input value={badgeForm.icon} onChange={e => setBadgeForm({...badgeForm, icon: e.target.value})} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500" placeholder="اسم الأيقونة أو emoji" /></div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setSelectedMemberForBadge(null)} className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200">إلغاء</button>
                  <button type="submit" className="flex-1 px-4 py-2 bg-scout-purple-600 text-white rounded-xl font-medium hover:bg-scout-purple-700">إضافة الوسام</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}