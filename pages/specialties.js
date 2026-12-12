import { useState } from 'react';
import Layout from '../components/Layout';
import Link from 'next/link';
import Head from 'next/head';
import Icon from '../components/Icon';
import { SITE_URL, SITE_NAME, OG_IMAGE, ORGANIZATION_SCHEMA, FOUNDER_SCHEMA, WEBSITE_SCHEMA } from '../lib/seo';
import {
  WHAT_HAPPENED_OPTIONS,
  CORE_SPECIALTIES,
  ACCORDION_SPECIALTIES,
} from '../lib/specialties-data';

export default function Specialties() {
  const [openIds, setOpenIds] = useState(['criminal', 'family']);

  const toggleAccordion = (id) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <Layout>
      <Head>
        <title>{`التخصصات القانونية | ${SITE_NAME}`}</title>
        <meta
          name="description"
          content="تخصصات مكتب جاد الرب للمحاماة في أسوان: الطعون بالنقض والإدارية العليا، العقارات وقسمة المال الشائع، العقود، الشركات والتحكيم، القضاء الإداري، والقضايا العمالية."
        />
        <link rel="canonical" href={`${SITE_URL}/specialties`} />
        <meta property="og:title" content={`التخصصات القانونية | ${SITE_NAME}`} />
        <meta
          property="og:description"
          content="ماذا حدث معك؟ اختر موقفك أو استعرض التخصصات القانونية لمكتب جاد الرب في أسوان ومصر."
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
                  name: `التخصصات القانونية — ${SITE_NAME}`,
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
              لا يلزم أن تعرف التصنيف القانوني لمسألتك؛ اختر الموقف الأقرب لما حدث معك أو استعرض التخصصات مباشرة.
            </p>
          </div>
          <div className="hero-cta">
            <Link href="/contact?tab=consult#service-form" className="btn-gold">
              ابدأ بطلب استشارة <Icon name="arrow-left" style={{ marginRight: '8px' }} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-light what-happened-section" aria-label="ماذا حدث">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">مدخل سريع بحسب موقفك</span>
            <h2>ماذا حدث معك؟</h2>
            <p>اختر الموقف الذي يصف حالتك لنوجّهك مباشرة إلى الدليل القانوني المناسب وطلب الاستشارة.</p>
          </div>
          <div className="what-happened-grid">
            {WHAT_HAPPENED_OPTIONS.map((opt) => (
              <Link key={opt.id} href={opt.href} className="what-happened-pill">
                <span className="wh-icon">
                  <Icon name={opt.icon} />
                </span>
                <span className="wh-label">{opt.label}</span>
                <Icon name="arrow-left" className="wh-arrow" />
              </Link>
            ))}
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
              <article key={spec.id} className={`core-spec-card ${spec.featured ? 'is-featured' : ''}`}>
                {spec.featured && <span className="featured-badge">درجات التقاضي العليا</span>}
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
            <Link href="/about" className="btn-outline-gold">
              تعرّف على المكتب والمحامي بالنقض
            </Link>
          </div>
        </div>
      </section>

      <style jsx>{`
        .what-happened-section {
          padding-top: 2.5rem;
          padding-bottom: 2.5rem;
          border-bottom: 1px solid rgba(13, 27, 42, 0.08);
        }
        .what-happened-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }
        .what-happened-pill {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          background: #ffffff;
          border: 1px solid rgba(16, 42, 67, 0.14);
          box-shadow: 0 4px 14px rgba(13, 27, 42, 0.04);
          border-radius: 12px;
          padding: 1rem 1.15rem;
          color: var(--deep-navy);
          text-decoration: none;
          font-weight: 700;
          font-size: 0.93rem;
          line-height: 1.5;
          transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
        }
        .what-happened-pill:hover {
          border-color: var(--matte-gold);
          box-shadow: 0 8px 20px rgba(13, 27, 42, 0.08);
          transform: translateY(-2px);
        }
        .wh-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          background: rgba(176, 141, 87, 0.16);
          color: var(--deep-navy);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 1rem;
        }
        .wh-label {
          flex: 1;
          min-width: 0;
        }
        .what-happened-pill :global(.wh-arrow) {
          color: var(--matte-gold);
          flex-shrink: 0;
          margin-inline-start: 0.35rem;
        }

        .core-spec-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1.5rem;
        }
        .core-spec-card {
          position: relative;
          background: #ffffff;
          border-radius: 16px;
          padding: 1.8rem;
          border: 1px solid rgba(13, 27, 42, 0.08);
          border-top: 3px solid var(--matte-gold);
          box-shadow: 0 10px 28px rgba(13, 27, 42, 0.05);
          display: flex;
          flex-direction: column;
        }
        .core-spec-card.is-featured {
          border-color: rgba(176, 141, 87, 0.55);
          border-top-width: 4px;
          box-shadow: 0 14px 34px rgba(13, 27, 42, 0.09);
        }
        .featured-badge {
          align-self: flex-start;
          background: rgba(176, 141, 87, 0.16);
          color: var(--deep-navy);
          border: 1px solid rgba(176, 141, 87, 0.45);
          font-size: 0.76rem;
          font-weight: 800;
          padding: 0.25rem 0.7rem;
          border-radius: 999px;
          margin-bottom: 0.85rem;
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
          .what-happened-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .core-spec-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .acc-spec-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 640px) {
          .what-happened-grid {
            grid-template-columns: 1fr;
          }
          .core-spec-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </Layout>
  );
}
