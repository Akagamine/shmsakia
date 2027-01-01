'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '@/components/layout/AdminLayout';
import { useForm, useFieldArray } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSettings,
  FiSave,
  FiX,
  FiEdit3,
  FiEye,
  FiLock,
  FiUnlock,
  FiPlus,
  FiTrash2,
  FiRefreshCw,
  FiGlobe,
  FiPhone,
  FiMail,
  FiMapPin,
  FiFacebook,
  FiTwitter,
  FiInstagram,
  FiYoutube,
  FiLinkedin,
  FiCreditCard,
  FiDollarSign,
  FiSliders,
  FiSun,
  FiMoon,
  FiMonitor,
  FiInfo,
  FiAlertCircle,
  FiCheckCircle,
  FiArrowUpRight,
  FiArrowDownRight,
  FiFileText,
  FiShield,
  FiUsers,
  FiBell,
  FiImage,
  FiLink,
  FiCode,
  FiSearch,
  FiFilter,
  FiDownload,
  FiUpload,
  FiHelpCircle,
  FiShare2,
  FiHash,
  FiToggleRight,
  FiGrid,
  FiList
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { fetchSettings, updateSetting, createSetting, deleteSetting, fetchPublicSettings } from '@/store/slices/settingsSlice';

const settingGroups = [
  { key: 'site', label: 'إعدادات الموقع', icon: FiGlobe, color: 'text-scout-blue-600', bg: 'bg-scout-blue-50' },
  { key: 'contact', label: 'معلومات التواصل', icon: FiPhone, color: 'text-scout-green-600', bg: 'bg-scout-green-50' },
  { key: 'social', label: 'وسائل التواصل', icon: FiShare2, color: 'text-scout-purple-600', bg: 'bg-scout-purple-50' },
  { key: 'donation', label: 'إعدادات التبرعات', icon: FiCreditCard, color: 'text-scout-amber-600', bg: 'bg-scout-amber-50' },
  { key: 'email', label: 'إعدادات البريد', icon: FiMail, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { key: 'appearance', label: 'المظهر والواجهة', icon: FiSliders, color: 'text-pink-600', bg: 'bg-pink-50' },
  { key: 'security', label: 'الأمان والخصوصية', icon: FiShield, color: 'text-red-600', bg: 'bg-red-50' },
  { key: 'seo', label: 'SEO ومحركات البحث', icon: FiSearch, color: 'text-teal-600', bg: 'bg-teal-50' },
];

const settingTypes = [
  { value: 'string', label: 'نص', icon: FiFileText },
  { value: 'number', label: 'رقم', icon: FiHash },
  { value: 'boolean', label: 'نعم/لا', icon: FiToggleRight },
  { value: 'json', label: 'JSON', icon: FiCode },
  { value: 'image', label: 'صورة', icon: FiImage },
  { value: 'url', label: 'رابط', icon: FiLink },
  { value: 'email', label: 'بريد إلكتروني', icon: FiMail },
  { value: 'phone', label: 'هاتف', icon: FiPhone },
  { value: 'color', label: 'لون', icon: FiSliders },
];

const initialFormData = {
  key: '',
  label: '',
  value: '',
  type: 'string',
  group: 'site',
  description: '',
  isPublic: false,
  isRequired: false,
  validation: '',
  options: '',
};

export default function AdminSettingsPage() {
  const dispatch = useDispatch();
  const { settings, loading, error } = useSelector((state) => state.settings);
  const [activeGroup, setActiveGroup] = useState('site');
  const [showForm, setShowForm] = useState(false);
  const [editingSetting, setEditingSetting] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('cards');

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

  const watchedType = watch('type');
  const watchedGroup = watch('group');

  useEffect(() => {
    dispatch(fetchSettings({ group: activeGroup }));
  }, [dispatch, activeGroup]);

  const handleEdit = (setting) => {
    setEditingSetting(setting);
    reset({
      ...initialFormData,
      key: setting.key,
      label: setting.label,
      value: setting.value,
      type: setting.type,
      group: setting.group,
      description: setting.description || '',
      isPublic: setting.isPublic || false,
      isRequired: setting.isRequired || false,
      validation: setting.validation || '',
      options: setting.options?.join(', ') || '',
    });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (key) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الإعداد؟ لا يمكن التراجع عن هذا الإجراء.')) {
      try {
        await dispatch(deleteSetting(key)).unwrap();
        toast.success('تم الحذف بنجاح');
      } catch (error) {
        toast.error('فشل في الحذف');
      }
    }
  };

  const handleToggleVisibility = async (setting) => {
    try {
      await dispatch(updateSetting({ key: setting.key, data: { isPublic: !setting.isPublic } })).unwrap();
      toast.success(`تم ${setting.isPublic ? 'إخفاء' : 'إظهار'} الإعداد للعامة`);
    } catch (error) {
      toast.error('فشل في التحديث');
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        value: watchedType === 'number' ? Number(data.value) : data.value,
        options: data.options ? data.options.split(',').map(o => o.trim()).filter(Boolean) : [],
      };

      if (editingSetting) {
        await dispatch(updateSetting({ key: editingSetting.key, data: payload })).unwrap();
        toast.success('تم تحديث الإعداد بنجاح');
      } else {
        await dispatch(createSetting(payload)).unwrap();
        toast.success('تم إنشاء الإعداد بنجاح');
      }
      setShowForm(false);
      setEditingSetting(null);
      reset(initialFormData);
    } catch (error) {
      toast.error(error?.message || 'فشل في الحفظ');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingSetting(null);
    reset(initialFormData);
  };

  const getGroupSettings = (groupKey) => (settings || []).filter(s => s.group === groupKey);
  const filteredSettings = getGroupSettings(activeGroup).filter(s =>
    s.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTypeInfo = (type) => settingTypes.find(t => t.value === type) || settingTypes[0];

  const renderValue = (setting) => {
    const { value, type } = setting;
    switch (type) {
      case 'boolean':
        return value ? (
          <FiCheckCircle className="text-green-500 text-xl" />
        ) : (
          <FiX className="text-red-500 text-xl" />
        );
      case 'image':
        return value ? (
          <img src={value} alt="" className="w-16 h-12 object-cover rounded-lg border border-gray-200" />
        ) : (
          <span className="text-gray-400 text-sm">لا توجد صورة</span>
        );
      case 'color':
        return (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg border border-gray-200" style={{ backgroundColor: value || '#000' }} />
            <span className="text-sm font-mono text-gray-600">{value || 'غير محدد'}</span>
          </div>
        );
      case 'json':
        return (
          <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono text-gray-700 max-w-xs block truncate">
            {typeof value === 'string' ? value : JSON.stringify(value)}
          </code>
        );
      case 'url':
      case 'email':
      case 'phone':
        return value ? (
          <a href={type === 'email' ? `mailto:${value}` : type === 'phone' ? `tel:${value}` : value}
             target="_blank" rel="noopener noreferrer"
             className="text-scout-blue-600 hover:underline text-sm truncate block max-w-xs"
          >
            {value}
          </a>
        ) : (
          <span className="text-gray-400 text-sm">غير محدد</span>
        );
      default:
        return value ? (
          <span className="text-sm text-gray-700 max-w-xs truncate block">{value}</span>
        ) : (
          <span className="text-gray-400 text-sm">غير محدد</span>
        );
    }
  };

  const renderFormInput = (setting) => {
    const { type } = setting;
    const error = errors[setting.key] || errors.value;

    switch (type) {
      case 'boolean':
        return (
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              {...register('value')}
              className="w-5 h-5 text-scout-blue-600 border-gray-300 rounded focus:ring-scout-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">مفعّل</span>
          </label>
        );
      case 'image':
        return (
          <div className="space-y-2">
            {watch('value') && (
              <img src={watch('value')} alt="Preview" className="w-32 h-24 object-cover rounded-lg border border-gray-200" />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (file) {
                  const formData = new FormData();
                  formData.append('images', file);
                  try {
                    const result = await dispatch(uploadImage(formData)).unwrap();
                    setValue('value', result.data[0].url);
                    toast.success('تم رفع الصورة بنجاح');
                  } catch (err) {
                    toast.error('فشل في رفع الصورة');
                  }
                }
              }}
              className="sr-only"
              id="setting-image-upload"
            />
            <label htmlFor="setting-image-upload" className="cursor-pointer px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors inline-flex items-center gap-2">
              <FiUpload /> {watch('value') ? 'تغيير الصورة' : 'اختر صورة'}
            </label>
          </div>
        );
      case 'color':
        return (
          <div className="flex items-center gap-3">
            <input
              type="color"
              {...register('value')}
              className="w-10 h-10 rounded-lg border border-gray-200 cursor-pointer"
            />
            <input
              type="text"
              {...register('value')}
              className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent font-mono text-sm"
              placeholder="#000000"
            />
          </div>
        );
      case 'json':
        return (
          <textarea
            {...register('value')}
            rows={6}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent font-mono text-sm"
            placeholder='{"key": "value"}'
          />
        );
      case 'number':
        return (
          <input
            type="number"
            {...register('value', { valueAsNumber: true })}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
            step="any"
          />
        );
      default:
        return (
          <input
            type={type === 'email' ? 'email' : type === 'url' ? 'url' : type === 'phone' ? 'tel' : 'text'}
            {...register('value')}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
            placeholder={`أدخل ${setting.label}`}
          />
        );
    }
  };

  const GroupIcon = (group) => {
    const iconMap = {
      site: FiGlobe,
      contact: FiPhone,
      social: FiShare2,
      donation: FiCreditCard,
      email: FiMail,
      appearance: FiSliders,
      security: FiShield,
      seo: FiSearch,
    };
    return iconMap[group] || FiSettings;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">إعدادات الموقع</h1>
            <p className="text-gray-600 mt-1">إدارة جميع إعدادات النظام مجمعة حسب الفئة</p>
          </div>
          <button
            onClick={() => { setEditingSetting(null); reset(initialFormData); setShowForm(true); }}
            className="px-4 py-2 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors flex items-center gap-2"
          >
            <FiPlus className="text-lg" />
            <span>إضافة إعداد جديد</span>
          </button>
        </div>

        {/* Groups Navigation */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto pb-2">
            <nav className="flex gap-1 p-2 min-w-max" role="tablist" aria-label="مجموعات الإعدادات">
              {settingGroups.map((group) => {
                const count = (settings || []).filter(s => s.group === group.key).length;
                const Icon = GroupIcon(group.key);
                return (
                  <button
                    key={group.key}
                    onClick={() => setActiveGroup(group.key)}
                    role="tab"
                    aria-selected={activeGroup === group.key}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${
                      activeGroup === group.key
                        ? `${group.bg} ${group.color} shadow-sm`
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="text-lg" />
                    <span>{group.label}</span>
                    <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                      activeGroup === group.key
                        ? 'bg-white/30 text-inherit'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Search & View Controls */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative w-full sm:w-64">
            <FiSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في الإعدادات..."
              className="w-full pr-10 pl-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'cards' ? 'bg-white shadow-sm text-scout-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              aria-label="عرض ك بطاقات"
            >
              <FiGrid className="text-lg" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-white shadow-sm text-scout-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              aria-label="عرض كجدول"
            >
              <FiList className="text-lg" />
            </button>
          </div>
        </div>

        {/* Settings Form Modal */}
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
                className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingSetting ? 'تعديل الإعداد' : 'إضافة إعداد جديد'}
                  </h2>
                  <button onClick={handleCancel} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                    <FiX className="text-xl" />
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">المفتاح (Key) <span className="text-red-500">*</span></label>
                        <input
                          {...register('key', { required: true, pattern: /^[a-z_][a-z0-9_]*$/ })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent font-mono text-sm"
                          placeholder="site_name"
                          disabled={editingSetting}
                        />
                        {errors.key && <p className="text-red-500 text-sm mt-1">مفتاح فريد بحروف إنجليزية صغيرة وأرقام وشرطة سفلية فقط</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">المجموعة <span className="text-red-500">*</span></label>
                        <select
                          {...register('group', { required: true })}
                          disabled={editingSetting}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white"
                        >
                          {settingGroups.map(g => <option key={g.key} value={g.key}>{g.label}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">التسمية (Label) <span className="text-red-500">*</span></label>
                      <input
                        {...register('label', { required: true })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                        placeholder="اسم الموقع"
                      />
                      {errors.label && <p className="text-red-500 text-sm mt-1">التسمية مطلوبة</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">النوع <span className="text-red-500">*</span></label>
                      <select
                        {...register('type', { required: true })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white"
                      >
                        {settingTypes.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">القيمة</label>
                      {renderFormInput({ type: watchedType, key: 'value', label: watch('label') })}
                      {errors.value && <p className="text-red-500 text-sm mt-1">{errors.value.message}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
                      <textarea
                        {...register('description')}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                        placeholder="وصف مختصر لهذا الإعداد"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">خيارات (للقوائم المنسدلة)</label>
                        <input
                          {...register('options')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                          placeholder="خيار1، خيار2، خيار3"
                        />
                        <p className="text-xs text-gray-400 mt-1">افصل الخيارات بفاصلة</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">قاعدة التحقق (Regex)</label>
                        <input
                          {...register('validation')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent font-mono text-sm"
                          placeholder="^[a-zA-Z0-9]+$"
                        />
                        <p className="text-xs text-gray-400 mt-1">تعبير منتظم للتحقق من القيمة</p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-100">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('isPublic')}
                          className="w-5 h-5 text-scout-blue-600 border-gray-300 rounded focus:ring-scout-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">عام (مرئي للزوار في API العام)</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('isRequired')}
                          className="w-5 h-5 text-scout-blue-600 border-gray-300 rounded focus:ring-scout-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">مطلوب</span>
                      </label>
                    </div>
                  </div>

                  <div className="sticky bottom-0 bg-white border-t border-gray-100 p-6 flex items-center justify-end gap-4">
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || !isValid}
                      className="px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <FiSave className="text-lg" />
                      <span>{isSubmitting ? 'جاري الحفظ...' : (editingSetting ? 'تحديث' : 'إنشاء')}</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Settings List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <FiRefreshCw className="text-3xl text-scout-blue-600 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">جاري تحميل الإعدادات...</p>
            </div>
          ) : filteredSettings.length === 0 ? (
            <div className="p-12 text-center">
              <FiSettings className="text-4xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا توجد إعدادات في هذه المجموعة</h3>
              <p className="text-gray-500 mb-6">ابدأ بإضافة إعداد جديد</p>
              <button
                onClick={() => { setEditingSetting(null); reset(initialFormData); setValue('group', activeGroup); setShowForm(true); }}
                className="px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors inline-flex items-center gap-2"
              >
                <FiPlus />
                <span>إضافة إعداد</span>
              </button>
            </div>
          ) : (
            <>
              {/* Cards View */}
              {viewMode === 'cards' && (
                <div className="p-4 space-y-4">
                  {filteredSettings.map((setting) => (
                    <motion.div
                      key={setting.key}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${settingGroups.find(g => g.key === setting.group)?.bg || 'bg-gray-100'}`}>
                          {setting.isPublic ? (
                            <FiGlobe className={`text-lg ${settingGroups.find(g => g.key === setting.group)?.color || 'text-gray-600'}`} />
                          ) : (
                            <FiLock className={`text-lg ${settingGroups.find(g => g.key === setting.group)?.color || 'text-gray-600'}`} />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <h4 className="font-semibold text-gray-900">{setting.label}</h4>
                              <p className="text-sm text-gray-500 font-mono">{setting.key}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                                setting.isPublic ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                              }`}>
                                {setting.isPublic ? 'عام' : 'خاص'}
                              </span>
                              <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700`}>
                                {settingTypes.find(t => t.value === setting.type)?.label || setting.type}
                              </span>
                            </div>
                          </div>
                          {setting.description && (
                            <p className="text-sm text-gray-600 mt-1">{setting.description}</p>
                          )}
                          <div className="mt-3 flex items-center gap-4">
                            <div className="flex-1 min-w-0">
                              <span className="text-xs text-gray-400">القيمة:</span>
                              <div className="mt-1">{renderValue(setting)}</div>
                            </div>
                            <div className="flex items-center gap-1">
                              {setting.isPublic && (
                                <button
                                  onClick={() => handleToggleVisibility(setting)}
                                  className="p-1.5 text-gray-400 hover:text-green-600 rounded hover:bg-green-50 transition-colors"
                                  title="إخفاء عن العامة"
                                >
                                  <FiEye className="text-sm" />
                                </button>
                              )}
                              <button
                                onClick={() => handleEdit(setting)}
                                className="p-1.5 text-gray-400 hover:text-scout-blue-600 rounded hover:bg-scout-blue-50 transition-colors"
                                title="تعديل"
                              >
                                <FiEdit3 className="text-sm" />
                              </button>
                              <button
                                onClick={() => handleDelete(setting.key)}
                                className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                                title="حذف"
                              >
                                <FiTrash2 className="text-sm" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Table View */}
              {viewMode === 'table' && (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                        <th className="py-3 px-4">النوع</th>
                        <th className="py-3 px-4">المفتاح</th>
                        <th className="py-3 px-4">التسمية</th>
                        <th className="py-3 px-4">القيمة</th>
                        <th className="py-3 px-4">الرؤية</th>
                        <th className="py-3 px-4">مطلوب</th>
                        <th className="py-3 px-4 w-24">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredSettings.map((setting) => (
                        <tr key={setting.key} className="hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700`}>
                              {settingTypes.find(t => t.value === setting.type)?.label || setting.type}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-sm text-gray-600">{setting.key}</td>
                          <td className="py-3 px-4 font-medium text-gray-900">{setting.label}</td>
                          <td className="py-3 px-4 max-w-xs">
                            {renderValue(setting)}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-full ${
                              setting.isPublic ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {setting.isPublic ? <FiGlobe className="text-xs" /> : <FiLock className="text-xs" />}
                              {setting.isPublic ? 'عام' : 'خاص'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {setting.isRequired ? (
                              <FiCheckCircle className="text-green-500 mx-auto" />
                            ) : (
                              <FiX className="text-gray-300 mx-auto" />
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1">
                              {setting.isPublic && (
                                <button
                                  onClick={() => handleToggleVisibility(setting)}
                                  className="p-1.5 text-gray-400 hover:text-green-600 rounded hover:bg-green-50 transition-colors"
                                  title="إخفاء عن العامة"
                                >
                                  <FiEye className="text-sm" />
                                </button>
                              )}
                              <button
                                onClick={() => handleEdit(setting)}
                                className="p-1.5 text-gray-400 hover:text-scout-blue-600 rounded hover:bg-scout-blue-50 transition-colors"
                                title="تعديل"
                              >
                                <FiEdit3 className="text-sm" />
                              </button>
                              <button
                                onClick={() => handleDelete(setting.key)}
                                className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                                title="حذف"
                              >
                                <FiTrash2 className="text-sm" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>

        {/* Quick Actions / Import Export */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FiDownload className="text-scout-blue-600" />
            <span>إجراءات سريعة</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => {
                const publicSettings = (settings || []).filter(s => s.isPublic);
                const data = JSON.stringify(publicSettings, null, 2);
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `public-settings-${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success('تم تصدير الإعدادات العامة');
              }}
              className="p-4 border border-gray-200 rounded-xl hover:border-scout-blue-500 hover:bg-scout-blue-50 transition-colors text-right"
            >
              <FiDownload className="text-2xl text-scout-blue-600 mb-2" />
              <h4 className="font-medium text-gray-900">تصدير الإعدادات العامة</h4>
              <p className="text-sm text-gray-500 mt-1">حفظ نسخة احتياطية من الإعدادات العامة</p>
            </button>
            <button
              onClick={() => {
                const data = JSON.stringify(settings, null, 2);
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `all-settings-${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success('تم تصدير جميع الإعدادات');
              }}
              className="p-4 border border-gray-200 rounded-xl hover:border-scout-green-500 hover:bg-scout-green-50 transition-colors text-right"
            >
              <FiFileText className="text-2xl text-scout-green-600 mb-2" />
              <h4 className="font-medium text-gray-900">تصدير جميع الإعدادات</h4>
              <p className="text-sm text-gray-500 mt-1">نسخة احتياطية كاملة (للمسؤولين فقط)</p>
            </button>
            <button
              className="p-4 border border-gray-200 rounded-xl hover:border-scout-purple-500 hover:bg-scout-purple-50 transition-colors text-right"
            >
              <FiUpload className="text-2xl text-scout-purple-600 mb-2" />
              <h4 className="font-medium text-gray-900">استيراد الإعدادات</h4>
              <p className="text-sm text-gray-500 mt-1">استعادة من ملف JSON (قيد التطوير)</p>
            </button>
            <button
              onClick={() => dispatch(fetchSettings({ group: activeGroup, force: true }))}
              disabled={loading}
              className="p-4 border border-gray-200 rounded-xl hover:border-scout-amber-500 hover:bg-scout-amber-50 transition-colors text-right"
            >
              <FiRefreshCw className="text-2xl text-scout-amber-600 mb-2" />
              <h4 className="font-medium text-gray-900">إعادة تحميل</h4>
              <p className="text-sm text-gray-500 mt-1">تحديث الإعدادات من الخادم</p>
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}