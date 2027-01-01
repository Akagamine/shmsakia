'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Link from 'next/link';
import { fetchContentBySlug } from '@/store/slices/contentSlice';
import { fetchMemberStats } from '@/store/slices/memberSlice';
import { selectPublicSettings } from '@/store/slices/settingsSlice';
import { setPageLoading } from '@/store/slices/uiSlice';

export default function AboutPage() {
  const dispatch = useDispatch();
  const aboutContent = useSelector(state => state.content.current);
  const memberStats = useSelector(state => state.member.stats);
  const settings = useSelector(selectPublicSettings);

  const getSetting = (key, fallback) => settings[key] || fallback;

  useEffect(() => {
    dispatch(setPageLoading(true));
    Promise.all([
      dispatch(fetchContentBySlug('about-us')).unwrap(),
      dispatch(fetchMemberStats()).unwrap(),
    ]).finally(() => dispatch(setPageLoading(false)));
  }, [dispatch]);

  const committees = [
    { key: 'all', label: 'الكل', value: 'all' },
    { key: 'executive', label: 'المكتب المسير', value: 'executive' },
    { key: 'pedagogical', label: 'القطب التربوي', value: 'pedagogical' },
    { key: 'activities', label: 'التخييم والأنشطة', value: 'activities' },
    { key: 'media', label: 'الإعلام والتواصل', value: 'media' },
  ];

  return (
    <div className="min-h-screen">
      {/* Sticky Navigation Bar */}
      <header id="main-navbar" className="sticky top-0 z-50 bg-surface border-b border-outline-variant transition-colors duration-state-change ease-state-change">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="flex items-center justify-between gap-gutter-md py-3">
            <a href="/" class="flex items-center gap-gutter-md shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">
              <img src="/images/logo.png" alt="logo" className="h-8 w-auto" />
            </a>
            <nav className="flex items-center gap-4">
              <a href="/" className="font-label text-label-lg text-primary border-b-2 border-primary py-1 hover:border-primary transition-colors">الرئيسية</a>
              <a href="/about" className="font-label text-label-lg text-primary border-b-2 border-primary py-1 hover:border-primary transition-colors">من نحن</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Board Members Section */}
      <section id="board-members" className="bg-surface py-section-lg">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="mb-12">
            <h2 className="font-title text-title-lg text-on-surface mb-4">أعضاء المكتب</h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty mb-8">
              يعرض هذا القسم أعضاء المكتب المسير لفرع الساقية الحمراء وأعضاء القطب التربوي، التخييم والأنشطة، والإعلام والتواصل، مع أدوارهم ومسؤولياتهم.
            </p>
          </div>

          {/* Committee Filter Bar */}
          <div className="committee-filter-bar mb-8">
            {committees.map((committee) => (
              <button
                key={committee.key}
                type="button"
                data-committee={committee.value}
                className={`committee-filter-btn px-3.5 py-2 rounded bg-primary text-on-primary font-label text-label-md ${committee.value === 'all' ? 'bg-primary text-on-primary' : 'bg-surface-alt text-on-surface border border-outline-variant font-label text-label-md hover:border-primary'}`}
              >
                {committee.label}
              </button>
            ))}
          </div>

          {/* Board Members Grid */}
          <div className="grid gap-gutter-lg" data-committee-filter>
            {[executiveMembers, pedagogicalMembers, activitiesMembers, mediaMembers].flat().map((member, index) => (
              <article
                key={index}
                data-committee-cat={member.committee}
                className="board-card bg-surface border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md h-full transition-colors duration-state-change hover:border-primary"
              >
                <div className="flex flex-col gap-gutter-md">
                  <div className="flex items-center gap-gutter-md">
                    <div className={`w-16 h-16 rounded-md ${member.containerColor} flex items-center justify-center shrink-0`}>
                      <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">{member.icon}</span>
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="self-start px-2.5 py-0.5 rounded-sm ${member.containerColor} text-on-${member.containerColor.replace('-container', '')} font-label text-label-sm">
        {member.position}
      </span>
                    </div>
                  </div>
                  <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant text-pretty">
                    {member.description}
                  </p>
                </div>
                <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between text-on-surface-variant font-label text-label-sm">
                  <span>{member.committeeLabel}</span>
                  <span className="font-mono">{member.institutionalEmail}</span>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Governance Banner */}
      <section className="py-20 bg-surface-alt border-t border-outline-variant pt-section-sm">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="bg-surface-alt border border-outline-variant rounded-md p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-on-surface">الالتزام بالقانون الأساسي للجمعية</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant text-pretty">
                يعمل مكتب فرع الساقية الحمراء في تناغم تام مع التوجهات الوطنية والمفوضية العامة للكشفية الحسنية المغربية.
              </p>
            </div>
            <a
              href="https://shm.ma" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-gutter-sm bg-surface border border-primary text-primary px-gutter-lg py-3 rounded font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors duration-state-change shrink-0"
            >
              <span>زيارة البوابة الوطنية shm.ma</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">open_in_new</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

// Board member data based on Stitch Page 6 design
const executiveMembers = [
  {
    id: 1,
    committee: 'executive',
    containerColor: 'primary-container',
    icon: 'person',
    position: 'قائد(ة) الفرع',
    description: 'الإشراف العام على تسيير فرع الساقية الحمراء، Representing the branch at national bodies and local partners, and following up on the annual program implementation.',
    committeeLabel: 'المكتب المسير',
    institutionalEmail: '[البريد المؤسساتي]',
  },
  {
    id: 2,
    committee: 'executive',
    containerColor: 'secondary-container',
    icon: 'person',
    position: 'نائب(ة) قائد الفرع',
    description: 'Supporting branch leadership in field coordination between scout units, following up on partnership projects and voluntary initiatives.',
    committeeLabel: 'المكتب المسير',
    institutionalEmail: '[البريد المؤسساتي]',
  },
  {
    id: 3,
    committee: 'executive',
    containerColor: 'surface-container',
    icon: 'edit_document',
    position: 'الكاتب(ة) العام',
    description: 'Documenting meeting minutes, managing administrative archive and membership records, and preparing annual literary reports for the branch.',
    committeeLabel: 'المكتب المسير',
    institutionalEmail: '[البريد المؤسساتي]',
  },
  {
    id: 4,
    committee: 'executive',
    containerColor: 'accent-container',
    icon: 'account_balance_wallet',
    position: 'أمين(ة) المال',
    description: 'Financial management and accounting of the branch budget, following up on membership dues, and preparing annual financial reports.',
    committeeLabel: 'المكتب المسير',
    institutionalEmail: '[البريد المؤسساتي]',
  },
];

const pedagogicalMembers = [
  {
    id: 5,
    committee: 'pedagogical',
    containerColor: 'primary-container',
    icon: 'school',
    position: 'مسؤول(ة) القطب التربوي',
    description: 'Following up on the five scout educational phases, organizing training courses to develop leaders\' capacities.',
    committeeLabel: 'القطب التربوي',
    institutionalEmail: '[البريد المؤسساتي]',
  },
];

const activitiesMembers = [
  {
    id: 6,
    committee: 'activities',
    containerColor: 'surface-container',
    icon: 'camping',
    position: 'مسؤول(ة) التخييم والأنشطة',
    description: 'Planning logistic and educational scout camps, field excursions, and cleanliness and planting campaigns in the region.',
    committeeLabel: 'التخييم والأنشطة',
    institutionalEmail: '[البريد المؤسساتي]',
  },
];

const mediaMembers = [
  {
    id: 7,
    committee: 'media',
    containerColor: 'secondary-container',
    icon: 'campaign',
    position: 'مسؤول(ة) الإعلام والتواصل',
    description: 'Covering branch activities and initiatives, managing press releases and image gallery, and coordinating with the national platform.',
    committeeLabel: 'الإعلام والتواصل',
    institutionalEmail: '[البريد المؤسساتي]',
  },
];