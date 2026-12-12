import { useState, useMemo } from 'react';
import Layout from '../components/Layout';
import Head from 'next/head';
import Link from 'next/link';
import { getAllArticles, getAllNews } from '../lib/github';
import Icon from '../components/Icon';
import {
  SITE_URL,
  OG_IMAGE,
  ORGANIZATION_SCHEMA,
  FOUNDER_SCHEMA,
  WEBSITE_SCHEMA,
} from '../lib/seo';

const CONTENT_TYPES = [
  { value: '', label: 'الكل' },
  { value: 'article', label: 'مقالات قانونية' },
  { value: 'news', label: 'أخبار وتحديثات' },
];

const ARTICLE_CATEGORIES = [
  { value: '', label: 'كل التخصصات' },
  { value: 'general', label: 'عام' },
  { value: 'civil', label: 'مدني' },
  { value: 'commercial', label: 'تجاري' },
  { value: 'criminal', label: 'جنائي' },
  { value: 'family', label: 'أحوال شخصية' },
  { value: 'administrative', label: 'إداري' },
  { value: 'constitutional', label: 'دستوري' },
  { value: 'labor', label: 'عمالي' },
  { value: 'arbitration', label: 'تحكيم' },
];

function formatReadingTime(minutes) {
  if (!minutes || minutes <= 1) return 'دقيقة واحدة للقراءة';
  if (minutes === 2) return 'دقيقتان للقراءة';
  if (minutes <= 10) return `${minutes} دقائق للقراءة`;
  return `${minutes} دقيقة للقراءة`;
}

