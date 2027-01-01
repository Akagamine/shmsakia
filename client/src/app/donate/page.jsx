'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchSettings, fetchPublicSettings, selectPublicSettings } from '@/store/slices/settingsSlice';
import { createDonation, fetchDonations } from '@/store/slices/donationSlice';
import { setPageLoading, showNotification } from '@/store/slices/uiSlice';

const DONATION_TYPES = [
  { value: 'general', label: 'دعم عام', description: 'دعم أنشطة الجمعية العامة', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg> },
  { value: 'events', label: 'الفعاليات والأنشطة', description: 'تمويل المخيمات والرحلات والفعاليات', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 12a7.975 7.975 0 01-2.343 6.657z"/></svg> },
  { value: 'equipment', label: 'المعدات والأجهزة', description: 'شراء الخيام والأدوات الكشفية', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg> },
  { value: 'training', label: 'التدريب والتطوير', description: 'برامج تدريب القادة والمنشطين', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg> },
  { value: 'emergency', label: 'صندوق الطوارئ', description: 'دعم الأسر الكشفية المحتاجة', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg> },
  { value: 'building', label: 'صيانة المقر', description: 'صيانة وتطوير مقر الجمعية', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6"/></svg> },
];

const PRESET_AMOUNTS = [50, 100, 200, 500, 1000];
const PAYMENT_METHODS = [
  { value: 'credit_card', label: 'بطاقة ائتمان', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg> },
  { value: 'apple_pay', label: 'Apple Pay', icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.411 13.527c-.525.198-1.095.198-1.62 0-.468-.18-1.002-.36-1.593-.572a6.183 6.183 0 01-2.167-1.508 5.769 5.769 0 01-1.17-2.51 6.167 6.167 0 011.268-4.411 6.737 6.737 0 014.772-1.115 7.307 7.307 0 013.254.636c1.335.507 2.107 1.678 2.107 3.264 0 1.288-.56 2.273-1.425 2.862-.307.21-.64.375-.987.516a6.133 6.133 0 01-1.923.901l-1.619.524zm-6.112-4.803a1.595 1.595 0 01.527-.047 1.622 1.622 0 01.528.047l.705.573c.328.257.523.67.523 1.168 0 .497-.195.863-.523 1.12l-.705.574a1.622 1.622 0 01-.528.047 1.595 1.595 0 01-.528-.047l-.705-.573c-.328-.257-.523-.67-.523-1.168 0-.497.195-.863.523-1.12l.705-.574z"/></svg> },
  { value: 'bank_transfer', label: 'تحويل بنكي', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0l1-1m-1 1l-1-1"/></svg> },
  { value: 'stc_pay', label: 'stc pay', icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8zm3.5-11.5c.828 0 1.5.672 1.5 1.5s-.672 1.5-1.5 1.5-1.5-.672-1.5-1.5.672-1.5 1.5-1.5zm-7 0c.828 0 1.5.672 1.5 1.5s-.672 1.5-1.5 1.5-1.5-.672-1.5-1.5.672-1.5 1.5-1.5zm7 7c-.828 0-1.5-.672-1.5-1.5s.672-1.5 1.5-1.5 1.5.672 1.5 1.5-.672 1.5-1.5 1.5z"/></svg> },
];

export default function DonatePage() {
  const dispatch = useDispatch();
  const settings = useSelector(selectPublicSettings);
  const { loading: donationLoading } = useSelector(state => state.donation);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting, isSubmitSuccessful } } = useForm();

  const [selectedType, setSelectedType] = useState('general');
  const [selectedAmount, setSelectedAmount] = useState(100);
  const [customAmount, setCustomAmount] = useState('');
  const [selectedPayment, setSelectedPayment] = useState('credit_card');
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const [step, setStep] = useState(1);

  const amount = watch('amount');
  const isAnonymous = watch('isAnonymous');

  const bankInfo = {
    bankName: settings.donation_bank_name || 'البنك الأهلي السعودي',
    accountName: settings.donation_account_name || 'جمعية الكشافة العربية السعودية',
    iban: settings.donation_iban || 'SA03 1000 0000 0000 0000 0001',
  };

  useEffect(() => {
    dispatch(fetchPublicSettings());
    dispatch(fetchContent({ type: 'page', slug: 'donate', status: 'published' }));
  }, [dispatch]);

  const onSubmit = async (data) => {
    setStep(2);
    try {
      const donationData = {
        ...data,
        type: selectedType,
        amount: parseFloat(data.amount) || selectedAmount,
        paymentMethod: selectedPayment,
        isAnonymous: data.isAnonymous || false,
      };

      const result = await dispatch(createDonation(donationData)).unwrap();

      if (selectedPayment === 'bank_transfer') {
        setReceiptData({
          ...result,
          bankInfo,
          instructions: 'يرجى التحويل خلال 24 ساعة وإرسال صورة الإيصال للتحقق',
        });
      } else {
        setReceiptData(result);
      }
      setShowReceipt(true);
      setStep(3);
      dispatch(showNotification({ type: 'success', message: 'تم إنشاء طلب التبرع بنجاح' }));
    } catch (error) {
      setStep(1);
      dispatch(showNotification({ type: 'error', message: 'حدث خطأ، يرجى المحاولة مرة أخرى' }));
    }
  };

  const handleAmountSelect = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount('');
    setValue('amount', amount, { shouldValidate: true });
  };

  const handleCustomAmount = (e) => {
    const value = e.target.value;
    setCustomAmount(value);
    if (value) {
      setSelectedAmount(parseFloat(value) || 0);
      setValue('amount', value, { shouldValidate: true });
    }
  };

  const selectedTypeInfo = DONATION_TYPES.find(t => t.value === selectedType);
  const selectedPaymentInfo = PAYMENT_METHODS.find(p => p.value === selectedPayment);

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-primary-900 via-primary-700 to-secondary-800 text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full mb-4">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
            <span className="font-medium">تبرع الآن</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">ادعم مسيرتنا الكشفية</h1>
          <p className="text-lg text-gray-200 max-w-2xl mx-auto">تبرعك يصنع فرقاً في حياة آلاف الكشافين، ويساهم في بناء جيل واعٍ ومتمسك بالقيم</p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8" noValidate>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">اختر نوع التبرع</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {DONATION_TYPES.map(type => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setSelectedType(type.value)}
                        className={`relative p-4 rounded-xl border-2 transition-all text-right ${
                          selectedType === type.value
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedType === type.value ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-600'}`}>
                            {type.icon}
                          </div>
                          <h3 className="font-semibold text-gray-900">{type.label}</h3>
                        </div>
                        <p className="text-sm text-gray-600">{type.description}</p>
                        {selectedType === type.value && (
                          <svg className="absolute top-2 left-2 w-5 h-5 text-primary-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">اختر المبلغ</h2>
                  <div className="flex flex-wrap gap-3 mb-4">
                    {PRESET_AMOUNTS.map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleAmountSelect(amt)}
                        className={`px-6 py-3 rounded-xl border-2 font-semibold transition-all ${
                          selectedAmount === amt && !customAmount
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-gray-200 text-gray-700 hover:border-primary-300'
                        }`}
                      >
                        {amt.toLocaleString()} ر.س
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <input
                      {...register('amount', { required: 'المبلغ مطلوب', min: { value: 1, message: 'الحد الأدنى 1 ر.س' } })}
                      type="number"
                      min="1"
                      max="1000000"
                      onChange={handleCustomAmount}
                      value={customAmount}
                      placeholder="مبلغ آخر"
                      className={`w-full sm:w-64 px-6 py-3 rounded-xl border-2 text-right text-lg font-medium transition-all ${
                        customAmount ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                      } focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent`}
                      aria-label="مبلغ مخصص"
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">ر.س</span>
                  </div>
                  {errors.amount && <p className="mt-1 text-sm text-red-500" role="alert">{errors.amount.message}</p>}
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">طريقة الدفع</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {PAYMENT_METHODS.map(method => (
                      <button
                        key={method.value}
                        type="button"
                        onClick={() => setSelectedPayment(method.value)}
                        className={`flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all ${
                          selectedPayment === method.value
                            ? 'border-primary-500 bg-primary-50'
                            : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
                        }`}
                      >
                        <span className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedPayment === method.value ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-600'}`}>
                          {method.icon}
                        </span>
                        <span className="font-medium text-gray-900">{method.label}</span>
                      </button>
                    ))}
                  </div>

                  {selectedPayment === 'bank_transfer' && (
                    <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                      <h3 className="font-semibold text-amber-900 mb-3 flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                        معلومات التحويل البنكي
                      </h3>
                      <div className="space-y-2 text-sm text-amber-800">
                        <p><strong>البنك:</strong> {bankInfo.bankName}</p>
                        <p><strong>اسم الحساب:</strong> {bankInfo.accountName}</p>
                        <p><strong>الآيبان:</strong> <code className="bg-amber-100 px-2 py-1 rounded">{bankInfo.iban}</code></p>
                        <p className="mt-2"><strong>ملاحظة:</strong> يرجى كتابة "تبرع - [اسمك]" في وصف التحويل</p>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">معلومات المتبرع</h2>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="donorName" className="block text-sm font-medium text-gray-700 mb-2">الاسم <span className="text-red-500">*</span></label>
                      <input
                        {...register('donorName', { required: 'الاسم مطلوب' })}
                        id="donorName"
                        type="text"
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                          errors.donorName ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                        placeholder="أحمد محمد"
                        disabled={isAnonymous}
                      />
                      {errors.donorName && <p className="mt-1 text-sm text-red-500" role="alert">{errors.donorName.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="donorEmail" className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني <span className="text-red-500">*</span></label>
                      <input
                        {...register('donorEmail', {
                          required: 'البريد الإلكتروني مطلوب',
                          pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'بريد إلكتروني غير صحيح' }
                        })}
                        id="donorEmail"
                        type="email"
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                          errors.donorEmail ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                        placeholder="ahmed@example.com"
                        disabled={isAnonymous}
                      />
                      {errors.donorEmail && <p className="mt-1 text-sm text-red-500" role="alert">{errors.donorEmail.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="donorPhone" className="block text-sm font-medium text-gray-700 mb-2">رقم الهاتف</label>
                      <input
                        {...register('donorPhone', {
                          pattern: { value: /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{4,6}$/, message: 'رقم هاتف غير صحيح' }
                        })}
                        id="donorPhone"
                        type="tel"
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                          errors.donorPhone ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                        placeholder="+966 50 123 4567"
                        disabled={isAnonymous}
                      />
                      {errors.donorPhone && <p className="mt-1 text-sm text-red-500" role="alert">{errors.donorPhone.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="donorMessage" className="block text-sm font-medium text-gray-700 mb-2">رسالة (اختياري)</label>
                      <textarea
                        {...register('donorMessage', { maxLength: { value: 500, message: 'الرسالة طويلة جداً' } })}
                        id="donorMessage"
                        rows="3"
                        className={`w-full px-4 py-3 rounded-xl border transition-colors resize-none ${
                          errors.donorMessage ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                        placeholder="كلمة تحفيزية للكشافين..."
                        disabled={isAnonymous}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <input
                      {...register('isAnonymous')}
                      id="isAnonymous"
                      type="checkbox"
                      className="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 focus:ring-2"
                    />
                    <label htmlFor="isAnonymous" className="text-sm text-gray-600 cursor-pointer">
                      تبرع مجهول (لا يظهر اسمي في قائمة المتبرعين)
                    </label>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <button
                    type="submit"
                    disabled={isSubmitting || donationLoading}
                    className="w-full px-8 py-4 bg-primary-600 text-white font-semibold text-lg rounded-xl hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {isSubmitting || donationLoading ? (
                      <>
                        <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                        جاري المعالجة...
                      </>
                    ) : selectedPayment === 'bank_transfer' ? (
                      'إظهار بيانات التحويل'
                    ) : (
                      `إتمام التبرع - ${selectedAmount.toLocaleString()} ر.س`
                    )}
                  </button>
                </div>
              </form>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white rounded-2xl p-6">
                  <h3 className="text-xl font-bold mb-4">تأثير تبرعك</h3>
                  <div className="space-y-3">
                    {[
                      { amount: 50, impact: 'يوفر زي كشفي لطفل واحد' },
                      { amount: 100, impact: 'يدعم مشاركة كشاف في مخيم صيفي' },
                      { amount: 200, impact: 'يشتري خيمة لفريق كشفي' },
                      { amount: 500, impact: 'يمول دورة تدريبية لقائد فرقة' },
                      { amount: 1000, impact: 'يدعم مشروع خدمي مجتمعي' },
                    ].map(item => (
                      <div key={item.amount} className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
                        <span className="font-bold text-lg">{item.amount.toLocaleString()} ر.س</span>
                        <span className="text-white/90">{item.impact}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">لماذا تتبرع لنا؟</h3>
                  <ul className="space-y-3 text-gray-600">
                    {[
                      'جمعية مرخصة رسمياً وذات سمعة موثوقة',
                      'تقارير مالية شفافة تنشر سنوياً',
                      'تبرعك يذهب مباشرة للبرامج الكشفية',
                      'إيصال ضريبي معتمد للتبرعات',
                      'فريق متطوعين مخصص لمتابعة التبرعات',
                    ].map((reason, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white border border-gray-200 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">أسئلة شائعة</h3>
                  <div className="space-y-4 text-sm">
                    {[
                      { q: 'هل التبرع آمن؟', a: 'نعم، نستخدم بوابات دفع معتمدة ومشفرة.' },
                      { q: 'هل أحصل على إيصال؟', a: 'نعم، يصدر إيصال إلكتروني فوري لكل تبرع.' },
                      { q: 'هل يمكنني التبرع شهرياً؟', a: 'نعم، يمكن إعداد تبرع دوري من إعدادات الحساب.' },
                      { q: 'كيف أتأكد من وصول التبرع؟', a: 'ننشر تقارير دورية عن أثر التبرعات.' },
                    ].map((faq, i) => (
                      <details key={i} className="group">
                        <summary className="font-medium text-gray-900 cursor-pointer list-none flex items-center justify-between">
                          {faq.q}
                          <svg className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
                        </summary>
                        <p className="mt-1 text-gray-600">{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showReceipt && receiptData && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 animate-fade-in" onClick={() => { setShowReceipt(false); setReceiptData(null); }}>
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">إيصال التبرع</h3>
              <button onClick={() => { setShowReceipt(false); setReceiptData(null); }} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                </div>
                <h4 className="text-lg font-semibold text-gray-900">تم استلام طلب التبرع</h4>
                <p className="text-gray-600 mt-1">رقم المرجع: <span className="font-mono font-bold text-primary-600">{receiptData.receiptNumber || receiptData._id?.slice(-8).toUpperCase()}</span></p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">المبلغ</span>
                  <span className="font-bold text-gray-900">{receiptData.amount?.toLocaleString()} ر.س</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">نوع التبرع</span>
                  <span className="font-medium text-gray-900">{DONATION_TYPES.find(t => t.value === receiptData.type)?.label || receiptData.type}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">طريقة الدفع</span>
                  <span className="font-medium text-gray-900">{PAYMENT_METHODS.find(p => p.value === receiptData.paymentMethod)?.label || receiptData.paymentMethod}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100">
                  <span className="text-gray-600">التاريخ</span>
                  <span className="font-medium text-gray-900">{new Date(receiptData.createdAt || Date.now()).toLocaleDateString('ar-SA')}</span>
                </div>
                {receiptData.donorName && (
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">المتبرع</span>
                    <span className="font-medium text-gray-900">{receiptData.isAnonymous ? 'مجهول' : receiptData.donorName}</span>
                  </div>
                )}

                {selectedPayment === 'bank_transfer' && receiptData.bankInfo && (
                  <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                    <h5 className="font-semibold text-amber-900 mb-3">لإكمال التبرع عبر التحويل البنكي:</h5>
                    <div className="space-y-2 text-sm text-amber-800">
                      <p><strong>البنك:</strong> {receiptData.bankInfo.bankName}</p>
                      <p><strong>الحساب:</strong> {receiptData.bankInfo.accountName}</p>
                      <p><strong>الآيبان:</strong> <code className="bg-amber-100 px-2 py-1 rounded text-xs">{receiptData.bankInfo.iban}</code></p>
                      <p className="text-xs text-amber-700">{receiptData.instructions}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button onClick={() => { setShowReceipt(false); setReceiptData(null); }} className="flex-1 px-4 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-colors">تم</button>
                <button onClick={() => window.print()} className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-colors">طباعة</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <section className="py-12 bg-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">شكراً لكريم دعمك</h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">كل ريال يصنع فرقاً في بناء مستقبل مشرق للكشافين</p>
          <a href="#donate" className="px-8 py-3 bg-white text-primary-900 font-semibold rounded-xl hover:bg-gray-100 transition-colors inline-block">تبرع الآن</a>
        </div>
      </section>
    </div>
  );
}