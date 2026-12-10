import Head from 'next/head';
import Link from 'next/link';
import Layout from './Layout';
import Icon from './Icon';
import { SITE_URL, SITE_NAME, OG_IMAGE, ORGANIZATION_SCHEMA, FOUNDER_SCHEMA } from '../lib/seo';

export default function SectorDetailLayout({
  slug,
  audience,
  title,
  metaTitle,
  metaDescription,
  eyebrow,
  heroSubtitle,
  quickAnswer,
  needs,
  howWeWork,
  relatedSpecialties,
  faqs,
}) {
  const pageUrl = `${SITE_URL}/sectors/${slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION_SCHEMA,
      FOUNDER_SCHEMA,
      {
        '@type': 'Service',
        '@id': `${pageUrl}#service`,
        name: title,
        description: metaDescription,
        provider: { '@id': `${SITE_URL}/#organization` },
        areaServed: [
          { '@type': 'City', name: 'أسوان' },
          { '@type': 'Country', name: 'مصر' },
        ],
        url: pageUrl,
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: metaTitle,
        description: metaDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${pageUrl}#service` },
      },
      ...(faqs && faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${pageUrl}#faq`,
              mainEntity: faqs.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.a,
                },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <Layout>
      <Head>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDescription} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </Head>

      <section className="hero-specialties" aria-label={title}>
        <div className="hero-pattern"></div>
        <div className="hero-glow"></div>
        <div className="hero-glow-2"></div>
        <div className="hero-inner">
          <div className="hero-title-wrap reveal">
            <nav className="breadcrumb-nav" aria-label="مسار الصفحة">
              <Link href="/">الرئيسية</Link>
              <span>/</span>
              <Link href="/sectors">خدماتنا</Link>
              <span>/</span>
              <span>{title}</span>
            </nav>
            <span className="en-tag">{eyebrow}</span>
            <h1>{title}</h1>
            <p className="sub">{heroSubtitle}</p>
          </div>
          <div className="hero-cta">
            <Link
              href={`/contact?audience=${audience}&tab=consult&specialty=${encodeURIComponent(title)}#service-form`}
              className="btn-gold"
            >
              ابدأ استشارتك الآن <Icon name="arrow-left" style={{ marginRight: '8px' }} />
            </Link>
            <Link
              href={`/contact?audience=${audience}&tab=visit&specialty=${encodeURIComponent(title)}#service-form`}
              className="btn-outline-gold"
            >
              حجز مقابلة في المكتب
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-gray">
        <div className="section-inner sector-detail-container">
          <article className="sector-card quick-answer-card">
            <span className="sector-badge">نظرة شاملة</span>
            <h2>كيف نساعدك في هذا المسار؟</h2>
            <p>{quickAnswer}</p>
          </article>

          <div className="sector-two-col">
            <article className="sector-card">
              <h3>
                <Icon name="check-circle" style={{ color: 'var(--matte-gold)', marginLeft: '8px' }} />
                أبرز المسائل التي نتولاها
              </h3>
              <ul className="sector-list">
                {needs.map((item, idx) => (
                  <li key={idx}>
                    <Icon name="check-circle" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="sector-card">
              <h3>
                <Icon name="balance-scale" style={{ color: 'var(--matte-gold)', marginLeft: '8px' }} />
                منهجنا في إدارة الملف
              </h3>
              <ul className="sector-list">
                {howWeWork.map((item, idx) => (
                  <li key={idx}>
                    <Icon name="check-circle" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          {relatedSpecialties && relatedSpecialties.length > 0 && (
            <article className="sector-card">
              <h3>التخصصات القانونية المرتبطة بهذا القطاع</h3>
              <div className="related-grid">
                {relatedSpecialties.map((spec, idx) => (
                  <Link key={idx} href={spec.href} className="related-box">
                    <strong>{spec.title}</strong>
                    <span>{spec.desc}</span>
                  </Link>
                ))}
              </div>
            </article>
          )}

          {faqs && faqs.length > 0 && (
            <article className="sector-card">
              <h3>أسئلة شائعة</h3>
              <div className="sector-faq-list">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="sector-faq-item">
                    <h4>{faq.q}</h4>
                    <p>{faq.a}</p>
                  </div>
                ))}
              </div>
            </article>
          )}

          <article className="sector-card">
            <div className="sector-author-box">
              <strong>إشراف مباشر:</strong> يتولى الأستاذ{' '}
              <Link href="/about">محمود عبد الحميد جاد الرب — المحامي بالنقض والدستورية والإدارية العليا</Link>{' '}
              في {SITE_NAME} دراسة الملفات ومباشرة الأعمال القانونية بسرية تامة وخبرة ممتدة منذ عام 2005، مع إتاحة متابعة تطورات الملف عبر بوابة{' '}
              <Link href="/client-inquiry">تابع ملفك</Link>.
            </div>
          </article>
        </div>
      </section>

      <section className="cta-section" aria-label="طلب استشارة">
        <div className="section-inner reveal">
          <span className="eyebrow">● تواصل معنا</span>
          <h2>اعرض مسألتك أو مشروعك علينا</h2>
          <p>نقرأ مستنداتك أولًا ونوضح لك الموقف القانوني والخيارات المتاحة بلغة واضحة.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link
              href={`/contact?audience=${audience}&tab=consult&specialty=${encodeURIComponent(title)}#service-form`}
              className="btn-gold"
            >
              اطلب استشارة الآن
            </Link>
            <Link href="/sectors" className="btn-outline-gold">
              العودة إلى خدماتنا
            </Link>
          </div>
        </div>
      </section>

      <style jsx>{`
        .breadcrumb-nav {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.78);
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }
        .breadcrumb-nav :global(a) {
          color: var(--matte-gold);
          text-decoration: none;
        }
        .sector-detail-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          max-width: 1050px;
          margin: 0 auto;
        }
        .sector-card {
          background: #ffffff;
          border-radius: 14px;
          padding: 1.8rem;
          border: 1px solid rgba(13, 27, 42, 0.08);
          box-shadow: 0 8px 24px rgba(13, 27, 42, 0.04);
        }
        .quick-answer-card {
          border-right: 4px solid var(--matte-gold);
        }
        .sector-badge {
          display: inline-block;
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--deep-navy);
          background: rgba(212, 175, 55, 0.16);
          padding: 0.25rem 0.75rem;
          border-radius: 999px;
          margin-bottom: 0.65rem;
        }
        .sector-card h2,
        .sector-card h3 {
          color: var(--deep-navy);
          margin-bottom: 0.9rem;
          display: flex;
          align-items: center;
        }
        .sector-card p {
          color: var(--charcoal);
          line-height: 1.9;
        }
        .sector-two-col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.5rem;
        }
        .sector-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
        }
        .sector-list li {
          display: flex;
          align-items: flex-start;
          gap: 0.6rem;
          color: var(--charcoal);
          line-height: 1.75;
        }
        .sector-list li :global(svg) {
          color: var(--matte-gold);
          margin-top: 5px;
          flex-shrink: 0;
        }
        .related-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }
        .related-box {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          padding: 1rem 1.1rem;
          border-radius: 10px;
          background: #f7f8fa;
          border: 1px solid rgba(13, 27, 42, 0.1);
          text-decoration: none;
          color: var(--charcoal);
        }
        .related-box:hover {
          border-color: var(--matte-gold);
        }
        .related-box strong {
          color: var(--deep-navy);
          font-size: 1rem;
        }
        .related-box span {
          font-size: 0.88rem;
          line-height: 1.6;
          color: #555;
        }
        .sector-faq-list {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }
        .sector-faq-item {
          padding-bottom: 1rem;
          border-bottom: 1px solid #eee;
        }
        .sector-faq-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }
        .sector-faq-item h4 {
          color: var(--deep-navy);
          margin-bottom: 0.4rem;
          font-size: 1.05rem;
        }
        .sector-author-box {
          line-height: 1.8;
          color: var(--charcoal);
        }
        .sector-author-box :global(a) {
          color: var(--deep-navy);
          font-weight: 700;
          text-decoration: underline;
        }
        @media (max-width: 768px) {
          .sector-two-col,
          .related-grid {
            grid-template-columns: 1fr;
          }
          .sector-card {
            padding: 1.35rem;
          }
        }
      `}</style>
    </Layout>
  );
}
