import Layout from '../../components/Layout';
import Head from 'next/head';
import Link from 'next/link';
import { getAllArticles, getArticleBySlug } from '../../lib/github';
import { remark } from 'remark';
import html from 'remark-html';
import { useState, useEffect } from 'react';
import Icon from '../../components/Icon';
import { trackEvent } from '../../lib/analytics';
import {
  SITE_URL,
  SITE_NAME,
  ORGANIZATION_SCHEMA,
  FOUNDER_SCHEMA,
  WEBSITE_SCHEMA,
  absoluteUrl,
} from '../../lib/seo';

const SPECIALTY_LINKS = [
  {
    slug: 'real-estate',
    href: '/specialties/real-estate',
    label: 'العقارات والملكية والتسجيل',
    summary: 'فحص الملكية وتسجيل العقارات وحماية حقوق المشتري قبل الشراء وبعده.',
    cta: 'استكشف تخصص العقارات',
    keywords: ['عقار', 'عقارات', 'عقاري', 'شقة', 'شقق', 'الشهر العقاري', 'ملكية', 'تملك', 'بيع عقار', 'شراء عقار', 'أرض', 'إيجار', 'تسجيل'],
  },
  {
    slug: 'contracts-civil',
    href: '/specialties/contracts-civil',
    label: 'العقود والمنازعات المدنية',
    summary: 'مراجعة وصياغة العقود وحماية الحقوق والالتزامات التعاقدية والتعويضات.',
    cta: 'اقرأ عن خدمات العقود',
    keywords: ['عقد', 'عقود', 'التعاقد', 'التعاقدية', 'مدني', 'مدنية', 'تعويض', 'التزام', 'التزامات', 'إخلال', 'اتفاق', 'شروط العقد', 'بند', 'بنود'],
  },
  {
    slug: 'business-commercial',
    href: '/specialties/business-commercial',
    label: 'المعاملات التجارية والشركات',
    summary: 'تأمين الصفقات والشراكات والعقود التجارية وإدارة مخاطر المشروعات والأعمال.',
    cta: 'استكشف الخدمات التجارية',
    keywords: ['تجاري', 'تجارية', 'شركة', 'شركات', 'شراكة', 'استثمار', 'صفقة', 'أعمال', 'مقاولات', 'توريد', 'مؤسسة', 'إدارة المخاطر'],
  },
  {
    slug: 'administrative',
    href: '/specialties/administrative',
    label: 'القضاء الإداري والمنازعات الحكومية',
    summary: 'الطعن في القرارات الإدارية وتمثيل الأفراد والشركات أمام مجلس الدولة.',
    cta: 'تعرّف على القضاء الإداري',
    keywords: ['إداري', 'إدارية', 'حكومي', 'حكومية', 'مجلس الدولة', 'قرار إداري', 'ترخيص', 'تراخيص'],
  },
  {
    slug: 'appeals',
    href: '/specialties/appeals',
    label: 'الطعون القانونية والنقض',
    summary: 'تقييم الأحكام الصادرة وبحث فرص الاستئناف والنقض وفق المستندات.',
    cta: 'تعرّف على خدمات الطعون',
    keywords: ['طعن', 'طعون', 'نقض', 'استئناف', 'حكم', 'أحكام', 'التماس'],
  },
  {
    slug: 'labor',
    href: '/specialties/labor',
    label: 'منازعات العمل والتأمينات',
    summary: 'حفظ حقوق العامل وصاحب العمل في العقود وإنهاء الخدمة والتسويات.',
    cta: 'استكشف خدمات العمل',
    keywords: ['عمل', 'عامل', 'عمال', 'موظف', 'فصل تعسفي', 'تأمينات', 'عقد عمل'],
  },
];

const ARABIC_STOP_WORDS = new Set([
  'في', 'من', 'إلى', 'الى', 'عن', 'على', 'هذا', 'هذه', 'ذلك', 'تلك', 'الذي', 'التي',
  'كيف', 'متى', 'لماذا', 'قبل', 'بعد', 'بين', 'مع', 'دون', 'حتى', 'أو', 'ثم', 'كما',
  'أن', 'إن', 'كان', 'قد', 'لا', 'ما', 'هو', 'هي', 'هم', 'كل', 'بعض', 'عند', 'خلال',
  'مصر', 'مقال', 'دليل', 'أهم', 'بينما', 'وفق', 'خارج', 'داخل', 'أكثر', 'أقل',
]);

