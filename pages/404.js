import Head from 'next/head';
import Link from 'next/link';
import Layout from '../components/Layout';

export default function Custom404() {
  return (
    <Layout>
      <Head>
        <title>الصفحة غير موجودة | مكتب جاد الرب للمحاماة</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <section className="section section-gray" style={{ paddingTop: '140px', paddingBottom: '100px', textAlign: 'center' }}>
        <div className="section-inner" style={{ maxWidth: '640px', margin: '0 auto' }}>
          <span className="eyebrow" style={{ color: 'var(--matte-gold)', fontWeight: 700 }}>404</span>
          <h1 style={{ color: 'var(--deep-navy)', margin: '0.6rem 0 1rem' }}>الصفحة المطلوبة غير موجودة</h1>
          <p style={{ color: 'var(--charcoal)', lineHeight: 1.9, marginBottom: '2rem' }}>
            ربما تم نقل الرابط أو تحديثه. يمكنك العودة إلى الصفحة الرئيسية أو استعراض التخصصات وطلب استشارة مباشرة.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/" className="btn-gold">العودة إلى الرئيسية</Link>
            <Link href="/contact?tab=consult#service-form" className="btn-outline-gold">اطلب استشارة</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
