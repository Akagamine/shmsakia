import './globals.css';
import { Providers } from './providers';

export const metadata = {
  title: 'الكشفية الحسنية المغربية – فرع الساقية الحمراء',
  description: 'منصة الكشفية الحسنية المغربية - فرع الساقية الحمراء 2006',
  charset: 'utf-8',
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#087747',
  openGraph: {
    title: 'الكشفية الحسنية المغربية – فرع الساقية الحمراء',
    description: 'منصة الكشفية الحسنية المغربية - فرع الساقية الحمراء 2006',
    locale: 'ar_ML',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/images/logo.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/icon?family=Material+Symbols+Outlined" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased transition-colors duration-150">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}