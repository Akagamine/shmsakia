'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { renewMembership, fetchMemberById } from '@/store/slices/memberSlice';

const paymentMethods = [
  {
    id: 'credit_card',
    name: 'بطاقة ائتمان / مدى',
    icon: '💳',
    description: 'فيزا، ماستركارد، مدى',
    popular: true,
  },
  {
    id: 'apple_pay',
    name: 'Apple Pay',
    icon: '🍎',
    description: 'الدفع عبر أجهزة آبل',
    popular: false,
  },
  {
    id: 'stc_pay',
    name: 'stc pay',
    icon: '💜',
    description: 'محفظة stc pay الإلكترونية',
    popular: false,
  },
  {
    id: 'bank_transfer',
    name: 'تحويل بنكي',
    icon: '🏦',
    description: 'تحويل مباشر لحساب الجمعية',
    popular: false,
  },
];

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
  ashbal: 'bg-blue-100 text-blue-800',
  kashafa: 'bg-green-100 text-green-800',
  jawala: 'bg-purple-100 text-purple-800',
  quada: 'bg-amber-100 text-amber-800',
  ruwad: 'bg-gray-100 text-gray-800',
};

const statusColors = {
  active: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  expired: 'bg-red-100 text-red-800',
  suspended: 'bg-gray-100 text-gray-800',
};

const statusLabels = {
  active: 'نشط',
  pending: 'قيد المراجعة',
  expired: 'منتهي',
  suspended: 'موقوف',
};

