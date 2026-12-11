import Head from 'next/head';
import Link from 'next/link';
import Layout from '../components/Layout';

export default function Custom500() {
  return (
    <Layout>
      <Head>
        <title>تعذر تحميل الصفحة مؤقتًا | مكتب جاد الرب للمحاماة</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <section className="section section-gray" style={{ paddingTop: '140px', paddingBottom: '100px', textAlign: 'center' }}>
        <div className="section-inner" style={{ maxWidth: '640px', margin: '0 auto' }}>
          <span className="eyebrow" style={{ color: 'var(--matte-gold)', fontWeight: 700 }}>500</span>
          <h1 style={{ color: 'var(--deep-navy)', margin: '0.6rem 0 1rem' }}>حدث عطل مؤقت في الخادم</h1>
          <p style={{ color: 'var(--charcoal)', lineHeight: 1.9, marginBottom: '2rem' }}>
            يرجى إعادة المحاولة بعد قليل، أو التواصل معنا مباشرة عبر صفحة التواصل أو واتساب المكتب.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/" className="btn-gold">العودة إلى الرئيسية</Link>
            <Link href="/contact" className="btn-outline-gold">صفحة التواصل</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
