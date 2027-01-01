const fs = require('fs');

const html = fs.readFileSync(process.argv[2] || 'h3000.html', 'utf8');
const t = (s, label) => {
  const re = new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  console.log(`${label}: ${re.test(html) ? 'FOUND' : 'MISSING'} (${html.match(re) ? html.match(re).length : 0})`);
};

console.log('--- HEADER ---');
t('id="main-navbar"', 'header #main-navbar');
t('<header', '<header>');
t('</header>', '</header>');
t('sticky top-0 z-50', 'sticky header class');
t('/images/logo.png', 'logo refs');
t('الرئيسية', 'nav الرئيسية');
t('من نحن', 'nav من نحن');
t('الوحدات الكشفية', 'nav الوحدات');
t('الأنشطة', 'nav الأنشطة');
t('الأخبار', 'nav الأخبار');
t('معرض الصور', 'nav معرض الصور');
t('انضم إلينا', 'nav/CTA انضم إلينا');
t('اتصل بنا', 'nav اتصل بنا');
t('aria-expanded', 'mobile menu aria-expanded');
t('id="mobile-menu"', 'mobile menu id');
t('hidden xl:flex', 'desktop nav');
t('menu', 'menu icon');
t('الكشفية الحسنية المغربية', 'brand name');

console.log('--- FOOTER ---');
t('<footer', '<footer>');
t('</footer>', '</footer>');
t('bg-surface-alt', 'footer bg-surface-alt');
t('جميع الحقوق محفوظة', 'footer copyright');
t('جميع الحقوق', 'footer rights text');
t('location_on', 'footer location icon');
t('mail', 'footer mail icon');
t('call', 'footer call icon');
t('[العنوان الرسمي', 'footer address placeholder');
t('[البريد الإلكتروني', 'footer email placeholder');
t('[رقم الهاتف', 'footer phone placeholder');
t('[روابط التواصل الاجتماعي', 'footer social placeholder');
t('id="contact"', 'footer id=contact');
t('من نحن', 'footer quick link من نحن');

console.log('--- STRUCTURE ---');
const openMain = (html.match(/<main/g) || []).length;
const closeMain = (html.match(/<\/main>/g) || []).length;
console.log(`<main> open=${openMain} close=${closeMain}`);
const openNav = (html.match(/<nav/g) || []).length;
const closeNav = (html.match(/<\/nav>/g) || []).length;
console.log(`<nav> open=${openNav} close=${closeNav}`);

console.log('--- TITLE ---');
const m = html.match(/<title>(.*?)<\/title>/s);
console.log('title:', m ? m[1].slice(0, 120) : 'none');