import Link from 'next/link';
import Icon from './Icon';

function formatReadingTime(minutes) {
  if (minutes <= 1) return 'دقيقة واحدة للقراءة';
  if (minutes === 2) return 'دقيقتان للقراءة';
  if (minutes <= 10) return `${minutes} دقائق للقراءة`;
  return `${minutes} دقيقة للقراءة`;
}

export default function ArticleCard({ article }) {
  const minutes = article.readingMinutes || Math.ceil((article.title || '').length / 40) || 1;
  return (
    <div className="blog-card">
      <div className="card-body">
        <span className="badge">📘 دراسة قانونية</span>
        <h3>{article.title}</h3>
        <div className="meta">
          <span><Icon name="clock" /> {formatReadingTime(minutes)}</span>
          {article.date && <span><Icon name="calendar-alt" /> {new Date(article.date).toLocaleDateString('ar-EG')}</span>}
        </div>
        <Link href={`/article/${article.slug}`} className="btn-read">
          استعراض الدراسة <Icon name="arrow-left" />
        </Link>
      </div>
    </div>
  );
}
