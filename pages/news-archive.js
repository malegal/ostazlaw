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

const ARTICLE_CATEGORIES = [
  { value: '', label: 'كل التصنيفات' },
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

export default function NewsArchive({ newsItems, articles }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const filteredNews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return newsItems;
    return newsItems.filter(
      (item) =>
        (item.title || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
    );
  }, [newsItems, searchQuery]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      const matchSearch =
        !q ||
        (article.title || '').toLowerCase().includes(q) ||
        (article.description || '').toLowerCase().includes(q);
      const matchCat = !selectedCategory || (article.category || 'general') === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [articles, searchQuery, selectedCategory]);

  return (
    <Layout>
      <Head>
        <title>المقالات القانونية | جاد الرب للمحاماة والاستشارات القانونية</title>
        <meta name="description" content="الأخبار والمقالات والدراسات القانونية التي تنشرها جاد الرب للمحاماة والاستشارات القانونية." />
        <link rel="canonical" href={`${SITE_URL}/news-archive`} />
        <meta property="og:title" content="المقالات القانونية | جاد الرب للمحاماة والاستشارات القانونية" />
        <meta property="og:description" content="الأخبار والمقالات والدراسات القانونية التي تنشرها جاد الرب للمحاماة والاستشارات القانونية." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/news-archive`} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              ORGANIZATION_SCHEMA,
              FOUNDER_SCHEMA,
              {
                "@type": "CollectionPage",
                "@id": `${SITE_URL}/news-archive#webpage`,
                "url": `${SITE_URL}/news-archive`,
                "name": "المقالات القانونية",
                "description": "الأخبار والمقالات والدراسات القانونية التي تنشرها جاد الرب.",
                "isPartOf": { "@id": `${SITE_URL}/#website` },
                "about": { "@id": `${SITE_URL}/#organization` }
              },
              WEBSITE_SCHEMA
            ]
          })
        }} />
      </Head>

      <section className="hero-blog" aria-label="المقالات القانونية">
        <div className="hero-pattern"></div>
        <div className="hero-glow"></div>
        <div className="hero-glow-2"></div>
        <div className="hero-inner">
          <div className="hero-title-wrap reveal">
            <span className="en-tag">LEGAL ARTICLES &amp; INSIGHTS</span>
            <h1>المقالات <span className="gold-text">القانونية</span></h1>
            <p className="sub">دراسات قانونية وأخبار تشريعية بتحليل ورأي المكتب</p>
            <div className="archive-filter-bar">
              <div className="archive-search-wrap">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث في الأخبار والمقالات القانونية..."
                  aria-label="ابحث في الأخبار والمقالات"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="تصفية المقالات حسب التصنيف"
              >
                {ARTICLE_CATEGORIES.map((c) => (
                  <option key={c.value || 'all'} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="blog-section" aria-label="الأخبار والمستجدات">
        <div className="inner">
          <div className="section-heading">
            <span className="eyebrow">● الأخبار والمستجدات</span>
            <h2>الأخبار والمستجدات</h2>
            <p>آخر أخبار وإنجازات جاد الرب وتطورات العمل القانوني.</p>
          </div>
          <div className="experience-grid">
            {filteredNews.length === 0 ? (
              <div className="col-span-full text-center py-16">
                <Icon name="newspaper" style={{ fontSize: '3rem', opacity: '0.3', marginBottom: '1rem' }} />
                <p className="text-charcoal/50">لا توجد أخبار مطابقة حالياً.</p>
              </div>
            ) : (
              filteredNews.map((item) => {
                const badgeColors = {
                  'إنجاز قضائي': { background: 'var(--matte-gold)', color: '#000' },
                  'فعالية': { background: 'var(--deep-navy)', color: '#fff' },
                  'تطوير': { background: 'var(--very-dark-navy)', color: '#fff' },
                };
                const badgeStyle = badgeColors[item.category] || { background: 'var(--matte-gold)', color: '#000' };

                return (
                  <div key={item.slug} className="sector-link">
                    <Link href={`/news/${item.slug}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
                      <div className="experience-card reveal" style={{ textAlign: 'right', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ ...badgeStyle, padding: '0.1rem 0.8rem', borderRadius: '20px', fontSize: '0.6rem', fontWeight: '800' }}>{item.category || 'خبر'}</span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{item.date ? new Date(item.date).toLocaleDateString('ar-EG') : ''}</span>
                        </div>
                        <span className="icon"><Icon name="newspaper" style={{ fontSize: '1.5rem' }} /></span>
                        <h4>{item.title}</h4>
                        <p>{item.description || ''}</p>
                        <span style={{ color: 'var(--matte-gold)', fontWeight: '700', fontSize: '0.8rem', marginTop: '0.5rem', display: 'inline-block' }}>اقرأ التفاصيل ←</span>
                      </div>
                    </Link>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <div className="content-divider" aria-hidden="true">
        <span className="divider-line"></span>
        <span className="divider-icon"><Icon name="book-open" /></span>
        <span className="divider-line"></span>
      </div>

      <section className="blog-section library-section" aria-label="المقالات والآراء">
        <div className="inner">
          <div className="section-heading">
            <span className="eyebrow">● المقالات والآراء</span>
            <h2>المقالات والآراء</h2>
            <p>اطلع على أحدث ما ننشره من مقالات ودراسات في مجال القانون المصري.</p>
          </div>
          <div className="blog-grid">
            {filteredArticles.length === 0 ? (
              <div className="col-span-full text-center py-16">
                <Icon name="book-open" style={{ fontSize: '3rem', opacity: '0.3', marginBottom: '1rem' }} />
                <p className="text-charcoal/50">لا توجد مقالات قانونية مطابقة حالياً</p>
              </div>
            ) : (
              filteredArticles.map((article) => (
                <div key={article.slug} className="blog-card reveal">
                  <div className="card-body">
                    <span className="badge">دراسة قانونية</span>
                    <h3>{article.title}</h3>
                    <div className="meta">
                      <span><Icon name="clock" style={{ marginLeft: '4px' }} /> {Math.ceil(article.title.length / 40) || 1} دقائق قراءة</span>
                      {article.date && <span><Icon name="calendar-alt" style={{ marginLeft: '4px' }} /> {new Date(article.date).toLocaleDateString('ar-EG')}</span>}
                    </div>
                    <Link href={`/article/${article.slug}`} className="btn-read">استعراض الدراسة <Icon name="arrow-left" /></Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <style jsx>{`
        .hero-blog { padding: 120px 2rem 4rem; background: var(--very-dark-navy); position: relative; overflow: hidden; min-height: 45vh; display: flex; align-items: center; }
        .hero-blog .hero-pattern { position: absolute; inset: 0; opacity: 0.03; background-image: radial-gradient(circle at 20% 30%, var(--matte-gold) 1px, transparent 1px), radial-gradient(circle at 80% 70%, var(--matte-gold) 1px, transparent 1px); background-size: 60px 60px; pointer-events: none; }
        .hero-blog .hero-glow { position: absolute; width: 60vw; height: 60vw; border-radius: 50%; background: radial-gradient(circle, rgba(176,141,87,0.04) 0%, transparent 70%); top: -20%; right: -20%; pointer-events: none; animation: orbFloat 20s ease-in-out infinite alternate; }
        .hero-blog .hero-glow-2 { position: absolute; width: 40vw; height: 40vw; border-radius: 50%; background: radial-gradient(circle, rgba(176,141,87,0.02) 0%, transparent 70%); bottom: -20%; left: -10%; pointer-events: none; animation: orbFloat 25s ease-in-out infinite alternate-reverse; }
        @keyframes orbFloat { 0% { transform: translate(0,0) scale(1); } 100% { transform: translate(40px, -30px) scale(1.05); } }
        .hero-blog .hero-inner { max-width: 1200px; margin: 0 auto; position: relative; z-index: 1; width: 100%; }
        .hero-blog .hero-title-wrap { text-align: center; }
        .hero-blog .hero-title-wrap .en-tag { font-size: 0.65rem; font-weight: 800; letter-spacing: 0.4em; text-transform: uppercase; color: var(--matte-gold); opacity: 0.7; display: block; margin-bottom: 0.3rem; }
        .hero-blog .hero-title-wrap h1 { font-size: clamp(2.4rem, 5vw, 4rem); font-weight: 900; color: #fff; line-height: 1.1; }
        .hero-blog .hero-title-wrap h1 .gold-text { color: var(--matte-gold); }
        .hero-blog .hero-title-wrap .sub { font-size: clamp(1rem, 1.3vw, 1.2rem); font-weight: 400; color: rgba(255,255,255,0.65); max-width: 700px; margin: 0.8rem auto 0; line-height: 1.7; }
        .archive-filter-bar { display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap; max-width: 640px; margin: 1.6rem auto 0; }
        .archive-search-wrap { flex: 1; min-width: 220px; }
        .archive-filter-bar input, .archive-filter-bar select { width: 100%; padding: 0.7rem 1rem; border-radius: 10px; border: 1px solid rgba(176,141,87,0.35); background: rgba(255,255,255,0.08); color: #fff; font-size: 0.92rem; outline: none; }
        .archive-filter-bar input::placeholder { color: rgba(255,255,255,0.55); }
        .archive-filter-bar select { width: auto; min-width: 160px; cursor: pointer; }
        .archive-filter-bar select option { color: #0B111B; background: #fff; }
        .archive-filter-bar input:focus, .archive-filter-bar select:focus { border-color: var(--matte-gold); background: rgba(255,255,255,0.12); }
        .blog-section { padding: 5rem 2rem; background: var(--warm-off-white); }
        .content-divider { display: flex; align-items: center; gap: 1rem; padding: 0 2rem; background: var(--warm-off-white); color: var(--matte-gold); }
        .divider-line { flex: 1; height: 1px; background: rgba(176,141,87,0.35); }
        .divider-icon { width: 2.3rem; height: 2.3rem; border: 1px solid rgba(176,141,87,0.45); border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; font-size: 0.95rem; background: var(--section-light, #fff); }
        .library-section { background: var(--section-light, #fff); border-top: 1px solid rgba(176,141,87,0.08); }
        .section-heading { max-width: 1200px; margin: 0 auto 2rem; text-align: center; }
        .section-heading .eyebrow { color: var(--matte-gold); font-weight: 700; }
        .section-heading h2 { color: var(--charcoal); margin: 0.5rem 0; }
        .section-heading p { color: var(--charcoal); opacity: 0.7; }
        .blog-section .inner { max-width: 1200px; margin: 0 auto; }
        .experience-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; }
        .sector-link { display: block; text-decoration: none; color: inherit; transition: all 0.4s var(--ease-out); position: relative; cursor: pointer; }
        .sector-link::after { content: ''; position: absolute; bottom: 0; right: 0; width: 0; height: 3px; background: var(--matte-gold); transition: width 0.6s var(--ease-out); border-radius: 0 0 10px 10px; }
        .sector-link:hover::after { width: 100%; }
        .sector-link:hover .experience-card { border-color: var(--matte-gold); transform: translateY(-4px); box-shadow: 0 8px 30px rgba(0,0,0,0.06); }
        .experience-card { background: var(--pure-white); padding: 1.6rem 1.2rem; border-radius: 10px; border: 1px solid rgba(0,0,0,0.06); transition: all 0.4s var(--ease-out); box-shadow: 0 2px 12px rgba(0,0,0,0.03); text-align: center; cursor: pointer; height: 100%; position: relative; }
        .experience-card .icon-svg { font-size: 1.8rem; color: var(--matte-gold); opacity: 0.8; margin-bottom: 0.6rem; display: block; }
        .experience-card h4 { font-size: 1rem; font-weight: 700; color: var(--charcoal); margin-bottom: 0.4rem; }
        .experience-card p { font-size: 0.9rem; color: var(--charcoal); font-weight: 700; line-height: 1.7; }
        .blog-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        .blog-card { background: var(--pure-white); border-radius: 12px; border: 1px solid rgba(0,0,0,0.04); transition: all 0.4s var(--ease-out); box-shadow: 0 2px 10px rgba(0,0,0,0.02); }
        .blog-card:hover { border-color: var(--matte-gold); transform: translateY(-6px); box-shadow: 0 12px 40px rgba(0,0,0,0.04); }
        .blog-card .card-body { padding: 1.5rem 1.4rem; }
        .blog-card .badge { color: var(--matte-gold); font-size: 0.65rem; font-weight: 700; }
        .blog-card h3 { color: var(--charcoal); font-size: 1.05rem; line-height: 1.5; }
        .blog-card .meta { color: var(--charcoal); font-size: 0.7rem; display: flex; gap: 0.8rem; flex-wrap: wrap; }
        .btn-read { display: inline-flex; gap: 0.4rem; color: var(--matte-gold); font-weight: 700; font-size: 0.75rem; margin-top: 0.8rem; }
        @media (max-width: 820px) { .hero-blog { padding: 100px 1rem 3rem; min-height: 35vh; } .blog-section { padding: 2.5rem 1rem; } .content-divider { padding: 0 1rem; gap: 0.7rem; } .experience-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 1024px) { .blog-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) { .experience-grid, .blog-grid { grid-template-columns: 1fr; max-width: 360px; margin: 0 auto; } }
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