export default function NewsArchive({ newsItems, articles }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const unifiedItems = useMemo(() => {
    const mappedArticles = (articles || []).map((a) => ({
      ...a,
      href: `/article/${a.slug}`,
      kind: 'article',
      contentType: a.contentType || 'مقال قانوني',
    }));
    const mappedNews = (newsItems || []).map((n) => ({
      ...n,
      href: `/news/${n.slug}`,
      kind: 'news',
      contentType: n.contentType || 'خبر وتحديث',
    }));

    return [...mappedArticles, ...mappedNews].sort((a, b) => {
      const ta = a.date ? new Date(a.date).getTime() : 0;
      const tb = b.date ? new Date(b.date).getTime() : 0;
      return tb - ta;
    });
  }, [articles, newsItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return unifiedItems.filter((item) => {
      const matchSearch =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q);
      const matchType = !selectedType || item.kind === selectedType;
      const matchCat = !selectedCategory || (item.category || 'general') === selectedCategory;
      return matchSearch && matchType && matchCat;
    });
  }, [unifiedItems, searchQuery, selectedType, selectedCategory]);

  return (
    <Layout>
      <Head>
        <title>المقالات والرأي القانوني | جاد الرب للمحاماة والاستشارات القانونية</title>
        <meta name="description" content="الأخبار والمقالات والدراسات القانونية التي ينشرها مكتب جاد الرب للمحاماة والاستشارات القانونية." />
        <link rel="canonical" href={`${SITE_URL}/news-archive`} />
        <meta property="og:title" content="المقالات والرأي القانوني | جاد الرب للمحاماة والاستشارات القانونية" />
        <meta property="og:description" content="الأخبار والمقالات والدراسات القانونية التي ينشرها مكتب جاد الرب للمحاماة والاستشارات القانونية." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/news-archive`} />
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
                  '@id': `${SITE_URL}/news-archive#webpage`,
                  url: `${SITE_URL}/news-archive`,
                  name: 'المقالات والرأي القانوني',
                  description: 'الأخبار والمقالات والدراسات القانونية التي ينشرها مكتب جاد الرب.',
                  isPartOf: { '@id': `${SITE_URL}/#website` },
                  about: { '@id': `${SITE_URL}/#organization` },
                },
                WEBSITE_SCHEMA,
              ],
            }),
          }}
        />
      </Head>

      <section className="hero-blog" aria-label="المقالات والرأي القانوني">
        <div className="hero-pattern"></div>
        <div className="hero-glow"></div>
        <div className="hero-glow-2"></div>
        <div className="hero-inner">
          <div className="hero-title-wrap reveal">
            <span className="en-tag">LEGAL ARTICLES &amp; INSIGHTS</span>
            <h1>المقالات <span className="gold-text">والرأي القانوني</span></h1>
            <p className="sub">دراسات قانونية، ومقالات رأي، وأخبار تشريعية في مكان واحد</p>

            <div className="type-tabs" role="tablist" aria-label="تصنيف نوع المحتوى">
              {CONTENT_TYPES.map((t) => (
                <button
                  key={t.value || 'all'}
                  type="button"
                  role="tab"
                  aria-selected={selectedType === t.value}
                  className={`type-tab ${selectedType === t.value ? 'active' : ''}`}
                  onClick={() => setSelectedType(t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="archive-filter-bar">
              <div className="archive-search-wrap">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في المقالات والأخبار القانونية..."
                  aria-label="ابحث في المقالات والأخبار"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="تصفية حسب التخصص"
              >
                {ARTICLE_CATEGORIES.map((c) => (
                  <option key={c.value || 'all'} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="blog-section" aria-label="قائمة المقالات والأخبار">
        <div className="inner">
          <div className="unified-grid">
            {filteredItems.length === 0 ? (
              <div className="empty-archive">
                <Icon name="book-open" style={{ fontSize: '3rem', opacity: '0.3', marginBottom: '1rem' }} />
                <p>لا توجد منشورات مطابقة لبحثك حالياً.</p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <article key={`${item.contentType}-${item.slug}`} className="unified-card reveal">
                  {item.image ? (
                    <Link href={item.href} className="unified-thumb" aria-label={item.title}>
                      <img src={item.image} alt={item.title} loading="lazy" />
                    </Link>
                  ) : (
                    <Link href={item.href} className="unified-thumb unified-thumb-fallback" aria-label={item.title}>
                      <Icon name={item.kind === 'news' ? 'newspaper' : 'book-open'} />
                      <span>{item.contentType}</span>
                    </Link>
                  )}
                  <div className="unified-card-body">
                    <div className="unified-card-top">
                      <span className={`type-badge ${item.kind === 'news' ? 'is-news' : 'is-article'}`}>
                        {item.contentType}
                      </span>
                      {item.date && (
                        <span className="unified-date">
                          <Icon name="calendar-alt" /> {new Date(item.date).toLocaleDateString('ar-EG')}
                        </span>
                      )}
                    </div>
                    <h3>
                      <Link href={item.href}>{item.title}</Link>
                    </h3>
                    {item.description && <p className="unified-desc">{item.description}</p>}
                    <div className="unified-footer">
                      {item.readingMinutes && (
                        <span className="unified-read-time">
                          <Icon name="clock" /> {formatReadingTime(item.readingMinutes)}
                        </span>
                      )}
                      <Link href={item.href} className="btn-read-more">
                        المزيد ...
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      <style jsx>{`
        .hero-blog { padding: 120px 2rem 3.5rem; background: linear-gradient(135deg, #0b111b 0%, #102a43 58%, #0b1523 100%); position: relative; overflow: hidden; min-height: 42vh; display: flex; align-items: center; }
        .hero-blog .hero-pattern { position: absolute; inset: 0; opacity: 0.03; background-image: radial-gradient(circle at 20% 30%, var(--matte-gold) 1px, transparent 1px), radial-gradient(circle at 80% 70%, var(--matte-gold) 1px, transparent 1px); background-size: 60px 60px; pointer-events: none; }
        .hero-blog .hero-glow { position: absolute; width: 60vw; height: 60vw; border-radius: 50%; background: radial-gradient(circle, rgba(176,141,87,0.04) 0%, transparent 70%); top: -20%; right: -20%; pointer-events: none; }
        .hero-blog .hero-glow-2 { position: absolute; width: 40vw; height: 40vw; border-radius: 50%; background: radial-gradient(circle, rgba(176,141,87,0.02) 0%, transparent 70%); bottom: -20%; left: -10%; pointer-events: none; }
        .hero-blog .hero-inner { max-width: 1200px; margin: 0 auto; position: relative; z-index: 1; width: 100%; }
        .hero-blog .hero-title-wrap { text-align: center; }
        .hero-blog .hero-title-wrap .en-tag { font-size: 0.65rem; font-weight: 800; letter-spacing: 0.4em; text-transform: uppercase; color: var(--matte-gold); opacity: 0.7; display: block; margin-bottom: 0.3rem; }
        .hero-blog .hero-title-wrap h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); font-weight: 900; color: #fff; line-height: 1.1; }
        .hero-blog .hero-title-wrap h1 .gold-text { color: var(--matte-gold); }
        .hero-blog .hero-title-wrap .sub { font-size: clamp(1rem, 1.3vw, 1.15rem); font-weight: 400; color: rgba(255,255,255,0.72); max-width: 700px; margin: 0.8rem auto 0; line-height: 1.7; }
        .type-tabs { display: flex; justify-content: center; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.5rem; }
        .type-tab { background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.85); border: 1px solid rgba(176,141,87,0.35); border-radius: 999px; padding: 0.45rem 1.1rem; font-size: 0.85rem; font-weight: 700; cursor: pointer; transition: all 0.2s ease; }
        .type-tab.active { background: var(--matte-gold); color: #111; border-color: var(--matte-gold); font-weight: 900; }
        .archive-filter-bar { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; max-width: 640px; margin: 1.2rem auto 0; }
        .archive-search-wrap { flex: 1; min-width: 220px; }
        .archive-filter-bar input, .archive-filter-bar select { width: 100%; padding: 0.7rem 1rem; border-radius: 10px; border: 1px solid rgba(176,141,87,0.35); background: rgba(255,255,255,0.08); color: #fff; font-size: 0.92rem; outline: none; }
        .archive-filter-bar input::placeholder { color: rgba(255,255,255,0.55); }
        .archive-filter-bar select { width: auto; min-width: 160px; cursor: pointer; }
        .archive-filter-bar select option { color: #0B111B; background: #fff; }
        .blog-section { padding: 4rem 2rem; background: var(--warm-off-white); }
        .blog-section .inner { max-width: 1200px; margin: 0 auto; }
        .unified-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; }
        .empty-archive { grid-column: 1 / -1; text-align: center; padding: 4rem 1rem; color: var(--text-secondary); }
        .unified-card { background: var(--pure-white); border-radius: 14px; border: 1px solid rgba(176,141,87,0.16); overflow: hidden; box-shadow: 0 4px 18px rgba(8,20,38,0.04); display: flex; flex-direction: column; transition: transform 0.3s ease, border-color 0.3s ease; }
        .unified-card:hover { transform: translateY(-4px); border-color: var(--matte-gold); }
        .unified-thumb { display: block; aspect-ratio: 16 / 9; overflow: hidden; background: #0B111B; }
        .unified-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.4s ease; }
        .unified-thumb-fallback { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.45rem; background: linear-gradient(135deg, #0b111b 0%, #16243a 100%); color: var(--matte-gold); font-size: 0.85rem; font-weight: 800; text-decoration: none; }
        .unified-thumb-fallback :global(.icon-svg) { font-size: 2rem; opacity: 0.85; }
        .unified-card:hover .unified-thumb img { transform: scale(1.03); }
        .unified-card-body { padding: 1.4rem; display: flex; flex-direction: column; flex: 1; }
        .unified-card-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem; }
        .type-badge { padding: 0.2rem 0.75rem; border-radius: 999px; font-size: 0.72rem; font-weight: 800; }
        .type-badge.is-article { background: rgba(176,141,87,0.15); color: #7c5c2b; }
        .type-badge.is-news { background: var(--very-dark-navy); color: var(--matte-gold); }
        .unified-date { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; color: var(--text-secondary); font-weight: 600; }
        .unified-card-body h3 { margin: 0 0 0.6rem; font-size: 1.08rem; font-weight: 800; line-height: 1.5; }
        .unified-card-body h3 :global(a) { color: var(--very-dark-navy); text-decoration: none; }
        .unified-card-body h3 :global(a):hover { color: #8A6A3A; }
        .unified-desc { color: var(--text-secondary); font-size: 0.88rem; line-height: 1.75; margin: 0 0 1rem; flex: 1; }
        .unified-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 0.85rem; border-top: 1px solid rgba(0,0,0,0.06); margin-top: auto; }
        .unified-read-time { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; color: var(--text-secondary); font-weight: 600; }
        .btn-read-more { color: #8A6A3A; font-weight: 900; font-size: 0.88rem; text-decoration: none; }
        .btn-read-more:hover { text-decoration: underline; }
      `}</style>
    </Layout>
  );
}

export async function getStaticProps() {
  const [newsItems, articles] = await Promise.all([getAllNews(), getAllArticles()]);
  const processedNews = newsItems.map((n) => ({ ...n, date: n.date ? new Date(n.date).toISOString() : null }));
  const processedArticles = articles.map((a) => ({ ...a, date: a.date ? new Date(a.date).toISOString() : null }));
  return { props: { newsItems: processedNews, articles: processedArticles }, revalidate: 60 };
}
