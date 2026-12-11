import { useState } from 'react';
import Layout from '../components/Layout';
import Link from 'next/link';
import Head from 'next/head';
import Icon from '../components/Icon';
import { SITE_URL, OG_IMAGE, ORGANIZATION_SCHEMA, FOUNDER_SCHEMA, WEBSITE_SCHEMA } from '../lib/seo';

const CORE_SPECIALTIES = [
  {
    id: 'real-estate',
    icon: 'gavel',
    title: 'العقارات والملكية والتسجيل',
    desc: 'فحص عقود البيع والشراء، التسجيل بالشهر العقاري، وقسمة المال الشائع واسترداد العقار الموروث المغتصب أمام القضاء المدني.',
    highlights: [
      'فحص سندات الملكية والتوكيلات قبل الشراء',
      'قسمة المال الشائع واسترداد العقار الموروث المغتصب',
      'إجراءات الشهر العقاري وصحة ونفاذ العقود والحيازة',
    ],
    href: '/specialties/real-estate',
    audience: 'individual',
  },
  {
    id: 'contracts-civil',
    icon: 'file-contract',
    title: 'العقود والمنازعات المدنية',
    desc: 'صياغة ومراجعة العقود قبل التوقيع، ومباشرة دعاوى الإخلال بالتعاقد والفسخ والتعويض والمطالبات المالية وقسمة المال الشائع.',
    highlights: [
      'صياغة ومراجعة عقود البيع والمقاولات والإيجار',
      'توجيه الإنذارات الرسمية وإثبات الإخلال التعاقدي',
      'دعاوى الفسخ والتنفيذ والتعويض وتحصيل المديونيات',
    ],
    href: '/specialties/contracts-civil',
    audience: 'individual',
  },
  {
    id: 'business-commercial',
    icon: 'balance-scale',
    title: 'الشركات والمعاملات التجارية',
    desc: 'متخصصون في كل ما تحتاجه الشركات: التأسيس، عقود الشراكة والتوريد والمقاولات، اللوائح الداخلية، والتحكيم والوساطة.',
    highlights: [
      'كل ما تحتاجه الشركات من تأسيس وحوكمة ولوائح عمل',
      'التحكيم والوساطة وفض المنازعات التجارية',
      'الفحص القانوني قبل الاستثمار وتحصيل المديونيات',
    ],
    href: '/specialties/business-commercial',
    audience: 'business',
  },
  {
    id: 'appeals',
    icon: 'university',
    title: 'الطعون ودرجات التقاضي العليا',
    desc: 'قراءة الأحكام ودراسة أسباب الطعن بالنقض (المدني والجنائي) والطعون أمام المحكمة الإدارية العليا والدستورية العليا.',
    highlights: [
      'إعداد صحف ومذكرات الطعن بالنقض المدني والجنائي',
      'الطعون أمام المحكمة الإدارية العليا وطلبات وقف التنفيذ',
      'الدعاوى والمذكرات أمام المحكمة الدستورية العليا',
    ],
    href: '/specialties/appeals',
    audience: 'individual',
  },
  {
    id: 'administrative',
    icon: 'building',
    title: 'القضاء الإداري ومجلس الدولة',
    desc: 'الطعن على القرارات الإدارية، منازعات الموظفين العموميين، العقود الإدارية، التراخيص، ودعاوى التعويض أمام مجلس الدولة.',
    highlights: [
      'التظلمات الإدارية ودعاوى الإلغاء ووقف التنفيذ',
      'منازعات الموظفين العموميين والقرارات التأديبية',
      'منازعات العقود الإدارية والتوريد والمقاولات الحكومية',
    ],
    href: '/specialties/administrative',
    audience: 'individual',
  },
  {
    id: 'labor',
    icon: 'briefcase',
    title: 'القضايا العمالية ومستحقات العمال',
    desc: 'كل ما يخص مستحقات العمال ومطالباتهم: الفصل التعسفي، الأجور المتأخرة، رصيد الإجازات، مكافأة نهاية الخدمة، وإصابات العمل.',
    highlights: [
      'حساب والمطالبة بكافة مستحقات العامل وتعويض الفصل',
      'إثبات علاقة العمل والأجر الفعلي أمام المحاكم العمالية',
      'شكاوى مكتب العمل ومطالبات رصيد الإجازات والمكافأة',
    ],
    href: '/specialties/labor',
    audience: 'individual',
  },
];