export default function MemberRenewPage() {
  const dispatch = useDispatch();
  const { member, loading, error } = useSelector((state) => state.member);
  const { user } = useSelector((state) => state.auth);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('credit_card');
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [memberId, setMemberId] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      memberId: '',
      paymentMethod: 'credit_card',
      amount: 0,
      // Credit Card
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
      cardName: '',
      // Bank Transfer
      transferReference: '',
      transferDate: '',
      transferBank: '',
      // Confirmations
      termsAccepted: false,
      autoRenew: false,
    },
  });

  const amount = watch('amount');

  // Fetch member data on mount
  useEffect(() => {
    if (user?.member) {
      setMemberId(user.member);
      dispatch(fetchMemberById(user.member));
    }
  }, [user, dispatch]);

  // Calculate renewal amount based on rank
  useEffect(() => {
    if (member?.rank) {
      const baseAmounts = {
        zahra: 200,
        ashbal: 250,
        kashafa: 300,
        jawala: 350,
        quada: 400,
        ruwad: 300,
      };
      setValue('amount', baseAmounts[member.rank] || 300);
    }
  }, [member, setValue]);

  // Auto-fill member ID
  useEffect(() => {
    if (memberId) {
      setValue('memberId', memberId);
    }
  }, [memberId, setValue]);

  const onSubmit = async (data) => {
    setPaymentProcessing(true);
    try {
      const paymentData = {
        memberId: data.memberId,
        paymentMethod: data.paymentMethod,
        amount: data.amount,
        autoRenew: data.autoRenew,
      };

      // Add payment-specific data
      if (data.paymentMethod === 'credit_card') {
        paymentData.cardNumber = data.cardNumber;
        paymentData.cardExpiry = data.cardExpiry;
        paymentData.cardCvv = data.cardCvv;
        paymentData.cardName = data.cardName;
      } else if (data.paymentMethod === 'bank_transfer') {
        paymentData.transferReference = data.transferReference;
        paymentData.transferDate = data.transferDate;
        paymentData.transferBank = data.transferBank;
      }

      await dispatch(renewMembership(paymentData)).unwrap();
      setPaymentSuccess(true);
      setCurrentStep(4);
    } catch (err) {
      console.error('Renewal failed:', err);
      alert('فشل في عملية التجديد. يرجى المحاولة مرة أخرى.');
    } finally {
      setPaymentProcessing(false);
    }
  };

  const nextStep = () => {
    if (currentStep === 1 && !memberId) {
      alert('يرجى إدخال رقم العضوية');
      return;
    }
    setCurrentStep(currentStep + 1);
    window.scrollTo(0, 0);
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
    window.scrollTo(0, 0);
  };

  const steps = [
    { number: 1, title: 'البحث', desc: 'ابحث بعضويتك' },
    { number: 2, title: 'التفاصيل', desc: 'مراجعة البيانات' },
    { number: 3, title: 'الدفع', desc: 'اختر طريقة الدفع' },
    { number: 4, title: 'إتمام', desc: 'تم بنجاح' },
  ];

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const maskCardNumber = (num) => {
    if (!num) return '';
    const cleaned = num.replace(/\s/g, '');
    const groups = cleaned.match(/.{1,4}/g) || [];
    return groups.join(' ');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="pt-20 pb-16">
        {/* Progress Steps */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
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

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            {/* Step 1: Find Membership */}
            {currentStep === 1 && (
              <div className="p-8" onSubmit={(e) => { e.preventDefault(); nextStep(); }}>
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">تجديد العضوية</h2>
                  <p className="text-gray-600 mt-2">أدخل رقم عضويتك للبدء في عملية التجديد</p>
                </div>

                <div className="max-w-md mx-auto">
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">رقم العضوية <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <input
                        type="text"
                        {...register('memberId', { required: 'رقم العضوية مطلوب' })}
                        className={`w-full px-4 py-4 pl-12 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center text-lg ${errors.memberId ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="مثال: SA-2024-001234"
                        maxLength={20}
                      />
                      <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    {errors.memberId && <p className="text-red-500 text-sm mt-1 text-center">{errors.memberId.message}</p>}
                  </div>

                  <button
                    type="button"
                    onClick={nextStep}
                    disabled={loading || !memberId}
                    className="w-full py-4 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-lg shadow-primary-500/25"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        جاري البحث...
                      </span>
                    ) : (
                      'البحث والانتقال'
                    )}
                  </button>
                </div>

                <div className="mt-8 text-center">
                  <p className="text-gray-500">لا تعرف رقم عضويتك؟</p>
                  <Link href="/contact" className="text-primary-600 hover:underline font-medium">
                    تواصل معنا للمساعدة
                  </Link>
                </div>
              </div>
            )}

            {/* Step 2: Member Details Review */}
            {currentStep === 2 && member && (
              <div className="p-8 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">مراجعة بيانات العضوية</h2>
                  <p className="text-gray-600 mt-1">تأكد من صحة البيانات قبل المتابعة</p>
                </div>

                {/* Member Card */}
                <div className="bg-gray-50 rounded-xl p-6">
                  <div className="flex items-start gap-6">
                    <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0 overflow-hidden">
                      {member.profileImage ? (
                        <img
                          src={member.profileImage}
                          alt={member.fullName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        member.fullName?.charAt(0) || 'م'
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="text-xl font-bold text-gray-900">{member.fullName}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${rankColors[member.rank]}`}>
                          {rankLabels[member.rank] || member.rank}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[member.status]}`}>
                          {statusLabels[member.status] || member.status}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {member.memberNumber}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {formatDate(member.memberSince)}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {member.expiryDate ? formatDate(member.expiryDate) : 'غير محدد'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Renewal Summary */}
                <div className="bg-primary-50 border border-primary-100 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-primary-900 mb-4 flex items-center">
                    <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    ملخص التجديد
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white rounded-lg p-4">
                      <p className="text-sm text-gray-500">نوع العضوية</p>
                      <p className="font-bold text-gray-900">{rankLabels[member.rank] || member.rank}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4">
                      <p className="text-sm text-gray-500">مدة التجديد</p>
                      <p className="font-bold text-gray-900">سنة واحدة</p>
                    </div>
                    <div className="bg-white rounded-lg p-4">
                      <p className="text-sm text-gray-500">تاريخ الانتهاء الحالي</p>
                      <p className="font-bold text-gray-900">{member.expiryDate ? formatDate(member.expiryDate) : 'منتهي'}</p>
                    </div>
                    <div className="bg-white rounded-lg p-4">
                      <p className="text-sm text-gray-500">تاريخ الانتهاء الجديد</p>
                      <p className="font-bold text-green-600">
                        {member.expiryDate
                          ? formatDate(new Date(new Date(member.expiryDate).setFullYear(new Date(member.expiryDate).getFullYear() + 1)))
                          : formatDate(new Date(new Date().setFullYear(new Date().getFullYear() + 1)))}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-primary-200 flex justify-between items-center">
                    <span className="text-lg font-semibold text-primary-900">المبلغ المستحق</span>
                    <span className="text-2xl font-bold text-primary-600">{amount.toLocaleString()} ر.س</span>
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
                    type="button"
                    onClick={nextStep}
                    className="px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/25"
                  >
                    المتابعة للدفع
                    <svg className="w-5 h-5 ml-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Member Not Found */}
            {currentStep === 2 && !member && memberId && !loading && (
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-6">
                  <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">العضوية غير موجودة</h2>
                <p className="text-gray-600 mb-8 max-w-md mx-auto">
                  لم نتمكن من العثور على عضوية برقم <strong className="text-gray-900">{memberId}</strong>. يرجى التحقق من الرقم والمحاولة مرة أخرى.
                </p>
                <button
                  onClick={() => { setCurrentStep(1); setMemberId(''); reset(); }}
                  className="px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
                >
                  محاولة مرة أخرى
                </button>
              </div>
            )}

            {/* Step 3: Payment */}
            {currentStep === 3 && member && (
              <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">اختر طريقة الدفع</h2>
                  <p className="text-gray-600 mt-1">المبلغ: <span className="font-bold text-primary-600 text-xl">{amount.toLocaleString()} ر.س</span></p>
                </div>

                {/* Payment Methods */}
                <div className="grid grid-cols-1 gap-3">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => {
                        setSelectedPaymentMethod(method.id);
                        setValue('paymentMethod', method.id);
                      }}
                      className={`relative p-4 rounded-xl border-2 transition-all duration-300 flex items-center gap-4 ${
                        selectedPaymentMethod === method.id
                          ? 'border-primary-500 bg-primary-50 shadow-lg shadow-primary-500/10'
                          : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="w-14 h-14 rounded-xl bg-gray-100 flex items-center justify-center text-2xl flex-shrink-0">
                        {method.icon}
                      </div>
                      <div className="flex-1 text-right">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">{method.name}</h3>
                          {method.popular && (
                            <span className="px-2 py-0.5 bg-primary-100 text-primary-700 text-xs rounded-full">الأكثر استخداماً</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">{method.description}</p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        selectedPaymentMethod === method.id
                          ? 'border-primary-500 bg-primary-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedPaymentMethod === method.id && (
                          <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Payment Form Fields */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* Credit Card Fields */}
                  {selectedPaymentMethod === 'credit_card' && (
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <svg className="w-5 h-5 ml-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                        </svg>
                        بيانات البطاقة
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">رقم البطاقة <span className="text-red-500">*</span></label>
                          <input
                            type="text"
                            {...register('cardNumber', {
                              required: 'رقم البطاقة مطلوب',
                              pattern: { value: /^(\d{4}\s?){3}\d{4}$/, message: 'رقم بطاقة غير صحيح (16 رقم)' },
                            })}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
                              e.target.value = value;
                              setValue('cardNumber', value, { shouldValidate: true });
                            }}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center text-lg letter-wider ${errors.cardNumber ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder="1234 5678 9012 3456"
                            maxLength={19}
                          />
                          {errors.cardNumber && <p className="text-red-500 text-sm mt-1">{errors.cardNumber.message}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الانتهاء <span className="text-red-500">*</span></label>
                            <input
                              type="text"
                              {...register('cardExpiry', {
                                required: 'تاريخ الانتهاء مطلوب',
                                pattern: { value: /^(0[1-9]|1[0-2])\/\d{2}$/, message: 'تنسيق غير صحيح (MM/YY)' },
                              })}
                              onChange={(e) => {
                                let value = e.target.value.replace(/\D/g, '');
                                if (value.length >= 2) {
                                  value = value.slice(0, 2) + '/' + value.slice(2, 4);
                                }
                                e.target.value = value;
                                setValue('cardExpiry', value, { shouldValidate: true });
                              }}
                              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center ${errors.cardExpiry ? 'border-red-500' : 'border-gray-300'}`}
                              placeholder="MM/YY"
                              maxLength={5}
                            />
                            {errors.cardExpiry && <p className="text-red-500 text-sm mt-1">{errors.cardExpiry.message}</p>}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">CVV <span className="text-red-500">*</span></label>
                            <input
                              type="password"
                              {...register('cardCvv', {
                                required: 'CVV مطلوب',
                                pattern: { value: /^\d{3,4}$/, message: 'CVV غير صحيح (3-4 أرقام)' },
                              })}
                              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center ${errors.cardCvv ? 'border-red-500' : 'border-gray-300'}`}
                              placeholder="123"
                              maxLength={4}
                            />
                            {errors.cardCvv && <p className="text-red-500 text-sm mt-1">{errors.cardCvv.message}</p>}
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">اسم حامل البطاقة <span className="text-red-500">*</span></label>
                          <input
                            {...register('cardName', { required: 'اسم حامل البطاقة مطلوب' })}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.cardName ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder="كما يظهر على البطاقة"
                          />
                          {errors.cardName && <p className="text-red-500 text-sm mt-1">{errors.cardName.message}</p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bank Transfer Fields */}
                  {selectedPaymentMethod === 'bank_transfer' && (
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <svg className="w-5 h-5 ml-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        بيانات التحويل البنكي
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        يرجى تحويل المبلغ إلى حساب الجمعية: <strong>SA12 3456 7890 1234 5678 9012</strong> (البنك الأهلي السعودي)
                        ثم أدخل بيانات التحويل أدناه.
                      </p>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">مرجع التحويل <span className="text-red-500">*</span></label>
                          <input
                            {...register('transferReference', { required: 'مرجع التحويل مطلوب' })}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.transferReference ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder="رقم العملية أو المرجع البنكي"
                          />
                          {errors.transferReference && <p className="text-red-500 text-sm mt-1">{errors.transferReference.message}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ التحويل <span className="text-red-500">*</span></label>
                            <input
                              type="date"
                              {...register('transferDate', { required: 'تاريخ التحويل مطلوب' })}
                              max={new Date().toISOString().split('T')[0]}
                              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.transferDate ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {errors.transferDate && <p className="text-red-500 text-sm mt-1">{errors.transferDate.message}</p>}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">البنك المرسل <span className="text-red-500">*</span></label>
                            <select
                              {...register('transferBank', { required: 'البنك المرسل مطلوب' })}
                              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent ${errors.transferBank ? 'border-red-500' : 'border-gray-300'}`}
                            >
                              <option value="">اختر البنك</option>
                              <option value="alahli">البنك الأهلي السعودي</option>
                              <option value="riyad">بنك الرياض</option>
                              <option value="samba">بنك ساب</option>
                              <option value="alrajhi">مصرف الراجحي</option>
                              <option value="alinma">بنك الإنماء</option>
                              <option value="arab">البنك العربي الوطني</option>
                              <option value="bjsf">بنك الجزيرة</option>
                              <option value="other">بنك آخر</option>
                            </select>
                            {errors.transferBank && <p className="text-red-500 text-sm mt-1">{errors.transferBank.message}</p>}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Apple Pay / STC Pay - Placeholder */}
                  {(selectedPaymentMethod === 'apple_pay' || selectedPaymentMethod === 'stc_pay') && (
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 text-center">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary-100 flex items-center justify-center">
                        {selectedPaymentMethod === 'apple_pay' ? '🍎' : '💜'}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        الدفع عبر {selectedPaymentMethod === 'apple_pay' ? 'Apple Pay' : 'stc pay'}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        سيتم توجيهك لإكمال الدفع عبر تطبيق {selectedPaymentMethod === 'apple_pay' ? 'Apple Pay' : 'stc pay'} بعد الضغط على زر الدفع.
                      </p>
                      <div className="p-4 bg-white rounded-lg border border-gray-200">
                        <p className="text-sm text-gray-500">المبلغ: <span className="font-bold text-primary-600">{amount.toLocaleString()} ر.س</span></p>
                      </div>
                    </div>
                  )}

                  {/* Terms & Auto Renew */}
                  <div className="space-y-4 pt-4 border-t border-gray-100">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register('termsAccepted', { required: 'يجب الموافقة على شروط الدفع' })}
                        className="mt-1 w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <div className="text-sm text-gray-700">
                        <span className="font-medium text-gray-900">أوافق على شروط الدفع والتجديد</span> وأقر بأن البيانات المدخلة صحيحة.
                        <a href="/payment-terms" target="_blank" className="text-primary-600 hover:underline ml-1">(قراءة الشروط)</a>
                      </div>
                    </label>
                    {errors.termsAccepted && <p className="text-red-500 text-sm ml-8">{errors.termsAccepted.message}</p>}

                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        {...register('autoRenew')}
                        className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                      />
                      <div className="text-sm text-gray-700">
                        <span className="font-medium text-gray-900">تفعيل التجديد التلقائي</span> للسنة القادمة (سيتم خصم المبلغ تلقائياً قبل انتهاء العضوية).
                      </div>
                    </label>
                  </div>
                </motion.div>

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
                    disabled={paymentProcessing}
                    className="px-8 py-3 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-500/25 disabled:opacity-50"
                  >
                    {paymentProcessing ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        جاري المعالجة...
                      </span>
                    ) : (
                      <>
                        تأكيد الدفع والتجديد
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
                <h2 className="text-2xl font-bold text-gray-900 mb-2">تم التجديد بنجاح!</h2>
                <p className="text-gray-600 mb-4 max-w-md mx-auto">
                  تم تجديد عضويتك بنجاح. العضوية صالحة الآن لمدة سنة كاملة.
                </p>
                <div className="bg-green-50 border border-green-100 rounded-xl p-6 mb-8 max-w-md mx-auto text-right">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">رقم العضوية</span>
                      <span className="font-bold text-gray-900">{member?.memberNumber || memberId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">المبلغ المدفوع</span>
                      <span className="font-bold text-green-600">{amount.toLocaleString()} ر.س</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">طريقة الدفع</span>
                      <span className="font-bold text-gray-900">
                        {paymentMethods.find(m => m.id === selectedPaymentMethod)?.name || selectedPaymentMethod}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">الجديد انتهاء الصلاحية</span>
                      <span className="font-bold text-gray-900">
                        {member?.expiryDate
                          ? formatDate(new Date(new Date(member.expiryDate).setFullYear(new Date(member.expiryDate).getFullYear() + 1)))
                          : formatDate(new Date(new Date().setFullYear(new Date().getFullYear() + 1)))}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
                  >
                    الانتقال للوحة التحكم
                  </Link>
                  <Link
                    href="/membership"
                    className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    دليل الأعضاء
                  </Link>
                </div>
                <p className="text-sm text-gray-500 mt-6">
                  سيتم إرسال إيصال الدفع وتفاصيل العضوية المحدثة إلى بريدك الإلكتروني المسجل.
                </p>
              </div>
            )}

            {/* Loading state for step 2 */}
            {currentStep === 2 && loading && (
              <div className="p-8 text-center">
                <svg className="animate-spin mx-auto h-12 w-12 text-primary-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <p className="text-gray-600 mt-4">جاري تحميل بيانات العضوية...</p>
              </div>
            )}

            {/* Error state */}
            {currentStep === 2 && error && !member && (
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-100 mb-6">
                  <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">حدث خطأ</h2>
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={() => { setCurrentStep(1); setMemberId(''); reset(); }}
                  className="px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
                >
                  محاولة مرة أخرى
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}