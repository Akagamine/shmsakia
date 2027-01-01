'use client';

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AdminLayout from '@/components/layout/AdminLayout';
import { useForm, Controller } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiImage,
  FiPlus,
  FiSearch,
  FiFilter,
  FiEdit3,
  FiTrash2,
  FiEye,
  FiMoreVertical,
  FiArrowLeft,
  FiSave,
  FiX,
  FiUpload,
  FiTag,
  FiCheck,
  FiStar,
  FiGrid,
  FiList,
  FiDownload,
  FiRefreshCw,
  FiLock,
  FiUnlock
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { fetchContent, createContent, updateContent, deleteContent, uploadImage } from '@/store/slices/contentSlice';

const categoryOptions = [
  { value: 'activities', label: 'أنشطة', color: 'bg-blue-100 text-blue-700' },
  { value: 'events', label: 'فعاليات', color: 'bg-green-100 text-green-700' },
  { value: 'camps', label: 'مخيمات', color: 'bg-amber-100 text-amber-700' },
  { value: 'training', label: 'تدريبات', color: 'bg-purple-100 text-purple-700' },
  { value: 'ceremonies', label: 'احتفالات', color: 'bg-pink-100 text-pink-700' },
  { value: 'trips', label: 'رحلات', color: 'bg-indigo-100 text-indigo-700' },
  { value: 'community', label: 'خدمة مجتمع', color: 'bg-teal-100 text-teal-700' },
  { value: 'other', label: 'أخرى', color: 'bg-gray-100 text-gray-700' },
];

const initialFormData = {
  title: '',
  slug: '',
  type: 'gallery',
  status: 'published',
  excerpt: '',
  content: '',
  featuredImage: '',
  gallery: [],
  tags: '',
  category: 'activities',
  isFeatured: false,
  publishAt: '',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
};

