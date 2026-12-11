import { getAllArticles, getAllNews } from '../lib/github';
import { SITE_URL } from '../lib/seo';

const STATIC_LASTMOD = '2026-12-11T00:00:00.000Z';

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(dateVal) {
  if (!dateVal) return STATIC_LASTMOD;
  try {
    const d = new Date(dateVal);
    if (!isNaN(d.getTime())) return d.toISOString();
  } catch {}
  return STATIC_LASTMOD;
}

export async function getServerSideProps({ res }) {
  const [articles, newsItems] = await Promise.all([getAllArticles(), getAllNews()]);

  const staticPages = [
    { path: '/', changefreq: 'daily', priority: '1.0', lastmod: STATIC_LASTMOD },
    { path: '/about', changefreq: 'monthly', priority: '0.8', lastmod: STATIC_LASTMOD },
    { path: '/specialties', changefreq: 'monthly', priority: '0.8', lastmod: STATIC_LASTMOD },
    { path: '/specialties/real-estate', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/specialties/contracts-civil', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/specialties/business-commercial', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/specialties/appeals', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/specialties/administrative', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/specialties/labor', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/sectors', changefreq: 'monthly', priority: '0.8', lastmod: STATIC_LASTMOD },
    { path: '/sectors/individuals', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/sectors/business', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/sectors/investors', changefreq: 'monthly', priority: '0.85', lastmod: STATIC_LASTMOD },
    { path: '/articles', changefreq: 'daily', priority: '0.8', lastmod: STATIC_LASTMOD },
    { path: '/faq', changefreq: 'weekly', priority: '0.7', lastmod: STATIC_LASTMOD },
    { path: '/contact', changefreq: 'monthly', priority: '0.7', lastmod: STATIC_LASTMOD },
    { path: '/privacy-policy', changefreq: 'yearly', priority: '0.4', lastmod: STATIC_LASTMOD },
    { path: '/terms', changefreq: 'yearly', priority: '0.4', lastmod: STATIC_LASTMOD },
  ];

  const articlePages = (articles || []).map((a) => ({
    path: `/article/${encodeURIComponent(a.slug)}`,
    changefreq: 'weekly',
    priority: '0.8',
    lastmod: formatDate(a.date),
  }));

  const newsPages = (newsItems || []).map((n) => ({
    path: `/news/${encodeURIComponent(n.slug)}`,
    changefreq: 'weekly',
    priority: '0.8',
    lastmod: formatDate(n.date),
  }));

  const allUrls = [...staticPages, ...articlePages, ...newsPages];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${u.path === '/' ? '/' : u.path}`)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.write(xml);
  res.end();

  return { props: {} };
}

export default function Sitemap() {
  return null;
}
