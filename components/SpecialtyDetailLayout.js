import Head from 'next/head';
import Link from 'next/link';
import Layout from './Layout';
import Icon from './Icon';
import { SITE_URL, SITE_NAME, OG_IMAGE, ORGANIZATION_SCHEMA, FOUNDER_SCHEMA } from '../lib/seo';

export default function SpecialtyDetailLayout({
  slug,
  title,
  metaTitle,
  metaDescription,
  eyebrow,
  heroSubtitle,
  quickAnswer,
  whenNeeded,
  scopeItems,
  documents,
  risks,
  faqs,
  relatedLinks,
  audience = 'individual',
}) {
  const pageUrl = `${SITE_URL}/specialties/${slug}`;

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
              <Link href="/specialties">التخصصات</Link>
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
              اعرض مسألتك مجانًا <Icon name="arrow-left" style={{ marginRight: '8px' }} />
            </Link>
            <Link
              href={`/contact?audience=${audience}&tab=visit&specialty=${encodeURIComponent(title)}#service-form`}
              className="btn-outline-gold"
            >
              حجز مقابلة في المكتب
            </Link>
            <Link href="/specialties" className="btn-outline-gold">
              العودة إلى التخصصات
            </Link>
            <Link href="/" className="btn-outline-gold">
              الرئيسية
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-gray">
        <div className="section-inner spec-detail-container">
          <article className="spec-card quick-answer-card">
            <span className="spec-badge">الإجابة المختصرة</span>
            <h2>ماذا نقدم لك في هذا المجال؟</h2>
            <p>{quickAnswer}</p>
          </article>

          <div className="spec-two-col">
            <article className="spec-card">
              <h3>
                <Icon name="check-circle" style={{ color: 'var(--matte-gold)', marginLeft: '8px' }} />
                متى تحتاج إلى هذه الخدمة؟
              </h3>
              <ul className="spec-list">
                {whenNeeded.map((item, idx) => (
                  <li key={idx}>
                    <Icon name="check-circle" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="spec-card">
              <h3>
                <Icon name="balance-scale" style={{ color: 'var(--matte-gold)', marginLeft: '8px' }} />
                نطاق العمل القانوني
              </h3>
              <ul className="spec-list">
                {scopeItems.map((item, idx) => (
                  <li key={idx}>
                    <Icon name="check-circle" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <div className="spec-two-col">
            <article className="spec-card">
              <h3>
                <Icon name="file-contract" style={{ color: 'var(--matte-gold)', marginLeft: '8px' }} />
                المستندات الأولية المطلوبة
              </h3>
              <p className="spec-note">
                يكفي إحضار أو إرسال ما يتوافر لديك منها مبدئيًا، وسنوضح لك ما يلزم استكماله بعد القراءة الأولى:
              </p>
              <ul className="spec-list">
                {documents.map((doc, idx) => (
                  <li key={idx}>
                    <Icon name="check-circle" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="spec-card risk-card">
              <h3>
                <Icon name="shield-alt" style={{ color: 'var(--matte-gold)', marginLeft: '8px' }} />
                مخاطر شائعة يجب الانتباه لها
              </h3>
              <ul className="spec-list">
                {risks.map((risk, idx) => (
                  <li key={idx}>
                    <Icon name="check-circle" />
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>

          {faqs && faqs.length > 0 && (
            <article className="spec-card">
              <h3>الأسئلة الشائعة حول {title}</h3>
              <div className="spec-faq-list">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="spec-faq-item">
                    <h4>{faq.q}</h4>
                    <p>{faq.a}</p>
                  </div>
                ))}
              </div>
            </article>
          )}

          <article className="spec-card spec-footer-links">
            <div className="spec-author-box">
              <strong>المراجعة المهنية:</strong> يتولى الأستاذ{' '}
              <Link href="/about">محمود عبد الحميد جاد الرب — المحامي بالنقض والدستورية والإدارية العليا</Link>{' '}
              دراسة الملفات ومباشرة الأعمال القانونية في {SITE_NAME} بخبرة تمتد منذ عام 2005.
            </div>
            {relatedLinks && relatedLinks.length > 0 && (
              <div className="spec-related">
                <span>صفحات وموضوعات ذات صلة:</span>
                <div className="spec-related-tags">
                  {relatedLinks.map((lnk, idx) => (
                    <Link key={idx} href={lnk.href} className="spec-related-tag">
                      {lnk.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>
        </div>
      </section>

      <section className="cta-section" aria-label="طلب استشارة">
        <div className="section-inner reveal">
          <span className="eyebrow">● الخطوة التالية</span>
          <h2>هل لديك مستندات أو مسألة تحتاج إلى فحص؟</h2>
          <p>ارسل ملخصًا واضحًا لما حدث وسنرشدك إلى المسار القانوني الأنسب لحالتك.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link
              href={`/contact?audience=${audience}&tab=consult&specialty=${encodeURIComponent(title)}#service-form`}
              className="btn-gold"
            >
              ابدأ استشارتك الآن
            </Link>
            <Link href="/specialties" className="btn-outline-gold">
              العودة إلى التخصصات
            </Link>
            <Link href="/" className="btn-outline-gold">
              العودة إلى الرئيسية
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
        .spec-detail-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          max-width: 1050px;
          margin: 0 auto;
        }
        .spec-card {
          background: #ffffff;
          border-radius: 14px;
          padding: 1.8rem;
          border: 1px solid rgba(13, 27, 42, 0.08);
          box-shadow: 0 8px 24px rgba(13, 27, 42, 0.04);
        }
        .quick-answer-card {
          border-right: 4px solid var(--matte-gold);
        }
        .spec-badge {
          display: inline-block;
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--deep-navy);
          background: rgba(212, 175, 55, 0.16);
          padding: 0.25rem 0.75rem;
          border-radius: 999px;
          margin-bottom: 0.65rem;
        }
        .spec-card h2,
        .spec-card h3 {
          color: var(--deep-navy);
          margin-bottom: 0.9rem;
          display: flex;
          align-items: center;
        }
        .spec-card p {
          color: var(--charcoal);
          line-height: 1.9;
        }
        .spec-note {
          font-size: 0.95rem;
          margin-bottom: 0.8rem;
          color: #555;
        }
        .spec-two-col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.5rem;
        }
        .spec-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
        }
        .spec-list li {
          display: flex;
          align-items: flex-start;
          gap: 0.6rem;
          color: var(--charcoal);
          line-height: 1.75;
        }
        .spec-list li :global(svg) {
          color: var(--matte-gold);
          margin-top: 5px;
          flex-shrink: 0;
        }
        .risk-card {
          background: #fcfaf5;
          border-color: rgba(212, 175, 55, 0.35);
        }
        .spec-faq-list {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }
        .spec-faq-item {
          padding-bottom: 1rem;
          border-bottom: 1px solid #eee;
        }
        .spec-faq-item:last-child {
          border-bottom: none;
          padding-bottom: 0;
        }
        .spec-faq-item h4 {
          color: var(--deep-navy);
          margin-bottom: 0.4rem;
          font-size: 1.05rem;
        }
        .spec-author-box {
          line-height: 1.8;
          color: var(--charcoal);
          margin-bottom: 1rem;
        }
        .spec-author-box :global(a) {
          color: var(--deep-navy);
          font-weight: 700;
          text-decoration: underline;
        }
        .spec-related {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }
        .spec-related > span {
          font-weight: 700;
          color: var(--deep-navy);
          font-size: 0.95rem;
        }
        .spec-related-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.6rem;
        }
        .spec-related-tag {
          display: inline-block;
          padding: 0.4rem 0.9rem;
          border-radius: 8px;
          background: #f3f5f8;
          color: var(--deep-navy);
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 600;
          border: 1px solid rgba(13, 27, 42, 0.1);
        }
        .spec-related-tag:hover {
          border-color: var(--matte-gold);
        }
        @media (max-width: 768px) {
          .spec-two-col {
            grid-template-columns: 1fr;
          }
          .spec-card {
            padding: 1.35rem;
          }
        }
      `}</style>
    </Layout>
  );
}