export default function AdminGalleryPage() {
  const dispatch = useDispatch();
  const { content, loading, pagination } = useSelector((state) => state.content);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedImages, setSelectedImages] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxImages, setLightboxImages] = useState([]);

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

  const watchedCategory = watch('category');
  const watchedStatus = watch('status');

  useEffect(() => {
    const query = {
      page: currentPage,
      limit: 12,
      search: searchQuery,
      type: 'gallery',
      status: statusFilter === 'all' ? undefined : statusFilter,
    };
    if (categoryFilter !== 'all') {
      query.category = categoryFilter;
    }
    dispatch(fetchContent(query));
  }, [dispatch, currentPage, searchQuery, categoryFilter, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    reset({
      ...initialFormData,
      title: item.title,
      slug: item.slug,
      type: item.type,
      status: item.status,
      excerpt: item.excerpt || '',
      content: item.content || '',
      featuredImage: item.featuredImage || '',
      gallery: item.gallery || [],
      tags: item.tags?.join(', ') || '',
      category: item.category || 'activities',
      isFeatured: item.isFeatured || false,
      publishAt: item.publishAt ? item.publishAt.split('T')[0] : '',
      seoTitle: item.seoTitle || '',
      seoDescription: item.seoDescription || '',
      seoKeywords: item.seoKeywords?.join(', ') || '',
    });
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الألبوم؟ سيتم حذف جميع الصور المرتبطة به.')) {
      try {
        await dispatch(deleteContent(id)).unwrap();
        toast.success('تم الحذف بنجاح');
      } catch (error) {
        toast.error('فشل في الحذف');
      }
    }
  };

  const handleImageUpload = async (files) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach(file => formData.append('images', file));
      const result = await dispatch(uploadImage(formData)).unwrap();
      const urls = result.data.map(img => img.url);
      setValue('gallery', [...watch('gallery'), ...urls]);
      toast.success(`تم رفع ${urls.length} صورة بنجاح`);
    } catch (error) {
      toast.error('فشل في رفع الصور');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFeaturedImageUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadingImage(true);
      try {
        const formData = new FormData();
        formData.append('images', file);
        const result = await dispatch(uploadImage(formData)).unwrap();
        setValue('featuredImage', result.data[0].url);
        toast.success('تم رفع صورة الغلاف بنجاح');
      } catch (error) {
        toast.error('فشل في رفع الصورة');
      } finally {
        setUploadingImage(false);
      }
    }
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        tags: data.tags.split(',').map(t => t.trim()).filter(Boolean),
        gallery: data.gallery || [],
        seoKeywords: data.seoKeywords.split(',').map(k => k.trim()).filter(Boolean),
        type: 'gallery',
      };

      if (editingItem) {
        await dispatch(updateContent({ id: editingItem._id, data: payload })).unwrap();
        toast.success('تم تحديث الألبوم بنجاح');
      } else {
        await dispatch(createContent(payload)).unwrap();
        toast.success('تم إنشاء الألبوم بنجاح');
      }
      setShowForm(false);
      setEditingItem(null);
      reset(initialFormData);
    } catch (error) {
      toast.error(error?.message || 'فشل في الحفظ');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingItem(null);
    reset(initialFormData);
  };

  const getCategoryInfo = (category) => categoryOptions.find(c => c.value === category) || categoryOptions[0];

  const openLightbox = (images, index) => {
    setLightboxImages(images);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    setLightboxImages([]);
    setLightboxIndex(0);
  };

  const nextLightboxImage = () => {
    setLightboxIndex(prev => (prev + 1) % lightboxImages.length);
  };

  const prevLightboxImage = () => {
    setLightboxIndex(prev => (prev - 1 + lightboxImages.length) % lightboxImages.length);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!lightboxOpen) return;
      if (e.key === 'ArrowRight') nextLightboxImage();
      if (e.key === 'ArrowLeft') prevLightboxImage();
      if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen, lightboxImages.length]);

  const galleryItems = content?.filter(item => item.type === 'gallery') || [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">إدارة معرض الصور</h1>
            <p className="text-gray-600 mt-1">إدارة ألبومات الصور والصور المميزة</p>
          </div>
          <button
            onClick={() => { setEditingItem(null); reset(initialFormData); setShowForm(true); }}
            className="px-4 py-2 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors flex items-center gap-2"
          >
            <FiPlus className="text-lg" />
            <span>إضافة ألبوم جديد</span>
          </button>
        </div>

        {/* Filters & Search */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <FiSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في العنوان، الوصف، الوسوم..."
                  className="w-full pr-10 pl-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                />
              </div>
              <select
                value={categoryFilter}
                onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
                className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white min-w-[180px]"
              >
                <option value="all">جميع الفئات</option>
                {categoryOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                className="px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white min-w-[180px]"
              >
                <option value="all">جميع الحالات</option>
                <option value="published">منشور</option>
                <option value="draft">مسودة</option>
                <option value="archived">مؤرشف</option>
              </select>
              <button type="submit" className="px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors flex items-center gap-2">
                <FiFilter className="text-lg" />
                <span>تصفية</span>
              </button>
            </div>
          </form>
        </div>

        {/* Album Form Modal */}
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
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingItem ? 'تعديل الألبوم' : 'إضافة ألبوم جديد'}
                  </h2>
                  <button onClick={handleCancel} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                    <FiX className="text-xl" />
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                  {/* Basic Info Section */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-2">
                      <FiImage className="text-scout-blue-600" />
                      <span>معلومات الألبوم</span>
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">العنوان <span className="text-red-500">*</span></label>
                        <input
                          {...register('title', { required: true })}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                          placeholder="عنوان الألبوم (مثال: مخيم الصيف 2024)"
                        />
                        {errors.title && <p className="text-red-500 text-sm mt-1">العنوان مطلوب</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">الرابط (Slug)</label>
                        <input
                          {...register('slug')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                          placeholder="سيتم إنشاؤه تلقائياً من العنوان"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">الفئة <span className="text-red-500">*</span></label>
                        <select
                          {...register('category')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white"
                        >
                          {categoryOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
                        <select
                          {...register('status')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent bg-white"
                        >
                          <option value="published">منشور</option>
                          <option value="draft">مسودة</option>
                          <option value="archived">مؤرشف</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
                      <textarea
                        {...register('excerpt')}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                        placeholder="وصف مختصر للألبوم يظهر في البطاقات"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">المحتوى التفصيلي</label>
                      <textarea
                        {...register('content')}
                        rows={6}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent font-mono text-sm"
                        placeholder="تفاصيل إضافية عن الألبوم (يدعم HTML)..."
                      />
                    </div>
                  </div>

                  {/* Featured Image (Cover) */}
                  <div className="space-y-4 border-t border-gray-100 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FiImage className="text-scout-green-600" />
                      <span>صورة الغلاف (Cover Image)</span>
                    </h3>
                    <div className="flex items-center gap-4">
                      <div className="relative w-32 h-32 flex-shrink-0 rounded-xl border-2 border-dashed border-gray-200 overflow-hidden bg-gray-50">
                        {watch('featuredImage') ? (
                          <img src={watch('featuredImage')} alt="Cover" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <FiUpload className="text-2xl" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFeaturedImageUpload}
                          className="sr-only"
                          id="cover-image-upload"
                          disabled={uploadingImage}
                        />
                        <label htmlFor="cover-image-upload" className="cursor-pointer px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors inline-flex items-center gap-2">
                          <FiUpload />
                          <span>{watch('featuredImage') ? 'تغيير صورة الغلاف' : 'اختر صورة الغلاف'}</span>
                        </label>
                        {uploadingImage && <span className="ml-4 text-sm text-gray-500">جاري الرفع...</span>}
                        <p className="text-xs text-gray-400 mt-1">الأبعاد المقترحة: 800x600 بكسل، ستستخدم كصورة رئيسية للألبوم</p>
                      </div>
                    </div>
                  </div>

                  {/* Gallery Images */}
                  <div className="space-y-4 border-t border-gray-100 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FiImage className="text-scout-purple-600" />
                      <span>صور الألبوم</span>
                    </h3>
                    <div className="flex items-center gap-4">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleImageUpload(e.target.files)}
                        className="sr-only"
                        id="album-gallery-upload"
                        disabled={uploadingImage}
                      />
                      <label htmlFor="album-gallery-upload" className="cursor-pointer px-6 py-3 bg-scout-purple-600 text-white rounded-xl font-medium hover:bg-scout-purple-700 transition-colors inline-flex items-center gap-2">
                        <FiUpload />
                        <span>إضافة صور للألبوم</span>
                      </label>
                      {uploadingImage && <span className="ml-4 text-sm text-gray-500">جاري الرفع...</span>}
                    </div>

                    {watch('gallery')?.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {watch('gallery').map((img, idx) => (
                          <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 cursor-pointer" onClick={() => openLightbox(watch('gallery'), idx)}>
                            <img src={img} alt={`Gallery ${idx}`} className="w-full h-24 object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <FiEye className="text-white text-xl" />
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                const newGallery = [...watch('gallery')];
                                newGallery.splice(idx, 1);
                                setValue('gallery', newGallery);
                              }}
                              className="absolute top-2 left-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <FiTrash className="text-xs" />
                            </button>
                            <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                              {idx + 1}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {watch('gallery')?.length > 0 && (
                      <p className="text-sm text-gray-500">إجمالي الصور: {watch('gallery').length} - انقر على الصورة للتكبير</p>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="space-y-4 border-t border-gray-100 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FiTag className="text-scout-amber-600" />
                      <span>الوسوم (Tags)</span>
                    </h3>
                    <input
                      {...register('tags')}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                      placeholder="فصل الوسوم بفاصلة (مثال: مخيم، صيف، طبيعة، أنشطة، كشافة)"
                    />
                    <p className="text-xs text-gray-400">تستخدم للتصفية والبحث</p>
                  </div>

                  {/* SEO Section */}
                  <div className="space-y-4 border-t border-gray-100 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FiLink className="text-scout-green-600" />
                      <span>إعدادات SEO</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">عنوان SEO</label>
                        <input
                          {...register('seoTitle')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                          placeholder="عنوان مخصص لمحركات البحث"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">وصف SEO</label>
                        <input
                          {...register('seoDescription')}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                          placeholder="وصف مختصر لمحركات البحث (160 حرف)"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">كلمات مفتاحية</label>
                      <input
                        {...register('seoKeywords')}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                        placeholder="كلمات مفتاحية مفصولة بفاصلة"
                      />
                    </div>
                  </div>

                  {/* Options */}
                  <div className="space-y-4 border-t border-gray-100 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <FiStar className="text-scout-amber-600" />
                      <span>خيارات النشر</span>
                    </h3>
                    <div className="flex flex-col sm:flex-row gap-6">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          {...register('isFeatured')}
                          className="w-5 h-5 text-scout-blue-600 border-gray-300 rounded focus:ring-scout-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">ألبوم مميز (يظهر في الصفحة الرئيسية)</span>
                      </label>
                      {watchedStatus === 'scheduled' && (
                        <label className="flex items-center gap-3 cursor-pointer">
                          <span className="text-sm font-medium text-gray-700">تاريخ النشر المجدول:</span>
                          <input
                            type="date"
                            {...register('publishAt')}
                            className="w-48 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-scout-blue-500 focus:border-transparent"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Submit Buttons */}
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
                      <span>{isSubmitting ? 'جاري الحفظ...' : (editingItem ? 'تحديث' : 'إنشاء')}</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Albums Grid */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">إجمالي الألبومات: {pagination?.total || 0}</span>
            </div>
            <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-scout-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <FiGrid className="text-lg" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-scout-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <FiList className="text-lg" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center">
              <FiRefreshCw className="text-3xl text-scout-blue-600 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">جاري تحميل الألبومات...</p>
            </div>
          ) : galleryItems.length === 0 ? (
            <div className="p-12 text-center">
              <FiImage className="text-4xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">لا يوجد ألبومات</h3>
              <p className="text-gray-500 mb-6">ابدأ بإنشاء أول ألبوم صور</p>
              <button
                onClick={() => { setEditingItem(null); reset(initialFormData); setShowForm(true); }}
                className="px-6 py-3 bg-scout-blue-600 text-white rounded-xl font-medium hover:bg-scout-blue-700 transition-colors inline-flex items-center gap-2"
              >
                <FiPlus />
                <span>إضافة ألبوم جديد</span>
              </button>
            </div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === 'grid' && (
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {galleryItems.map((item) => (
                    <div key={item._id} className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow group">
                      {item.featuredImage ? (
                        <div className="relative aspect-[4/3] overflow-hidden">
                          <img src={item.featuredImage} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <FiEye className="text-white text-2xl" />
                          </div>
                          {item.isFeatured && (
                            <FiStar className="absolute top-2 right-2 text-scout-amber-400 text-xl filter drop-shadow-md" />
                          )}
                        </div>
                      ) : (
                        <div className="aspect-[4/3] bg-gray-100 flex items-center justify-center text-gray-400">
                          <FiImage className="text-3xl" />
                        </div>
                      )}
                      <div className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${getCategoryInfo(item.category).color}`}>
                            {getCategoryInfo(item.category).label}
                          </span>
                          <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                            item.status === 'published' ? 'bg-green-100 text-green-700' :
                            item.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {item.status === 'published' ? 'منشور' : item.status === 'draft' ? 'مسودة' : 'مؤرشف'}
                          </span>
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1 line-clamp-1">{item.title}</h4>
                        {item.excerpt && <p className="text-sm text-gray-500 line-clamp-2 mb-3">{item.excerpt}</p>}
                        <div className="flex items-center justify-between text-xs text-gray-400">
                          <span>{item.gallery?.length || 0} صورة</span>
                          <div className="flex gap-1">
                            <button onClick={() => handleEdit(item)} className="p-1 text-gray-400 hover:text-scout-blue-600 rounded" title="تعديل"><FiEdit3 className="text-sm" /></button>
                            <button onClick={() => handleDelete(item._id)} className="p-1 text-gray-400 hover:text-red-600 rounded" title="حذف"><FiTrash2 className="text-sm" /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* List View */}
              {viewMode === 'list' && (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 text-right text-xs font-semibold text-gray-600 uppercase border-b border-gray-100">
                        <th className="py-3 px-4">الغلاف</th>
                        <th className="py-3 px-4">العنوان</th>
                        <th className="py-3 px-4">الفئة</th>
                        <th className="py-3 px-4">الحالة</th>
                        <th className="py-3 px-4">عدد الصور</th>
                        <th className="py-3 px-4">مميز</th>
                        <th className="py-3 px-4">التاريخ</th>
                        <th className="py-3 px-4 w-32">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {galleryItems.map((item) => (
                        <tr key={item._id} className="hover:bg-gray-50">
                          <td className="py-3 px-4">
                            {item.featuredImage && (
                              <img src={item.featuredImage} alt="" className="w-16 h-12 object-cover rounded-lg" />
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-900 text-sm">{item.title}</div>
                            {item.excerpt && <div className="text-xs text-gray-500 line-clamp-1">{item.excerpt}</div>}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${getCategoryInfo(item.category).color}`}>
                              {getCategoryInfo(item.category).label}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${
                              item.status === 'published' ? 'bg-green-100 text-green-700' :
                              item.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {item.status === 'published' ? 'منشور' : item.status === 'draft' ? 'مسودة' : 'مؤرشف'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center text-sm text-gray-600">{item.gallery?.length || 0}</td>
                          <td className="py-3 px-4 text-center">
                            {item.isFeatured && <FiStar className="text-scout-amber-500 text-lg" />}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-500 font-mono text-xs">
                            {item.createdAt ? new Date(item.createdAt).toLocaleDateString('ar-SA') : '-'}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-1">
                              <button onClick={() => handleEdit(item)} className="p-1.5 text-gray-400 hover:text-scout-blue-600 rounded" title="تعديل"><FiEdit3 className="text-sm" /></button>
                              <button onClick={() => handleDelete(item._id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded" title="حذف"><FiTrash2 className="text-sm" /></button>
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

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="px-4 py-4 border-t border-gray-100 flex items-center justify-center gap-2">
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
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && lightboxImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4"
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label="معاينة الصورة"
          >
            <button
              onClick={closeLightbox}
              className="absolute top-4 left-4 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors z-10"
              aria-label="إغلاق"
            >
              <FiX className="text-xl" />
            </button>
            <button
              onClick={prevLightboxImage}
              className="absolute right-4 p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors z-10"
              aria-label="السابق"
              disabled={lightboxImages.length <= 1}
            >
              <FiArrowLeft className="text-xl" />
            </button>
            <motion.img
              key={lightboxIndex}
              src={lightboxImages[lightboxIndex]}
              alt={`صورة ${lightboxIndex + 1} من ${lightboxImages.length}`}
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={nextLightboxImage}
              className="absolute left-4 p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors z-10"
              ariaLabel="التالي"
              disabled={lightboxImages.length <= 1}
            >
              <FiArrowLeft className="text-xl rotate-180" />
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-center">
              <p className="text-sm">{lightboxIndex + 1} من {lightboxImages.length}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}