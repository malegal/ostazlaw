import Link from 'next/link';
import Icon from './Icon';

export default function NewsCard({ news }) {
  const badgeColors = {
    'إنجاز قضائي': { background: 'var(--matte-gold)', color: '#000' },
    'فعالية': { background: 'var(--deep-navy)', color: '#fff' },
    'تطوير': { background: 'var(--very-dark-navy)', color: '#fff' },
  };

  const badgeStyle = badgeColors[news.category] || {
    background: 'var(--matte-gold)',
    color: '#000',
  };

  return (
    <div className="sector-link">
      <Link href={`/news/${news.slug}`} style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
        <div className="experience-card" style={{ textAlign: 'right', position: 'relative' }}>
          {news.image && (
            <div className="card-thumb" style={{ marginBottom: '0.85rem' }}>
              <img src={news.image} alt={news.title} loading="lazy" />
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span
              style={{
                ...badgeStyle,
                padding: '0.15rem 0.8rem',
                borderRadius: '20px',
                fontSize: '0.68rem',
                fontWeight: '800',
              }}
            >
              {news.contentType || news.category || 'خبر'}
            </span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              {news.date ? new Date(news.date).toLocaleDateString('ar-EG') : ''}
            </span>
          </div>
          {!news.image && (
            <span className="icon"><Icon name="newspaper" style={{ fontSize: '1.5rem' }} /></span>
          )}
          <h4>{news.title}</h4>
          <p>{news.description || ''}</p>
          <span style={{ color: '#8A6A3A', fontWeight: '800', fontSize: '0.82rem', marginTop: '0.5rem', display: 'inline-block' }}>
            المزيد ...
          </span>
        </div>
      </Link>
    </div>
  );
}
