'use client';

import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { createMember } from '@/store/slices/memberSlice';

const rankLabels = {
  zahra: 'زهرات (6-8 سنوات)',
  ashbal: 'أشبال (9-11 سنة)',
  kashafa: 'كشافة (12-14 سنة)',
  jawala: 'جوالة (15-17 سنة)',
  quada: 'قادة (18-25 سنة)',
  ruwad: 'رواد (26+ سنة)',
};

const rankAges = {
  zahra: { min: 6, max: 8 },
  ashbal: { min: 9, max: 11 },
  kashafa: { min: 12, max: 14 },
  jawala: { min: 15, max: 17 },
  quada: { min: 18, max: 25 },
  ruwad: { min: 26, max: 100 },
};

const rankIcons = {
  zahra: '🌸',
  ashbal: '🐺',
  kashafa: '🏕️',
  jawala: '🗺️',
  quada: '🎖️',
  ruwad: '🏔️',
};

const rankColors = {
  zahra: 'bg-pink-100 text-pink-800',
  ashbal: 'bg-yellow-100 text-yellow-800',
  kashafa: 'bg-green-100 text-green-800',
  jawala: 'bg-blue-100 text-blue-800',
  quada: 'bg-purple-100 text-purple-800',
  ruwad: 'bg-red-100 text-red-800',
};

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function MemberRegisterPage() {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.member);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedRank, setSelectedRank] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      // Personal Info
      firstName: '',
      fatherName: '',
      grandfatherName: '',
      familyName: '',
      gender: 'male',
      birthDate: '',
      nationalId: '',
      // Contact
      email: '',
      phone: '',
      address: '',
      city: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelation: '',
      // Medical
      bloodType: '',
      allergies: '',
      medications: '',
      medicalConditions: '',
      // Scout Info
      previousExperience: '',
      schoolOrWork: '',
      hobbies: '',
      // Parent/Guardian (for minors)
      guardianName: '',
      guardianPhone: '',
      guardianEmail: '',
      guardianRelation: '',
      // Documents
      idDocument: '',
      photo: '',
      medicalReport: '',
      // Consent
      termsAccepted: false,
      privacyAccepted: false,
      photoConsent: false,
    },
  });

  const birthDate = watch('birthDate');
  const gender = watch('gender');

  // Calculate age from birth date
  const calculateAge = (dateString) => {
    if (!dateString) return 0;
    const today = new Date();
    const birth = new Date(dateString);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const age = calculateAge(birthDate);

  // Validate rank matches age
  const isRankValidForAge = (rank) => {
    if (!rank || !age) return true;
    const range = rankAges[rank];
    return age >= range.min && age <= range.max;
  };

  const getSuggestedRank = () => {
    if (!age) return '';
    for (const [rank, range] of Object.entries(rankAges)) {
      if (age >= range.min && age <= range.max) return rank;
    }
    return '';
  };

  const suggestedRank = getSuggestedRank();
  const isMinor = age < 18;

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();

      // Personal Info
      formData.append('firstName', data.firstName);
      formData.append('fatherName', data.fatherName);
      formData.append('grandfatherName', data.grandfatherName);
      formData.append('familyName', data.familyName);
      formData.append('gender', data.gender);
      formData.append('birthDate', data.birthDate);
      formData.append('nationalId', data.nationalId);
      formData.append('rank', selectedRank);

      // Contact
      formData.append('email', data.email);
      formData.append('phone', data.phone);
      formData.append('address', data.address);
      formData.append('city', data.city);
      formData.append('emergencyContactName', data.emergencyContactName);
      formData.append('emergencyContactPhone', data.emergencyContactPhone);
      formData.append('emergencyContactRelation', data.emergencyContactRelation);

      // Medical
      formData.append('bloodType', data.bloodType);
      formData.append('allergies', data.allergies);
      formData.append('medications', data.medications);
      formData.append('medicalConditions', data.medicalConditions);

      // Scout Info
      formData.append('previousExperience', data.previousExperience);
      formData.append('schoolOrWork', data.schoolOrWork);
      formData.append('hobbies', data.hobbies);

      // Guardian
      if (isMinor) {
        formData.append('guardianName', data.guardianName);
        formData.append('guardianPhone', data.guardianPhone);
        formData.append('guardianEmail', data.guardianEmail);
        formData.append('guardianRelation', data.guardianRelation);
      }

      // Consent
      formData.append('termsAccepted', data.termsAccepted);
      formData.append('privacyAccepted', data.privacyAccepted);
      formData.append('photoConsent', data.photoConsent);

      await dispatch(createMember(formData)).unwrap();

      // Reset form and go to success
      reset();
      setCurrentStep(4); // Success step
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  const nextStep = () => {
    if (currentStep === 1 && !selectedRank) {
      alert('يرجى اختيار المرحلة الكشفية المناسبة');
      return;
    }
    if (currentStep === 1 && suggestedRank && selectedRank !== suggestedRank) {
      if (!confirm(`العمر المقترح للمرحلة ${rankLabels[selectedRank]} هو ${rankAges[selectedRank].min}-${rankAges[selectedRank].max} سنوات. عمر المتقدم ${age} سنة. هل تريد المتابعة؟`)) {
        return;
      }
    }
    setCurrentStep(currentStep + 1);
    window.scrollTo(0, 0);
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
    window.scrollTo(0, 0);
  };

  const steps = [
    { number: 1, title: 'المرحلة', desc: 'اختر المرحلة المناسبة' },
    { number: 2, title: 'البيانات الشخصية', desc: 'معلومات أساسية' },
    { number: 3, title: 'التفاصيل والموافقة', desc: 'معلومات إضافية وشروط' },
    { number: 4, title: 'إتمام التسجيل', desc: 'تم بنجاح' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-20 pb-16">
        {/* Progress Steps */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <div className="relative">
            <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200" />
            <div className="relative flex items-center justify-between">
              {steps.map((step, index) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex flex-col items-center"
                >
                  <div
                    className={`relative w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm z-10 transition-all duration-300 ${
                      currentStep > step.number
                        ? 'bg-green-500 text-white border-4 border-green-100'
                        : currentStep === step.number
                        ? 'bg-primary-600 text-white border-4 border-primary-100 ring-4 ring-primary-100'
                        : 'bg-gray-200 text-gray-500 border-4 border-white'
                    }`}
                  >
                    {currentStep > step.number ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      step.number
                    )}
                  </div>
                  <div className="mt-2 text-center">
                    <p className={`text-sm font-medium ${currentStep >= step.number ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.title}
                    </p>
                    <p className={`text-xs ${currentStep >= step.number ? 'text-gray-500' : 'text-gray-300'}`}>
                      {step.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            {/* Step 1: Rank Selection */}
            {currentStep === 1 && (
              <div className="p-8" onSubmit={(e) => { e.preventDefault(); nextStep(); }}>
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">اختر المرحلة الكشفية</h2>
                  <p className="text-gray-600 mt-2">كل مرحلة تلبي احتياجات عمرية محددة</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Object.entries(rankLabels).map(([key, label]) => {
                    const range = rankAges[key];
                    const isSuggested = suggestedRank === key;
                    const isValid = isRankValidForAge(key);

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedRank(key)}
                        className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-right group ${
                          selectedRank === key
                            ? 'border-primary-500 bg-primary-50 shadow-lg shadow-primary-500/10'
                            : isValid
                            ? 'border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                            : 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                        }`}
                        disabled={!isValid}
                      >
                        <div className="absolute top-3 left-3">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${rankColors[key]}`}>
                            {rankIcons[key]}
                          </span>
                        </div>
                        {isSuggested && (
                          <div className="absolute top-3 right-3">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              مقترح
                            </span>
                          </div>
                        )}
                        <div className="text-center">
                          <span className="text-4xl mb-2 block">{rankIcons[key]}</span>
                          <h3 className="font-bold text-gray-900 mb-1">{label.split(' ')[0]}</h3>
                          <p className="text-sm text-gray-500">{label.split(' ').slice(1).join(' ')}</p>
                          <p className="text-xs text-gray-400 mt-1">{range.min} - {range.max} سنوات</p>
                        </div>
                        {selectedRank === key && (
                          <div className="absolute inset-0 border-2 border-primary-500 rounded-2xl pointer-events-none" />
                        )}
                        {!isValid && (
                          <div className="absolute inset-0 bg-gray-100/50 rounded-2xl flex items-center justify-center">
                            <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">غير مناسب للعمر</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedRank && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 p-4 bg-primary-50 rounded-xl border border-primary-100"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span className="text-3xl mr-3">{rankIcons[selectedRank]}</span>
                        <div>
                          <p className="font-bold text-primary-900">تم اختيار: {rankLabels[selectedRank]}</p>
                          <p className="text-sm text-primary-700">العمر المناسب: {rankAges[selectedRank].min} - {rankAges[selectedRank].max} سنوات</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedRank('')}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        تغيير
                      </button>
                    </div>
                  </motion.div>
                )}

                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    onClick={nextStep}
                    disabled={!selectedRank}
                    className="px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/25"
                  >
                    التالي
                    <svg className="w-5 h-5 ml-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Personal Information */}
            {currentStep === 2 && (
              <form onSubmit={handleSubmit(nextStep)} className="p-8 space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">البيانات الشخصية</h2>
                  <p className="text-gray-600 mt-1">معلومات أساسية عن العضو</p>
                </div>

                {/* Name Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الاسم الأول <span className="text-red-500">*</span></label>
                    <input
                      {...register('firstName', { required: 'الاسم الأول مطلوب' })}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="مثال: أحمد"
                    />
                    {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم الأب <span className="text-red-500">*</span></label>
                    <input
                      {...register('fatherName', { required: 'اسم الأب مطلوب' })}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.fatherName ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="مثال: محمد"
                    />
                    {errors.fatherName && <p className="text-red-500 text-sm mt-1">{errors.fatherName.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم الجد</label>
                    <input
                      {...register('grandfatherName')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="مثال: علي"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم العائلة <span className="text-red-500">*</span></label>
                    <input
                      {...register('familyName', { required: 'اسم العائلة مطلوب' })}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.familyName ? 'border-red-500' : 'border-gray-300'}`}
                      placeholder="مثال: العتيبي"
                    />
                    {errors.familyName && <p className="text-red-500 text-sm mt-1">{errors.familyName.message}</p>}
                  </div>
                </div>

                {/* Gender & Birth Date */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الجنس <span className="text-red-500">*</span></label>
                    <div className="flex gap-4">
                      <label className="flex-1 flex items-center justify-center p-3 border-2 rounded-xl cursor-pointer transition-colors">
                        <input
                          type="radio"
                          {...register('gender', { required: 'الجنس مطلوب' })}
                          value="male"
                          className="sr-only"
                        />
                        <span className="font-medium">ذكر</span>
                      </label>
                      <label className="flex-1 flex items-center justify-center p-3 border-2 rounded-xl cursor-pointer transition-colors">
                        <input
                          type="radio"
                          {...register('gender')}
                          value="female"
                          className="sr-only"
                        />
                        <span className="font-medium">أنثى</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الميلاد <span className="text-red-500">*</span></label>
                    <input
                      type="date"
                      {...register('birthDate', { required: 'تاريخ الميلاد مطلوب' })}
                      max={new Date().toISOString().split('T')[0]}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.birthDate ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.birthDate && <p className="text-red-500 text-sm mt-1">{errors.birthDate.message}</p>}
                    {age && (
                      <p className="text-sm mt-1 text-gray-600">
                        العمر: <span className="font-medium">{age} سنة</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* National ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">رقم الهوية الوطنية <span className="text-red-500">*</span></label>
                  <input
                    {...register('nationalId', {
                      required: 'رقم الهوية مطلوب',
                      pattern: { value: /^\d{10}$/, message: 'رقم الهوية يجب أن يكون 10 أرقام' }
                    })}
                    className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.nationalId ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="10 أرقام"
                    maxLength={10}
                  />
                  {errors.nationalId && <p className="text-red-500 text-sm mt-1">{errors.nationalId.message}</p>}
                </div>

                {/* Contact Info */}
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">معلومات التواصل</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">البريد الإلكتروني <span className="text-red-500">*</span></label>
                      <input
                        type="email"
                        {...register('email', {
                          required: 'البريد الإلكتروني مطلوب',
                          pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'بريد إلكتروني غير صحيح' }
                        })}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="example@email.com"
                      />
                      {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">رقم الجوال <span className="text-red-500">*</span></label>
                      <input
                        type="tel"
                        {...register('phone', {
                          required: 'رقم الجوال مطلوب',
                          pattern: { value: /^05\d{8}$/, message: 'رقم جوال سعودي غير صحيح (05xxxxxxxx)' }
                        })}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="05xxxxxxxx"
                      />
                      {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>}
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
                    <input
                      {...register('address')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="الحي، الشارع، رقم المبنى"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">المدينة</label>
                    <input
                      {...register('city')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="مثال: الرياض"
                    />
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">جهة الاتصال للطوارئ <span className="text-red-500">*</span></h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">الاسم <span className="text-red-500">*</span></label>
                      <input
                        {...register('emergencyContactName', { required: 'اسم جهة الطوارئ مطلوب' })}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.emergencyContactName ? 'border-red-500' : 'border-gray-300'}`}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">رقم الجوال <span className="text-red-500">*</span></label>
                      <input
                        type="tel"
                        {...register('emergencyContactPhone', {
                          required: 'رقم جوال الطوارئ مطلوب',
                          pattern: { value: /^05\d{8}$/, message: 'رقم جوال غير صحيح' }
                        })}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.emergencyContactPhone ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="05xxxxxxxx"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">العلاقة <span className="text-red-500">*</span></label>
                      <select
                        {...register('emergencyContactRelation', { required: 'العلاقة مطلوبة' })}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.emergencyContactRelation ? 'border-red-500' : 'border-gray-300'}`}
                      >
                        <option value="">اختر العلاقة</option>
                        <option value="father">الأب</option>
                        <option value="mother">الأم</option>
                        <option value="brother">أخ</option>
                        <option value="sister">أخت</option>
                        <option value="spouse">زوج/ة</option>
                        <option value="relative">قريب</option>
                        <option value="friend">صديق</option>
                        <option value="other">أخرى</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <svg className="w-5 h-5 ml-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    السابق
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/25"
                  >
                    التالي
                    <svg className="w-5 h-5 ml-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Additional Details & Consent */}
            {currentStep === 3 && (
              <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">معلومات إضافية والموافقة</h2>
                  <p className="text-gray-600 mt-1">معلومات طبية، كشفية، وشروط التسجيل</p>
                </div>

                {/* Medical Info */}
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">معلومات طبية (اختيارية لكن مهمة للسلامة)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">فصيلة الدم</label>
                      <select
                        {...register('bloodType')}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">اختر فصيلة الدم</option>
                        {bloodTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">الحساسية</label>
                      <textarea
                        {...register('allergies')}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="مثال: حساسية من البنسلين، اللدغات، أطعمة معينة..."
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">الأدوية الحالية</label>
                      <textarea
                        {...register('medications')}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="أي أدوية يتناولها العضو بانتظام..."
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">حالات طبية مزمنة</label>
                      <textarea
                        {...register('medicalConditions')}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="مثال: ربو، سكري، صرع، أمراض قلبية..."
                      />
                    </div>
                  </div>
                </div>

                {/* Scout Info */}
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">معلومات كشفية وتعليمية</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">الخبرة الكشفية السابقة</label>
                      <textarea
                        {...register('previousExperience')}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="أي مشاركة سابقة في أنشطة كشفية، مخيمات، دورات، شارات حصلت عليها..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">المدرسة / جهة العمل</label>
                      <input
                        {...register('schoolOrWork')}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="اسم المدرسة أو جهة العمل"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">الهوايات والاهتمامات</label>
                      <textarea
                        {...register('hobbies')}
                        rows={2}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="الهوايات، الرياضات المفضلة، المهارات الخاصة..."
                      />
                    </div>
                  </div>
                </div>

                {/* Guardian Info for Minors */}
                {isMinor && (
                  <div className="pt-4 border-t border-gray-100 bg-amber-50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <svg className="w-5 h-5 ml-2 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      بيانات ولي الأمر (مطلوبة للقاصرين دون 18 سنة)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">اسم ولي الأمر <span className="text-red-500">*</span></label>
                        <input
                          {...register('guardianName', { required: 'اسم ولي الأمر مطلوب للقاصرين' })}
                          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.guardianName ? 'border-red-500' : 'border-gray-300'}`}
                        />
                        {errors.guardianName && <p className="text-red-500 text-sm mt-1">{errors.guardianName.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">رقم جوال ولي الأمر <span className="text-red-500">*</span></label>
                        <input
                          type="tel"
                          {...register('guardianPhone', {
                            required: 'رقم جوال ولي الأمر مطلوب للقاصرين',
                            pattern: { value: /^05\d{8}$/, message: 'رقم جوال غير صحيح' }
                          })}
                          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.guardianPhone ? 'border-red-500' : 'border-gray-300'}`}
                          placeholder="05xxxxxxxx"
                        />
                        {errors.guardianPhone && <p className="text-red-500 text-sm mt-1">{errors.guardianPhone.message}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">بريد ولي الأمر الإلكتروني</label>
                        <input
                          type="email"
                          {...register('guardianEmail')}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                          placeholder="guardian@email.com"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">العلاقة <span className="text-red-500">*</span></label>
                        <select
                          {...register('guardianRelation', { required: 'العلاقة مطلوبة للقاصرين' })}
                          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.guardianRelation ? 'border-red-500' : 'border-gray-300'}`}
                        >
                          <option value="">اختر العلاقة</option>
                          <option value="father">الأب</option>
                          <option value="mother">الأم</option>
                          <option value="grandfather">الجد</option>
                          <option value="grandmother">الجدة</option>
                          <option value="uncle">العم/الخال</option>
                          <option value="aunt">العمة/الخالة</option>
                          <option value="other">أخرى</option>
                        </select>
                        {errors.guardianRelation && <p className="text-red-500 text-sm mt-1">{errors.guardianRelation.message}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Consents */}
                <div className="pt-4 border-t border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">الشروط والموافقات <span className="text-red-500">*</span></h3>
                  <div className="space-y-4">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register('termsAccepted', { required: 'يجب الموافقة على الشروط والأحكام' })}
                        className="mt-1 w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <div className="text-sm text-gray-700">
                        <span className="font-medium text-gray-900">أوافق على الشروط والأحكام</span> الخاصة بالجمعية الكشفية، وألتزم بقوانين وأنظمة الحركة الكشفية السعودية والعالمية.
                        <a href="/terms" target="_blank" className="text-primary-600 hover:underline ml-1">(قراءة الشروط)</a>
                      </div>
                    </label>
                    {errors.termsAccepted && <p className="text-red-500 text-sm ml-8">{errors.termsAccepted.message}</p>}

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register('privacyAccepted', { required: 'يجب الموافقة على سياسة الخصوصية' })}
                        className="mt-1 w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <div className="text-sm text-gray-700">
                        <span className="font-medium text-gray-900">أوافق على سياسة الخصوصية</span> وأسمح بمعالجة بياناتي الشخصية وفقاً لنظام حماية البيانات الشخصية في المملكة.
                        <a href="/privacy" target="_blank" className="text-primary-600 hover:underline ml-1">(قراءة السياسة)</a>
                      </div>
                    </label>
                    {errors.privacyAccepted && <p className="text-red-500 text-sm ml-8">{errors.privacyAccepted.message}</p>}

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register('photoConsent')}
                        className="mt-1 w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <div className="text-sm text-gray-700">
                        <span className="font-medium text-gray-900">أسمح بنشر صوري</span> في تقارير وأنشطة الجمعية الكشفية وموقعها الإلكتروني ووسائل التواصل الاجتماعي.
                      </div>
                    </label>
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <svg className="w-5 h-5 ml-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    السابق
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-3 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-500/25 disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        جاري التسجيل...
                      </span>
                    ) : (
                      <>
                        إتمام التسجيل
                        <svg className="w-5 h-5 ml-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 4: Success */}
            {currentStep === 4 && (
              <div className="p-8 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-100 mb-6"
                >
                  <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </motion.div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">تم التسجيل بنجاح!</h2>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  شكراً لانضمامك إلى عائلتنا الكشفية. تم استلام طلب عضويتك وسيتم مراجعته من قبل الفريق الإداري خلال 2-3 أيام عمل. ستتلقى رسالة تأكيد على بريدك الإلكتروني وجوالك عند الموافقة.
                </p>
                <div className="space-y-4">
                  <Link
                    href="/membership"
                    className="inline-flex items-center justify-center px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
                  >
                    العودة لدليل الأعضاء
                  </Link>
                  <Link
                    href="/"
                    className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    الانتقال للصفحة الرئيسية
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}