function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[ً-ْ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[-_]/g, ' ');
}

function tokenizeArabic(value = '') {
  return normalizeText(value)
    .replace(/[^؀-ۿa-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !ARABIC_STOP_WORDS.has(w));
}

function countKeywordMatches(text, keyword) {
  const normText = normalizeText(text);
  const normKw = normalizeText(keyword);
  if (!normText || !normKw) return 0;
  return normText.includes(normKw) ? 1 : 0;
}

function getRelatedSpecialties(article) {
  if (Array.isArray(article.specialties) && article.specialties.length > 0) {
    const manual = article.specialties
      .map((s) => SPECIALTY_LINKS.find((item) => item.slug === s || item.href === s))
      .filter(Boolean);
    if (manual.length > 0) return manual.slice(0, 2);
  }

  const titleText = article.title || '';
  const metaText = `${article.category || ''} ${Array.isArray(article.tags) ? article.tags.join(' ') : ''}`;
  const descText = article.description || '';
  const slugText = article.slug || '';
  const bodySnippet = (article.content || '').slice(0, 800);

  const scored = SPECIALTY_LINKS.map((item) => {
    let score = 0;
    for (const kw of item.keywords) {
      if (countKeywordMatches(titleText, kw)) score += 3;
      if (countKeywordMatches(metaText, kw)) score += 3;
      if (countKeywordMatches(descText, kw)) score += 2;
      if (countKeywordMatches(slugText, kw)) score += 2;
      if (countKeywordMatches(bodySnippet, kw)) score += 1;
    }
    return { ...item, score };
  });

  // نعرض فقط التخصصات ذات الصلة الفعلية (بدون حشو بتخصص غير مرتبط).
  const matched = scored.filter((item) => item.score >= 3).sort((a, b) => b.score - a.score);
  if (matched.length === 0) return [];
  if (matched.length === 1) return [matched[0]];
  // إذا كان التخصص الثاني ضعيف الصلة مقارنة بالأول، نكتفي بالأقوى فقط.
  if (matched[1].score < Math.max(3, matched[0].score * 0.45)) return [matched[0]];
  return matched.slice(0, 2);
}

function pickRelatedArticles(currentArticle, allArticles) {
  const others = (allArticles || []).filter((a) => a.slug !== currentArticle.slug);
  if (others.length === 0) return [];

  if (Array.isArray(currentArticle.relatedSlugs) && currentArticle.relatedSlugs.length > 0) {
    const manual = currentArticle.relatedSlugs
      .map((slug) => others.find((a) => a.slug === slug))
      .filter(Boolean);
    if (manual.length > 0) {
      return manual.slice(0, 2).map((a) => ({
        slug: a.slug,
        title: a.title,
        description: a.description || '',
      }));
    }
  }

  const currentCategory = normalizeText(currentArticle.category || '');
  const currentTags = new Set(
    (Array.isArray(currentArticle.tags) ? currentArticle.tags : []).map((t) => normalizeText(t))
  );
  const currentTokens = new Set(
    tokenizeArabic(`${currentArticle.title || ''} ${currentArticle.description || ''} ${currentArticle.slug || ''}`)
  );

  const scored = others.map((candidate) => {
    let score = 0;
    const candCategory = normalizeText(candidate.category || '');
    if (currentCategory && candCategory && currentCategory === candCategory) score += 4;

    const candTags = Array.isArray(candidate.tags) ? candidate.tags : [];
    for (const tag of candTags) {
      if (currentTags.has(normalizeText(tag))) score += 3;
    }

    const candTokens = new Set(
      tokenizeArabic(`${candidate.title || ''} ${candidate.description || ''} ${candidate.slug || ''}`)
    );
    for (const token of candTokens) {
      if (currentTokens.has(token)) score += 1;
    }

    return { article: candidate, score };
  });

  // نعرض فقط المقالات المرتبطة فعليًا؛ إن لم توجد صلة واضحة نخفي القسم بدل عرض مقال عشوائي.
  return scored
    .filter((entry) => entry.score >= 2)
    .sort((a, b) => b.score - a.score || String(b.article.date || '').localeCompare(String(a.article.date || '')))
    .slice(0, 2)
    .map(({ article: a }) => ({
      slug: a.slug,
      title: a.title,
      description: a.description || '',
    }));
}

export default function ArticlePage({ article, contentHtml, relatedArticles = [] }) {
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const total = Math.max(doc.scrollHeight - window.innerHeight, 1);
      setReadProgress(Math.min(100, Math.max(0, Math.round((scrollTop / total) * 100))));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!article) {
    return (
      <Layout>
        <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
          <h1 style={{ fontSize: '3rem', color: '#dc2626' }}>404</h1>
          <p style={{ fontSize: '1.2rem' }}>⚠️ المقال غير موجود أو تم حذفه.</p>
          {/* العودة إلى الصفحة الموحّدة تضمن استمرار التصفح حتى عند عرض حالة المقال غير الموجود. */}
          <Link href="/articles" className="btn-gold" style={{ display: 'inline-block', marginTop: '1.5rem' }}>العودة إلى المكتبة</Link>
        </div>
      </Layout>
    );
  }

  const articleUrl = `${SITE_URL}/article/${encodeURIComponent(article.slug)}`;
  const articleDescription = article.description || `اقرأ مقال ${article.title} من ${SITE_NAME}.`;
  const articleImage = absoluteUrl(article.image);
  const publishedDate = article.date || undefined;
  const relatedSpecialties = getRelatedSpecialties(article);

  return (
    <Layout>
      <Head>
        <title>{`${article.title} | ${SITE_NAME}`}</title>
        <meta name="description" content={articleDescription} />
        <meta property="og:title" content={article.title} />
        <meta property="og:description" content={articleDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={articleImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={article.title} />
        <meta property="og:image:type" content="image/jpeg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={article.title} />
        <meta name="twitter:description" content={articleDescription} />
        <meta name="twitter:image" content={articleImage} />
        <link rel="canonical" href={articleUrl} />
        <meta property="og:url" content={articleUrl} />
        {publishedDate && <meta property="article:published_time" content={publishedDate} />}
        {publishedDate && <meta property="article:modified_time" content={publishedDate} />}
        <meta property="article:author" content={article.author || 'محمود عبد الحميد جاد الرب'} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                ORGANIZATION_SCHEMA,
                FOUNDER_SCHEMA,
                WEBSITE_SCHEMA,
                {
                  '@type': 'Article',
                  '@id': `${articleUrl}#article`,
                  mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl },
                  headline: article.title,
                  description: articleDescription,
                  image: [articleImage],
                  datePublished: publishedDate,
                  dateModified: publishedDate,
                  author: { '@id': `${SITE_URL}/#founder` },
                  publisher: { '@id': `${SITE_URL}/#organization` },
                  inLanguage: 'ar-EG',
                  isPartOf: { '@id': `${SITE_URL}/#website` },
                },
                {
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` },
                    { '@type': 'ListItem', position: 2, name: 'المقالات والرأي القانوني', item: `${SITE_URL}/articles` },
                    { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
                  ],
                },
              ],
            }),
          }}
        />
      </Head>

      <div className="reading-progress-track" aria-hidden="true">
        <div className="reading-progress-bar" style={{ width: `${readProgress}%` }} />
      </div>

      <div className="article-wrapper">
        <div className="article-header-info">
          <div className="meta-row">
            <span><Icon name="user" style={{ marginLeft: '6px', color: 'var(--matte-gold)' }} /> <span style={{ fontWeight: 700 }}>{article.author || 'محمود عبد الحميد جاد الرب'}</span></span>
            <span className="divider"></span>
            <span><Icon name="calendar-alt" style={{ marginLeft: '6px', color: 'var(--matte-gold)' }} /> {article.date ? new Date(article.date).toLocaleDateString('ar-EG') : ''}</span>
          </div>
        </div>
        <h1 className="article-title">{article.title}</h1>
        {article.image && (
          <div className="article-image">
            <img src={article.image} alt={article.title} loading="lazy" />
          </div>
        )}
        <div className="article-body" dangerouslySetInnerHTML={{ __html: contentHtml }} />

        <section className="next-steps-section" aria-label="ماذا تقرأ بعد ذلك؟">
          {(relatedSpecialties.length > 0 || relatedArticles.length > 0) && (
            <div className="next-steps-head">
              <span className="next-steps-eyebrow">● استكمال الموضوع</span>
              <h2>ماذا تقرأ بعد ذلك؟</h2>
            </div>
          )}

          {relatedSpecialties.length > 0 && (
            <div className={`next-steps-grid ${relatedSpecialties.length === 1 ? 'single-card' : ''}`}>
              {relatedSpecialties.map((spec) => (
                <Link
                  key={spec.href}
                  href={spec.href}
                  className="next-step-card"
                  onClick={() => trackEvent('article_next_specialty_click', { slug: article.slug, target: spec.href })}
                >
                  <span className="next-step-tag">تخصص مرتبط</span>
                  <h3>{spec.label}</h3>
                  <p>{spec.summary}</p>
                  <span className="next-step-link">
                    {spec.cta} <span aria-hidden="true">←</span>
                  </span>
                </Link>
              ))}
            </div>
          )}

          {relatedArticles.length > 0 && (
            <div className="related-articles-block">
              <h3>مقالات مرتبطة بالموضوع</h3>
              <div className="related-articles-list">
                {relatedArticles.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/article/${encodeURIComponent(item.slug)}`}
                    className="related-article-item"
                    onClick={() => trackEvent('article_related_click', { from: article.slug, to: item.slug })}
                  >
                    <span className="related-article-title">{item.title}</span>
                    {item.description && <span className="related-article-desc">{item.description}</span>}
                    <span className="next-step-link">قراءة المقال <span aria-hidden="true">←</span></span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="article-consult-box">
            <div>
              <h3>تريد مناقشة مسألة مشابهة؟</h3>
              <p>يمكنك عرض ملخص مسألتك وإرسال المستندات الأولية لمراجعتها وتوضيح موقفك القانوني والخيارات المتاحة.</p>
            </div>
            <Link
              href="/contact?tab=consult#service-form"
              className="btn-consult-cta"
              onClick={() => trackEvent('consultation_start', { location: 'article_end', slug: article.slug })}
            >
              اطلب استشارة قانونية أولية <span aria-hidden="true">←</span>
            </Link>
          </div>
        </section>

        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          {/* رابط الرجوع الموحد يحافظ على رحلة المستخدم بعد دمج الأخبار والمكتبة. */}
          <Link href="/articles" className="btn-outline-gold">العودة للمكتبة</Link>
        </div>
      </div>

      <style jsx>{`
        .reading-progress-track {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: transparent;
          z-index: 1200;
          pointer-events: none;
        }
        .reading-progress-bar {
          height: 100%;
          background: var(--matte-gold, #c5a059);
          transition: width 0.12s linear;
        }
        .article-wrapper { max-width: 820px; margin: 0 auto; padding: 120px 1.5rem 4rem; }
        .article-title { font-size: clamp(2rem, 5vw, 3rem); text-align: center; margin-bottom: 2rem; color: var(--deep-navy); }
        .article-body { line-height: 2.2; font-size: 1.15rem; color: var(--charcoal); }
        .meta-row { display: flex; justify-content: center; gap: 1.5rem; color: #666; margin-bottom: 1rem; }
        .divider { width: 1px; height: 20px; background: #ddd; }
        .btn-outline-gold { display: inline-block; border: 2px solid var(--matte-gold); color: var(--matte-gold); padding: 0.6rem 2rem; border-radius: 8px; text-decoration: none; font-weight: 600; }

        .next-steps-section {
          margin-top: 3.5rem;
          padding-top: 2.5rem;
          border-top: 1px solid rgba(16, 27, 45, 0.12);
        }
        .next-steps-eyebrow {
          display: inline-block;
          font-size: 0.85rem;
          font-weight: 700;
          color: var(--matte-gold, #b8923a);
          margin-bottom: 0.4rem;
        }
        .next-steps-head h2 {
          margin: 0 0 1.4rem;
          font-size: 1.65rem;
          color: var(--deep-navy, #101b2d);
        }
        .next-steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1rem;
        }
        .next-steps-grid.single-card {
          grid-template-columns: minmax(0, 1fr);
        }
        .next-step-card {
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
          padding: 1.35rem;
          border-radius: 12px;
          background: #f8f9fb;
          border: 1px solid rgba(16, 27, 45, 0.1);
          text-decoration: none;
          color: inherit;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .next-step-card:hover {
          transform: translateY(-2px);
          border-color: var(--matte-gold, #c5a059);
        }
        .next-step-tag {
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--matte-gold, #b8923a);
        }
        .next-step-card h3 {
          margin: 0;
          font-size: 1.15rem;
          color: var(--deep-navy, #101b2d);
        }
        .next-step-card p {
          margin: 0;
          font-size: 0.95rem;
          line-height: 1.7;
          color: #4a5568;
          flex: 1;
        }
        .next-step-link {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.92rem;
          font-weight: 700;
          color: var(--deep-navy, #101b2d);
          margin-top: 0.35rem;
        }
        .related-articles-block {
          margin-top: 1.75rem;
        }
        .related-articles-block h3 {
          margin: 0 0 0.9rem;
          font-size: 1.1rem;
          color: var(--deep-navy, #101b2d);
        }
        .related-articles-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 0.9rem;
        }
        .related-article-item {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          padding: 1.1rem 1.25rem;
          border-radius: 10px;
          background: #fff;
          border: 1px solid rgba(16, 27, 45, 0.12);
          text-decoration: none;
          color: inherit;
        }
        .related-article-item:hover {
          border-color: var(--matte-gold, #c5a059);
        }
        .related-article-title {
          font-weight: 700;
          font-size: 1rem;
          color: var(--deep-navy, #101b2d);
          line-height: 1.5;
        }
        .related-article-desc {
          font-size: 0.9rem;
          color: #5a6577;
          line-height: 1.6;
        }
        .article-consult-box {
          margin-top: 1.75rem;
          padding: 1.6rem;
          border-radius: 12px;
          background: var(--deep-navy, #101b2d);
          color: #fff;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1.2rem;
        }
        .article-consult-box h3 {
          margin: 0 0 0.4rem;
          font-size: 1.2rem;
          color: var(--matte-gold, #d4af37);
        }
        .article-consult-box p {
          margin: 0;
          font-size: 0.95rem;
          line-height: 1.7;
          color: rgba(255, 255, 255, 0.88);
          max-width: 500px;
        }
        .btn-consult-cta {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.75rem 1.4rem;
          border-radius: 8px;
          background: var(--matte-gold, #c5a059);
          color: #101b2d;
          text-decoration: none;
          font-weight: 700;
          white-space: nowrap;
        }
        @media (max-width: 640px) {
          .article-consult-box {
            padding: 1.3rem;
          }
          .btn-consult-cta {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </Layout>
  );
}

export async function getStaticPaths() {
  try {
    const articles = await getAllArticles();
    const paths = articles.map((a) => ({ params: { slug: a.slug } }));
    return { paths, fallback: 'blocking' };
  } catch (error) {
    console.error('Error in getStaticPaths:', error);
    return { paths: [], fallback: 'blocking' };
  }
}

export async function getStaticProps({ params }) {
  try {
    const decodedSlug = decodeURIComponent(params.slug);
    let article = await getArticleBySlug(decodedSlug);
    if (!article) { article = await getArticleBySlug(params.slug); }
    if (!article) { return { notFound: true }; }
    const processed = await remark().use(html, { sanitize: true }).process(article.content || '');
    const contentHtml = processed.toString();

    const allArticles = await getAllArticles().catch(() => []);
    const relatedArticles = pickRelatedArticles(article, allArticles);

    return { props: { article, contentHtml, relatedArticles }, revalidate: 60 };
  } catch (error) {
    console.error('Error in getStaticProps:', error);
    return { notFound: true };
  }
}
