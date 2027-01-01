'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPublicSettings } from '@/store/slices/settingsSlice';
import Header from './Header';
import Footer from './Footer';
import { setGlobalLoading } from '@/store/slices/uiSlice';

export default function MainLayout({ children }) {
  const dispatch = useDispatch();
  const publicSettings = useSelector(state => state.settings.publicSettings);

  useEffect(() => {
    dispatch(fetchPublicSettings());
  }, [dispatch]);

  useEffect(() => {
    if (publicSettings.site_rtl === 'true' || publicSettings.site_rtl === true) {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = 'ar';
    }
  }, [publicSettings]);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 pt-16 lg:pt-20" id="main-content">
        {children}
      </main>
      <Footer />
    </div>
  );
}