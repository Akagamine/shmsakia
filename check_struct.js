const fs = require('fs');
const html = fs.readFileSync(process.argv[2] || 'h3000.html', 'utf8');

// Locate header and footer blocks precisely
const hStart = html.indexOf('<header');
const hEnd = html.indexOf('</header>');
const fStart = html.indexOf('<footer');
const fEnd = html.indexOf('</footer>');

const headerBlock = hStart > -1 ? html.slice(hStart, hEnd + '</header>'.length) : '';
const footerBlock = fStart > -1 ? html.slice(fStart, fEnd + '</footer>'.length) : '';

console.log('header bytes:', headerBlock.length);
console.log('footer bytes:', footerBlock.length);
console.log('');
console.log('=== HEADER KEY ELEMENTS ===');
const checks = [
  ['logo img src', /<img[^>]+logo\.png[^>]*>/],
  ['brand heading', /الكشفية الحسنية/],
  ['sub-line', /فرع الساقية الحمراء/],
  ['desktop nav ul', /hidden xl:flex[^>]*>/],
  ['nav items count', null],
  ['AR/FR toggle', /AR\s*\/\s*FR/],
  ['CTA button', /bg-primary[^>]*>\s*<[^>]*>\s*انضم/],
  ['mobile hamburger', /aria-label="[^"]*(menu|القائمة)[^"]*"/i],
  ['mobile drawer', /id="mobile-menu"/],
  ['drawer close on click', /setMobileMenuOpen\(false\)/],
  ['sticky', /sticky top-0/],
];
for (const [label, re] of checks) {
  if (!re) continue;
  const m = headerBlock.match(re);
  console.log(`${label}: ${m ? 'OK' : 'CHECK-LOCALLY'}`);
}

// Count nav links in the desktop nav by looking for href="#..." inside the nav region
const navIdx = headerBlock.indexOf('hidden xl:flex');
const navRegion = navIdx > -1 ? headerBlock.slice(navIdx, navIdx + 4000) : headerBlock;
const hrefs = [...navRegion.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
console.log('');
console.log('desktop anchor links (' + hrefs.length + '):', [...new Set(hrefs)].join(' '));

const mlinks = [...headerBlock.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
console.log('all header links (' + mlinks.length + '):', [...new Set(mlinks)].join(' '));

console.log('');
console.log('=== FOOTER KEY ELEMENTS ===');
const fchecks = [
  ['4-column grid', /grid[^>]*lg:grid-cols-12/],
  ['branch logo', /logo\.png/],
  ['branch description', /التعليم/],
  ['quick links heading', /روابط سريعة/],
  ['contact heading', /معلومات التواصل/],
  ['national association', /shm\.ma/],
  ['social placeholder', /روابط التواصل الاجتماعي/],
  ['bottom bar', /جميع الحقوق/],
  ['year 2026', /2026/],
  ['language note', /العربية والفرنسية/],
];
for (const [label, re] of fchecks) {
  const m = footerBlock.match(re);
  console.log(`${label}: ${m ? 'OK' : 'CHECK-LOCALLY'}`);
}

console.log('');
console.log('=== OVERALL ===');
console.log('has <html dir="rtl">:', /<html[^>]*dir="rtl"/.test(html));
console.log('has lang="ar":', /lang="ar"/.test(html));
console.log('has IBM Plex Sans Arabic:', html.includes('IBM Plex Sans Arabic'));
console.log('bytes:', html.length);