const ACCORDION_SPECIALTIES = [
  {
    id: 'criminal',
    icon: 'shield-alt',
    title: 'القضايا الجنائية',
    summary: 'نتولى الدفاع عن المجني عليه في استرداد حقه، أو الدفاع عن المتهم في جميع مراحل التحقيق والمحاكمة.',
    points: [
      'الدفاع عن المجني عليه: متابعة البلاغات والمحاضر، تحريك الجنح المباشرة، والادعاء بالحق المدني.',
      'الدفاع عن المتهم: حضور تحقيقات النيابة العامة، دراسة الأدلة والإجراءات، والمرافعة في الجنح والجنايات.',
      'إعداد مذكرات النقض الجنائي والطعون على الأحكام الصادرة بالإدانة.',
    ],
    note: 'تُدرس كل قضية بسرية تامة بناءً على محاضر التحقيق وأدلة الثبوت والنفي.',
    audience: 'individual',
  },
  {
    id: 'family',
    icon: 'users',
    title: 'الأحوال الشخصية',
    summary: 'مباشرة دعاوى النفقات، الحضانة، استرداد مسكن الحضانة، والطلاق والخلع بخصوصية تامة واحترام.',
    points: [
      'دعاوى النفقات بأنواعها (نفقة الزوجية، الصغار، المصاريف الدراسية والعلاجية، والمتعة والعدة).',
      'دعاوى الحضانة والرؤية واسترداد مسكن الحضانة أو أجر المسكن.',
      'دعاوى الطلاق للضرر، الخلع، وإثبات الحقوق المترتبة على إنهاء العلاقة الزوجية.',
    ],
    note: 'ملاحظة قانونية: منازعات المواريث الخاصة بقسمة المال الشائع أو استرداد عقار موروث مغتصب هي من صميم القضاء المدني وتُباشَر في قسم العقارات والمنازعات المدنية.',
    audience: 'individual',
  },
];

