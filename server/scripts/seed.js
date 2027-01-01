import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Setting from '../models/Setting.js';
import Content from '../models/Content.js';
import Member from '../models/Member.js';
import Donation from '../models/Donation.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/scout-association');
    console.log('MongoDB Connected for seeding');
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const seedData = async () => {
  await connectDB();

  try {
    await User.deleteMany({});
    await Setting.deleteMany({});
    await Content.deleteMany({});
    await Member.deleteMany({});
    await Donation.deleteMany({});

    const admin = await User.create({
      name: 'مدير الجمعية',
      email: 'admin@scout.org',
      password: 'admin123',
      role: 'superadmin',
      phone: '0501234567'
    });

    console.log('Admin user created:', admin.email);

    const settings = [
      { key: 'site_name', value: 'جمعية الكشافة العربية السعودية - فرع الرياض', label: 'اسم الموقع', group: 'general', type: 'string', isPublic: true },
      { key: 'site_tagline', value: 'بناء الإنسان، تنمية الوطن', label: 'شعار الموقع', group: 'general', type: 'string', isPublic: true },
      { key: 'site_logo', value: '', label: 'شعار الموقع', group: 'appearance', type: 'image', isPublic: true },
      { key: 'primary_color', value: '#0d47a1', label: 'اللون الأساسي', group: 'appearance', type: 'color', isPublic: true },
      { key: 'secondary_color', value: '#1565c0', label: 'اللون الثانوي', group: 'appearance', type: 'color', isPublic: true },
      { key: 'contact_email', value: 'info@scout.org', label: 'بريد التواصل', group: 'general', type: 'string', isPublic: true },
      { key: 'contact_phone', value: '+966 11 123 4567', label: 'هاتف التواصل', group: 'general', type: 'string', isPublic: true },
      { key: 'contact_address', value: 'الرياض، حي الملز، طريق الملك فهد', label: 'العنوان', group: 'general', type: 'string', isPublic: true },
      { key: 'facebook_url', value: 'https://facebook.com/scoutsa', label: 'فيسبوك', group: 'social', type: 'string', isPublic: true },
      { key: 'twitter_url', value: 'https://twitter.com/scoutsa', label: 'تويتر', group: 'social', type: 'string', isPublic: true },
      { key: 'instagram_url', value: 'https://instagram.com/scoutsa', label: 'انستغرام', group: 'social', type: 'string', isPublic: true },
      { key: 'youtube_url', value: 'https://youtube.com/scoutsa', label: 'يوتيوب', group: 'social', type: 'string', isPublic: true },
      { key: 'meta_title', value: 'جمعية الكشافة - فرع الرياض', label: 'عنوان SEO', group: 'seo', type: 'string', isPublic: true },
      { key: 'meta_description', value: 'جمعية الكشافة العربية السعودية فرع الرياض - بناء القيادات الشابة', label: 'وصف SEO', group: 'seo', type: 'string', isPublic: true },
      { key: 'meta_keywords', value: 'كشافة، شباب، قيادة، تطوع، السعودية، رياض', label: 'كلمات مفتاحية SEO', group: 'seo', type: 'string', isPublic: true },
      { key: 'donation_enabled', value: true, label: 'تفعيل التبرعات', group: 'payment', type: 'boolean' },
      { key: 'membership_enabled', value: true, label: 'تفعيل العضوية', group: 'payment', type: 'boolean' },
      { key: 'default_currency', value: 'SAR', label: 'العملة الافتراضية', group: 'payment', type: 'select', options: [{ value: 'SAR', label: 'ريال سعودي' }, { value: 'USD', label: 'دولار أمريكي' }] }
    ];

    await Setting.insertMany(settings);
    console.log('Settings seeded');

    const contents = [
      {
        title: 'من نحن',
        slug: 'about-us',
        excerpt: 'جمعية الكشافة العربية السعودية فرع الرياض - نبني قادة المستقبل',
        content: '<h2>رؤيتنا</h2><p>نحن نؤمن بأن الكشافة هي مدرسة الحياة، نبني من خلالها أجيالاً واعية ومسؤولة قادرة على قيادة المستقبل.</p><h2>رسالتنا</h2><p>توفير بيئة كشافية متميزة تساهم في بناء شخصية المتطوع وتنمية مهاراته القيادية والاجتماعية.</p><h2>قيمنا</h2><ul><li>الانتماء والولاء</li><li>القيادة والمسؤولية</li><li>التطوع والعطاء</li><li>التميز والإبداع</li></ul>',
        type: 'page',
        category: 'about',
        status: 'published',
        isFeatured: true,
        author: admin._id,
        publishAt: new Date()
      },
      {
        title: 'برامجنا الكشفية',
        slug: 'our-programs',
        excerpt: 'مجموعة متنوعة من البرامج الكشفية لجميع المراحل العمرية',
        content: '<h2>مراحلنا الكشفية</h2><ul><li><strong>الزهرات (6-11 سنة):</strong> أنشطة ترفيهية وتعليمية</li><li><strong>الأشبال (12-14 سنة):</strong> مهارات كشفية وقيادية</li><li><strong>الكشافة (15-17 سنة):</strong> مغامرات وتحديات</li><li><strong>الجوالة (18-21 سنة):</strong> خدمة مجتمعية وقيادة</li><li><strong>القادة (21+):</strong> تدريب وتطوير القيادات</li></ul>',
        type: 'page',
        category: 'programs',
        status: 'published',
        isFeatured: true,
        author: admin._id,
        publishAt: new Date()
      },
      {
        title: 'انطلاق المخيم الكشفي الصيفي السنوي',
        slug: 'summer-camp-2024',
        excerpt: 'مخيم كشفي صيفي مميز لمدة أسبوع في أحضان الطبيعة',
        content: '<p>نعلن عن انطلاق المخيم الكشفي الصيفي السنوي لفرع الرياض، حيث سيشارك أكثر من 200 كشاف في أنشطة متنوعة تشمل المهارات الكشفية، الرياضة، والخدمات المجتمعية.</p><h3>تفاصيل المخيم:</h3><ul><li>المدة: 7 أيام</li><li>الموقع: متنزه ثادق الوطني</li><li>الفئة العمرية: 12-18 سنة</li><li>الرسوم: 500 ريال (تشمل السكن والوجبات والنقل)</li></ul>',
        type: 'event',
        category: 'camps',
        status: 'published',
        isFeatured: true,
        eventDate: new Date('2024-07-15'),
        eventLocation: 'متنزه ثادق الوطني، الرياض',
        eventPrice: 500,
        author: admin._id,
        publishAt: new Date(),
        tags: ['مخيم', 'صيف', 'أنشطة']
      },
      {
        title: 'ورشة عمل: القيادة الكشفية الحديثة',
        slug: 'leadership-workshop-2024',
        excerpt: 'ورشة تدريبية متخصصة لتطوير مهارات القيادة لدى القادة الكشفيين',
        content: '<p>تنظم الجمعية ورشة عمل متخصصة في القيادة الكشفية الحديثة، يقدمها مدربون معتمدون دولياً.</p><h3>محاور الورشة:</h3><ul><li>أساسيات القيادة الكشفية</li><li>إدارة الفرق الكشفية</li><li>التخطيط الاستراتيجي للأنشطة</li><li>حل النزاعات وبناء الفريق</li></ul>',
        type: 'event',
        category: 'training',
        status: 'published',
        isFeatured: true,
        eventDate: new Date('2024-06-20'),
        eventLocation: 'قاعة التدريب الرئيسية، مقر الجمعية',
        eventPrice: 200,
        author: admin._id,
        publishAt: new Date(),
        tags: ['تدريب', 'قيادة', 'قادة']
      },
      {
        title: 'حفل تكريم الكشافة المتميزين للعام 2023',
        slug: 'honoring-ceremony-2023',
        excerpt: 'احتفال سنوي بتكريم الكشافة والقادة المتميزين في مختلف المجالات',
        content: '<p>تقيم الجمعية حفلها السنوي لتكريم الكشافة والقادة الذين حققوا إنجازات متميزة خلال العام 2023 في مجالات الخدمة المجتمعية، المهارات الكشفية، والقيادة.</p>',
        type: 'news',
        category: 'events',
        status: 'published',
        isFeatured: true,
        author: admin._id,
        publishAt: new Date('2024-01-15'),
        tags: ['تكريم', 'إنجازات', 'احتفال']
      },
      {
        title: 'افتتاح مركز التدريب الكشفي الجديد',
        slug: 'new-training-center-opening',
        excerpt: 'افتتاح مركز تدريب مجهز بأحدث التقنيات لتطوير القيادات الكشفية',
        content: '<p>تم افتتاح مركز التدريب الكشفي الجديد في مقر الجمعية بحي الملز، والذي يضم قاعات تدريب مجهزة، مكتبة كشفية، ومختبر مهارات.</p>',
        type: 'news',
        category: 'announcements',
        status: 'published',
        isFeatured: true,
        author: admin._id,
        publishAt: new Date('2024-02-01'),
        tags: ['افتتاح', 'مركز تدريب', 'جديد']
      }
    ];

    await Content.insertMany(contents);
    console.log('Content seeded');

    // Create member users and members
    const memberUsersData = [
      { name: 'أحمد محمود', email: 'ahmed@scout.org', password: 'user123', role: 'user', phone: '0612345678' },
      { name: 'فاطمة الزهراء', email: 'fatima@scout.org', password: 'user123', role: 'user', phone: '0623456789' },
      { name: 'عمر الفاروق', email: 'omar@scout.org', password: 'user123', role: 'user', phone: '0634567890' },
      { name: 'مريم الصالح', email: 'maryam@scout.org', password: 'user123', role: 'user', phone: '0645678901' },
      { name: 'يوسف العلوي', email: 'youssef@scout.org', password: 'user123', role: 'user', phone: '0656789012' }
    ];

    const createdUsers = await User.insertMany(memberUsersData);
    console.log('Member users created');

    const ranks = ['زهرات', 'أشبال', 'كشافة', 'جوالة', 'قادة'];
    const membersData = createdUsers.map((user, index) => ({
      user: user._id,
      memberNumber: `SHM-2024-${(index + 1).toString().padStart(4, '0')}`,
      scoutRank: ranks[index % ranks.length],
      troop: 'فوج الساقية الحمراء',
      joinDate: new Date('2024-01-01'),
      expiryDate: new Date('2025-12-31'),
      status: 'نشط'
    }));

    await Member.insertMany(membersData);
    console.log('Members seeded');

    // Create donations seed data
    const donationsData = [
      { donorName: 'محسن كريم', donorEmail: 'donor1@example.com', amount: 5000, type: 'general', paymentStatus: 'completed', transactionId: 'TXN-1001', receiptNumber: 'RCPT-2401-0001' },
      { donorName: 'شركة الأمل', donorEmail: 'company@example.com', amount: 15000, type: 'project', paymentStatus: 'completed', transactionId: 'TXN-1002', receiptNumber: 'RCPT-2401-0002' },
      { donorName: 'فاعل خير', donorEmail: 'anonymous@example.com', amount: 3000, type: 'sadaqah', paymentStatus: 'completed', isAnonymous: true, transactionId: 'TXN-1003', receiptNumber: 'RCPT-2401-0003' },
      { donorName: 'خديجة الإدريسي', donorEmail: 'khadija@example.com', amount: 2500, type: 'zakat', paymentStatus: 'completed', transactionId: 'TXN-1004', receiptNumber: 'RCPT-2401-0004' }
    ];

    await Donation.insertMany(donationsData);
    console.log('Donations seeded');

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();