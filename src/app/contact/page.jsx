'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { fetchSettings, fetchPublicSettings, selectPublicSettings } from '@/store/slices/settingsSlice';
import { setPageLoading, showNotification } from '@/store/slices/uiSlice';

const CONTACT_TYPES = [
  { value: 'general', label: 'استفسار عام' },
  { value: 'membership', label: 'الانتساب والعضوية' },
  { value: 'donation', label: 'التبرعات والدعم' },
  { value: 'events', label: 'الفعاليات والأنشطة' },
  { value: 'partnership', label: 'الشراكات والتعاون' },
  { value: 'complaint', label: 'شكوى أو اقتراح' },
  { value: 'media', label: 'الإعلام والصحافة' },
  { value: 'other', label: 'أخرى' },
];

export default function ContactPage() {
  const dispatch = useDispatch();
  const settings = useSelector(selectPublicSettings);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting, isSubmitSuccessful } } = useForm();
  const [submitStatus, setSubmitStatus] = useState('idle');

  useEffect(() => {
    dispatch(fetchPublicSettings());
  }, [dispatch]);

  const contactSettings = {
    address: settings.contact_address || 'دار المواطن الحكونية',
    phone: settings.contact_phone || '+966 11 123 4567',
    email: settings.contact_email || 'shm.sakia.hamra@gmail.com',
    hours: settings.contact_hours || 'الأحد - الخميس: 8:00 ص - 4:00 م',
  };
  const socialSettings = {
    facebook: settings.social_facebook,
    twitter: settings.social_twitter,
    instagram: settings.social_instagram,
    youtube: settings.social_youtube,
    linkedin: settings.social_linkedin,
  };

  const onSubmit = async (data) => {
    setSubmitStatus('submitting');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setSubmitStatus('success');
        dispatch(showNotification({ type: 'success', message: 'تم إرسال رسالتك بنجاح، سنتواصل معك قريباً' }));
        reset();
      } else {
        throw new Error('فشل الإرسال');
      }
    } catch (error) {
      setSubmitStatus('error');
      dispatch(showNotification({ type: 'error', message: 'حدث خطأ، يرجى المحاولة مرة أخرى' }));
    }
  };

  const contactInfo = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
        </svg>
      ),
      title: 'العنوان',
      value: contactSettings.address || 'شارع الملك فهد، حي النخيل، الرياض، المملكة العربية السعودية',
      link: null,
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
        </svg>
      ),
      title: 'الهاتف',
      value: contactSettings.phone || '+966 11 123 4567',
      link: `tel:${contactSettings.phone || '+966111234567'}`,
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
        </svg>
      ),
      title: 'البريد الإلكتروني',
      value: contactSettings.email || 'info@scout-sa.org',
      link: `mailto:${contactSettings.email || 'info@scout-sa.org'}`,
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
      ),
      title: 'ساعات العمل',
      value: contactSettings.hours || 'الأحد - الخميس: 8:00 ص - 4:00 م',
      link: null,
    },
  ];

  return (
    <div className="min-h-screen">
      <section className="bg-gradient-to-br from-primary-900 via-primary-700 to-secondary-800 text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">تواصل معنا</h1>
          <p className="text-lg text-gray-200 max-w-2xl mx-auto">نحن هنا للمساعدة، تواصل معنا لأي استفسار أو اقتراح</p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-gradient-to-br from-primary-600 to-primary-800 text-white rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                  تواصل مباشر
                </h3>
                <p className="text-white/90 mb-4">فريقنا مستعد للرد على استفساراتك خلال ساعات العمل الرسمية</p>
                <div className="space-y-3">
                  {contactInfo.map((info, index) => (
                    <div key={index} className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                        {info.icon}
                      </div>
                      <div>
                        <p className="text-sm text-white/70">{info.title}</p>
                        {info.link ? (
                          <a href={info.link} className="text-white font-medium hover:underline transition-colors">{info.value}</a>
                        ) : (
                          <p className="text-white font-medium">{info.value}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">تابعنا</h3>
                <div className="flex gap-4">
                  {socialSettings.facebook && (
                    <a href={socialSettings.facebook} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white hover:bg-blue-700 transition-colors" aria-label="فيسبوك">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                    </a>
                  )}
                  {socialSettings.twitter && (
                    <a href={socialSettings.twitter} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center text-white hover:bg-sky-600 transition-colors" aria-label="تويتر">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>
                    </a>
                  )}
                  {socialSettings.instagram && (
                    <a href={socialSettings.instagram} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 rounded-xl flex items-center justify-center text-white hover:opacity-90 transition-opacity" aria-label="انستغرام">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.446-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                    </a>
                  )}
                  {socialSettings.youtube && (
                    <a href={socialSettings.youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white hover:bg-red-700 transition-colors" aria-label="يوتيوب">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.125 3.125 0 00-1.958-.57c-1.747 0-5.067.148-8.43.184-.025-.27-.04-.54-.04-.81 0-.272-.014-.54-.04-.81C15.112 3.392 11.26 3.246 8.68 3.246a3.125 3.125 0 00-1.958.57C3.977 4.08 2.5 5.24 2.34 7.468c-.026.362-.04.724-.04 1.086 0 .36.014.72.04 1.084.158 2.227 1.625 3.39 4.336 3.487 3.362.09 7.41-.05 10.03-.184a3.125 3.125 0 001.958-.57c.248-2.227 1.72-3.388 3.465-3.488.026-.36.04-.722.04-1.082 0-.365-.014-.728-.04-1.088zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                    </a>
                  )}
                  {socialSettings.linkedin && (
                    <a href={socialSettings.linkedin} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-blue-700 rounded-xl flex items-center justify-center text-white hover:bg-blue-800 transition-colors" aria-label="لينكد إن">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">أرسل لنا رسالة</h2>

                {submitStatus === 'success' && (
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 animate-slide-up">
                    <div className="flex items-center gap-3">
                      <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>
                      <div>
                        <p className="font-medium">تم الإرسال بنجاح!</p>
                        <p className="text-sm">شكراً لتواصلك معنا، سنرد عليك في أقرب وقت ممكن.</p>
                      </div>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">الاسم الكامل <span className="text-red-500">*</span></label>
                      <input
                        {...register('name', { required: 'الاسم مطلوب' })}
                        id="name"
                        type="text"
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                          errors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                        placeholder="أحمد محمد علي"
                        aria-invalid={errors.name ? 'true' : 'false'}
                      />
                      {errors.name && <p className="mt-1 text-sm text-red-500" role="alert">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">البريد الإلكتروني <span className="text-red-500">*</span></label>
                      <input
                        {...register('email', {
                          required: 'البريد الإلكتروني مطلوب',
                          pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'بريد إلكتروني غير صحيح' }
                        })}
                        id="email"
                        type="email"
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                          errors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                        placeholder="ahmed@example.com"
                        aria-invalid={errors.email ? 'true' : 'false'}
                      />
                      {errors.email && <p className="mt-1 text-sm text-red-500" role="alert">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">رقم الهاتف</label>
                      <input
                        {...register('phone', {
                          pattern: { value: /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{4,6}$/, message: 'رقم هاتف غير صحيح' }
                        })}
                        id="phone"
                        type="tel"
                        className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                          errors.phone ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                        placeholder="+966 50 123 4567"
                        aria-invalid={errors.phone ? 'true' : 'false'}
                      />
                      {errors.phone && <p className="mt-1 text-sm text-red-500" role="alert">{errors.phone.message}</p>}
                    </div>
                    <div>
                      <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">نوع الاستفسار <span className="text-red-500">*</span></label>
                      <select
                        {...register('type', { required: 'يرجى اختيار نوع الاستفسار' })}
                        id="type"
                        className={`w-full px-4 py-3 rounded-xl border transition-colors appearance-none bg-white ${
                          errors.type ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                        } focus:outline-none focus:ring-2 focus:border-transparent`}
                        aria-invalid={errors.type ? 'true' : 'false'}
                      >
                        <option value="">اختر نوع الاستفسار</option>
                        {CONTACT_TYPES.map(t => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                      {errors.type && <p className="mt-1 text-sm text-red-500" role="alert">{errors.type.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">الموضوع <span className="text-red-500">*</span></label>
                    <input
                      {...register('subject', { required: 'الموضوع مطلوب', maxLength: { value: 100, message: 'الموضوع طويل جداً' } })}
                      id="subject"
                      type="text"
                      className={`w-full px-4 py-3 rounded-xl border transition-colors ${
                        errors.subject ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                      } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                      placeholder="موضوع رسالتك"
                      aria-invalid={errors.subject ? 'true' : 'false'}
                    />
                    {errors.subject && <p className="mt-1 text-sm text-red-500" role="alert">{errors.subject.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">الرسالة <span className="text-red-500">*</span></label>
                    <textarea
                      {...register('message', { required: 'الرسالة مطلوبة', minLength: { value: 10, message: 'الرسالة قصيرة جداً' }, maxLength: { value: 2000, message: 'الرسالة طويلة جداً' } })}
                      id="message"
                      rows="5"
                      className={`w-full px-4 py-3 rounded-xl border transition-colors resize-none ${
                        errors.message ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-primary-500'
                      } focus:outline-none focus:ring-2 focus:border-transparent bg-white`}
                      placeholder="اكتب رسالتك هنا..."
                      aria-invalid={errors.message ? 'true' : 'false'}
                    />
                    {errors.message && <p className="mt-1 text-sm text-red-500" role="alert">{errors.message.message}</p>}
                    <p className="mt-1 text-sm text-gray-500 text-left"><span id="charCount">0</span> / 2000 حرف</p>
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      {...register('privacy', { required: 'يجب الموافقة على سياسة الخصوصية' })}
                      id="privacy"
                      type="checkbox"
                      className="mt-1 h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 focus:ring-2"
                    />
                    <label htmlFor="privacy" className="text-sm text-gray-600">
                      أوافق على <a href="/privacy" className="text-primary-600 hover:underline">سياسة الخصوصية</a> و <a href="/terms" className="text-primary-600 hover:underline">شروط الاستخدام</a> <span className="text-red-500">*</span>
                    </label>
                  </div>
                  {errors.privacy && <p className="text-sm text-red-500" role="alert">{errors.privacy.message}</p>}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-8 py-3 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                        جاري الإرسال...
                      </>
                    ) : (
                      'إرسال الرسالة'
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-8">الأسئلة الشائعة</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              { q: 'ما هي مواعيد عمل الجمعية؟', a: 'تعمل الجمعية من الأحد إلى الخميس من الساعة 8:00 صباحاً حتى 4:00 مساءً.' },
              { q: 'كيف يمكنني الانضمام للكشافة؟', a: 'يمكنك التسجيل عبر صفحة العضوية أو زيارة مقر الجمعية خلال ساعات العمل.' },
              { q: 'هل توجد رسوم للانتساب؟', a: 'نعم، توجد رسوم سنوية بسيطة تختلف حسب المرحلة العمرية، وتوجد تخفيضات للأسر المحتاجة.' },
              { q: 'كيف يمكنني التبرع للجمعية؟', a: 'يمكنك التبرع عبر صفحة التبرعات الإلكترونية، أو تحويل بنكي، أو زيارة مقر الجمعية.' },
              { q: 'هل تقدم الجمعية برامج للفتيات؟', a: 'نعم، لدينا برنامج الزهرات للفتيات وبرامج متنوعة للمراحل العمرية المختلفة.' },
              { q: 'كيف أتواصل مع قائد الفرقة؟', a: 'يمكنك التواصل معنا وسنوجهك للقائد المناسب حسب المرحلة والمنطقة.' },
            ].map((faq, i) => (
              <details key={i} className="bg-white rounded-xl border border-gray-100 p-5 group">
                <summary className="font-semibold text-gray-900 cursor-pointer list-none flex items-center justify-between">
                  {faq.q}
                  <svg className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
                </summary>
                <p className="mt-3 text-gray-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">لم تجد إجابة لسؤالك؟</h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">فريقنا جاهز للمساعدة، تواصل معنا مباشرة وسنرد عليك في أقرب وقت</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="mailto:info@scout-sa.org" className="px-6 py-3 bg-white text-primary-900 font-semibold rounded-xl hover:bg-gray-100 transition-colors">راسلنا بالبريد</a>
            <a href="tel:+966111234567" className="px-6 py-3 border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-colors">اتصل بنا</a>
          </div>
        </div>
      </section>
    </div>
  );
}