export default function Specialties() {
  const [openIds, setOpenIds] = useState(['criminal', 'family']);

  const toggleAccordion = (id) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <Layout>
      <Head>
        <title>تخصصات قانونية في أسوان | عقارات وعقود وشركات وطعون – مكتب جاد الرب</title>
        <meta
          name="description"
          content="تخصصات مكتب جاد الرب للمحاماة في أسوان: العقارات وقسمة المال الشائع، العقود، الشركات والتحكيم، الطعون، القضاء الإداري، القضايا العمالية، الجنائي والأحوال الشخصية."
        />
        <link rel="canonical" href={`${SITE_URL}/specialties`} />
        <meta property="og:title" content="تخصصات قانونية في أسوان | مكتب جاد الرب" />
        <meta
          property="og:description"
          content="استعرض التخصصات القانونية لمكتب جاد الرب في أسوان ومصر: العقارات، العقود، الشركات والتحكيم، الطعون، القضاء الإداري، والعمال."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/specialties`} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                ORGANIZATION_SCHEMA,
                FOUNDER_SCHEMA,
                {
                  '@type': 'CollectionPage',
                  '@id': `${SITE_URL}/specialties#webpage`,
                  url: `${SITE_URL}/specialties`,
                  name: 'التخصصات القانونية لمكتب جاد الرب في أسوان',
                  description:
                    'فهرس التخصصات القانونية لمكتب جاد الرب للمحاماة والاستشارات القانونية في أسوان ومختلف محافظات مصر.',
                  isPartOf: { '@id': `${SITE_URL}/#website` },
                  about: { '@id': `${SITE_URL}/#organization` },
                },
                WEBSITE_SCHEMA,
              ],
            }),
          }}
        />
      </Head>

      <section className="hero-specialties" aria-label="التخصصات القانونية">
        <div className="hero-pattern"></div>
        <div className="hero-glow"></div>
        <div className="hero-glow-2"></div>
        <div className="hero-inner">
          <div className="hero-title-wrap reveal">
            <span className="en-tag">LEGAL SPECIALTIES</span>
            <h1>
              التخصصات <span className="gold-text">القانونية</span>
            </h1>
            <p className="sub">
              لا يلزم أن تعرف التصنيف القانوني لمسألتك؛ اختر المجال الأقرب أو اعرض علينا الوقائع لنرشدك إلى المسار الصحيح.
            </p>
          </div>
          <div className="hero-cta">
            <Link href="/contact?tab=consult#service-form" className="btn-gold">
              ابدأ بطلب استشارة <Icon name="arrow-left" style={{ marginRight: '8px' }} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-gray" aria-label="التخصصات الرئيسية">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">التخصصات الأساسية</span>
            <h2>الأدلة الكاملة للتخصصات القضائية والاستشارية</h2>
            <p>
              كل بطاقة تقودك إلى صفحة مستقلة تشرح متى تحتاج الخدمة، والمستندات الأولية المطلوبة، والمخاطر الشائعة، والأسئلة المتكررة.
            </p>
          </div>

          <div className="core-spec-grid">
            {CORE_SPECIALTIES.map((spec) => (
              <article key={spec.id} className="core-spec-card">
                <div className="core-spec-top">
                  <div className="core-spec-icon">
                    <Icon name={spec.icon} />
                  </div>
                  <h3>{spec.title}</h3>
                </div>
                <p className="core-spec-desc">{spec.desc}</p>
                <ul className="core-spec-list">
                  {spec.highlights.map((item, idx) => (
                    <li key={idx}>
                      <Icon name="check-circle" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="core-spec-actions">
                  <Link href={spec.href} className="btn-gold">
                    تفاصيل التخصص والمستندات <Icon name="arrow-left" style={{ marginRight: '6px' }} />
                  </Link>
                  <Link
                    href={`/contact?audience=${spec.audience}&tab=consult&specialty=${encodeURIComponent(spec.title)}#service-form`}
                    className="btn-outline-gold"
                  >
                    اعرض مسألتك
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="arb-banner">
            <div className="arb-banner-text">
              <strong>التحكيم والوساطة:</strong> نُدرج خدمات التحكيم والوساطة وصياغة شروط التحكيم مباشرة ضمن خدمات{' '}
              <Link href="/sectors/business">الشركات والمنشآت</Link> و<Link href="/sectors/investors">المستثمرين ورجال الأعمال</Link> لمخاطبة كل فئة حسب احتياجها.
            </div>
          </div>
        </div>
      </section>

      <section className="section section-light" aria-label="القضايا الجنائية والأحوال الشخصية">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">مجالات متخصصة إضافية</span>
            <h2>القضايا الجنائية والأحوال الشخصية</h2>
            <p>نقدّم هذه الخدمات بخصوصية تامة؛ ويمكنك طيّ التفاصيل أو فتحها في أي وقت.</p>
          </div>

          <div className="acc-spec-grid">
            {ACCORDION_SPECIALTIES.map((item) => {
              const isOpen = openIds.includes(item.id);
              return (
                <article key={item.id} className={`acc-spec-card ${isOpen ? 'is-open' : ''}`}>
                  <div className="acc-spec-header">
                    <div className="acc-spec-title-wrap">
                      <div className="other-spec-icon">
                        <Icon name={item.icon} />
                      </div>
                      <div>
                        <h3>{item.title}</h3>
                        <p className="acc-spec-summary">{item.summary}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="acc-toggle-btn"
                      onClick={() => toggleAccordion(item.id)}
                      aria-expanded={isOpen}
                    >
                      {isOpen ? 'إخفاء التفاصيل' : 'اعرف ما نقدمه'}
                      <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} style={{ marginRight: '6px' }} />
                    </button>
                  </div>

                  {isOpen && (
                    <div className="acc-spec-body">
                      <ul className="core-spec-list">
                        {item.points.map((pt, idx) => (
                          <li key={idx}>
                            <Icon name="check-circle" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="acc-spec-note">{item.note}</p>
                      <div className="acc-spec-footer">
                        <Link
                          href={`/contact?audience=${item.audience}&tab=consult&specialty=${encodeURIComponent(item.title)}#service-form`}
                          className="btn-gold"
                        >
                          استشرنا في هذا المجال <Icon name="arrow-left" style={{ marginRight: '6px' }} />
                        </Link>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="cta-section" aria-label="طلب استشارة">
        <div className="section-inner reveal">
          <span className="eyebrow">تواصل معنا</span>
          <h2>غير متأكد من التخصص المناسب لحالتك؟</h2>
          <p>اشرح لنا ما حدث بكلماتك العادية وسنوجّهك إلى الإجراء السليم.</p>
          <div className="cta-buttons" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link href="/contact?tab=consult#service-form" className="btn-gold">
              اطلب استشارة مجانية
            </Link>
            <Link href="/sectors" className="btn-outline-gold">
              تصفح خدماتنا حسب العميل
            </Link>
          </div>
        </div>
      </section>

      <style jsx>{`
        .core-spec-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.5rem;
        }
        .core-spec-card {
          background: #ffffff;
          border-radius: 16px;
          padding: 1.8rem;
          border: 1px solid rgba(13, 27, 42, 0.08);
          border-top: 3px solid var(--matte-gold);
          box-shadow: 0 10px 28px rgba(13, 27, 42, 0.05);
          display: flex;
          flex-direction: column;
        }
        .core-spec-top {
          display: flex;
          align-items: center;
          gap: 0.9rem;
          margin-bottom: 1rem;
        }
        .core-spec-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: rgba(16, 42, 67, 0.07);
          color: var(--matte-gold);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          flex-shrink: 0;
        }
        .core-spec-top h3 {
          color: var(--deep-navy);
          font-size: 1.2rem;
          line-height: 1.4;
          margin: 0;
        }
        .core-spec-desc {
          color: var(--text-secondary);
          line-height: 1.8;
          margin-bottom: 1rem;
          font-size: 0.95rem;
        }
        .core-spec-list {
          list-style: none;
          padding: 0;
          margin: 0 0 1.4rem;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
          flex: 1;
        }
        .core-spec-list li {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          font-size: 0.92rem;
          color: var(--charcoal);
          line-height: 1.65;
        }
        .core-spec-list li :global(svg) {
          color: var(--matte-gold);
          margin-top: 4px;
          flex-shrink: 0;
        }
        .core-spec-actions {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }
        .core-spec-actions :global(a) {
          text-align: center;
          justify-content: center;
        }

        .arb-banner {
          margin-top: 1.75rem;
          background: #ffffff;
          border: 1px solid rgba(176, 141, 87, 0.4);
          border-right: 4px solid var(--matte-gold);
          border-radius: 12px;
          padding: 1rem 1.35rem;
          color: var(--text-secondary);
          font-size: 0.95rem;
          line-height: 1.75;
        }
        .arb-banner strong {
          color: var(--deep-navy);
        }
        .arb-banner :global(a) {
          color: var(--deep-navy);
          font-weight: 700;
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        .acc-spec-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.5rem;
          align-items: start;
        }
        .acc-spec-card {
          background: #fafaf8;
          border: 1px solid rgba(13, 27, 42, 0.1);
          border-top: 3px solid var(--deep-navy);
          border-radius: 16px;
          padding: 1.5rem;
          transition: border-color 0.25s ease;
        }
        .acc-spec-card.is-open {
          background: #ffffff;
          border-color: rgba(176, 141, 87, 0.45);
          border-top-color: var(--matte-gold);
          box-shadow: 0 10px 26px rgba(13, 27, 42, 0.05);
        }
        .acc-spec-header {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .acc-spec-title-wrap {
          display: flex;
          align-items: flex-start;
          gap: 0.85rem;
        }
        .other-spec-icon {
          width: 44px;
          height: 44px;
          border-radius: 11px;
          background: rgba(176, 141, 87, 0.15);
          color: var(--deep-navy);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          flex-shrink: 0;
        }
        .acc-spec-title-wrap h3 {
          color: var(--deep-navy);
          font-size: 1.18rem;
          margin: 0 0 0.35rem;
        }
        .acc-spec-summary {
          color: var(--text-secondary);
          font-size: 0.93rem;
          line-height: 1.7;
          margin: 0;
        }
        .acc-toggle-btn {
          align-self: flex-start;
          background: rgba(16, 42, 67, 0.06);
          color: var(--deep-navy);
          border: 1px solid rgba(16, 42, 67, 0.14);
          border-radius: 8px;
          padding: 0.48rem 0.95rem;
          font-family: inherit;
          font-size: 0.88rem;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          transition: background 0.2s ease, border-color 0.2s ease;
        }
        .acc-toggle-btn:hover {
          background: rgba(176, 141, 87, 0.16);
          border-color: var(--matte-gold);
        }
        .acc-spec-body {
          margin-top: 1.25rem;
          padding-top: 1.2rem;
          border-top: 1px solid rgba(13, 27, 42, 0.08);
        }
        .acc-spec-note {
          background: rgba(176, 141, 87, 0.1);
          border-right: 3px solid var(--matte-gold);
          padding: 0.75rem 0.95rem;
          border-radius: 8px;
          font-size: 0.88rem;
          color: var(--deep-navy);
          line-height: 1.7;
          margin: 0 0 1.15rem;
        }
        .acc-spec-footer {
          display: flex;
        }

        @media (max-width: 980px) {
          .core-spec-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .acc-spec-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .core-spec-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </Layout>
  );
}
