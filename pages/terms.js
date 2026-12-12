import Layout from '../components/Layout';
import Head from 'next/head';
import Link from 'next/link';
import Icon from '../components/Icon';
import { SITE_URL, OG_IMAGE, ORGANIZATION_SCHEMA } from '../lib/seo';

export default function Terms() {
  return (
    <Layout>
      <Head>
        <title>شروط الاستخدام وإخلاء المسؤولية | مكتب جاد الرب للمحاماة</title>
        <meta name="description" content="شروط استخدام موقع مكتب جاد الرب للمحاماة والاستشارات القانونية وإخلاء المسؤولية المهنية وحدود الاستشارة الأولية." />
        <link rel="canonical" href={`${SITE_URL}/terms`} />
        <meta property="og:title" content="شروط الاستخدام وإخلاء المسؤولية | مكتب جاد الرب للمحاماة" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/terms`} />
        <meta property="og:image" content={OG_IMAGE} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                ORGANIZATION_SCHEMA,
                {
                  '@type': 'WebPage',
                  '@id': `${SITE_URL}/terms#webpage`,
                  url: `${SITE_URL}/terms`,
                  name: 'شروط الاستخدام وإخلاء المسؤولية',
                },
              ],
            }),
          }}
        />
      </Head>

      <section className="hero-legal" aria-label="شروط الاستخدام">
        <div className="hero-inner">
          <span className="en-tag">TERMS OF USE</span>
          <h1>شروط الاستخدام <span className="gold-text">وإخلاء المسؤولية</span></h1>
          <p className="sub">ضوابط استخدام الموقع الإلكتروني، وحدود المحتوى المعرفي، وطبيعة طلبات الاستشارة الأولية.</p>
        </div>
      </section>

      <section className="section section-light">
        <div className="section-inner legal-doc-wrap">
          <div className="legal-doc-meta">
            <span><Icon name="scale-balanced" /> ساري المفعول: ديسمبر 2026</span>
            <span><Icon name="landmark" /> الاختصاص القضائي: جمهورية مصر العربية</span>
          </div>

          <article className="legal-doc-card">
            <h2>1. طبيعة المحتوى المنشور وإخلاء المسؤولية</h2>
            <p>جميع المقالات والدراسات والتعليقات التشريعية المنشورة في قسم «المقالات القانونية» تُقدّم بغرض التثقيف القانوني العام فقط، ولا تُعد رأيًا قانونيًا مخصصًا لواقعة بعينها أو بديلًا عن مراجعة المستندات والفحص المهني المباشر.</p>

            <h2>2. عدم قيام علاقة وكالة أو محاماة بمجرد الإرسال</h2>
            <p>إن تصفح الموقع أو إرسال طلب استشارة أولية مجانية عبر النموذج أو واتساب <strong>لا يُنشئ علاقة محاماة أو توكيل قانوني</strong> بين المرسل والمكتب، ولا يرتّب التزامًا بقبول الدعوى أو الحضور قبل المواعيد الإجرائية إلا بعد مراجعة الطلب والاتفاق الصريح وإتمام التوكيل الرسمي وفق الأصول المهنية.</p>

            <h2>3. دقة البيانات والمواعيد الإجرائية</h2>
            <p>يلتزم المستخدم بتقديم بيانات صحيحة وغير مضللة. وإذا كانت المسألة مرتبطة بميعاد طعن أو جلسة قريبة أو مهلة قانونية حتمية، فإن مسؤولية متابعة الميعاد تظل على عاتق صاحب الشأن حتى يتم التعاقد الرسمي مع المكتب واستلام المستندات.</p>

            <h2>4. حقوق الملكية الفكرية</h2>
            <p>جميع النصوص والشعارات والتصاميم والمقالات القانونية المنشورة على الموقع مملوكة لمكتب جاد الرب للمحاماة والاستشارات القانونية، ولا يجوز إعادة نشرها أو استغلالها تجاريًا دون إذن كتابي مسبق أو إشارة صريحة للمصدر والرابط الأصلي.</p>

            <h2>5. الروابط والمصادر الخارجية</h2>
            <p>قد تتضمن بعض الأخبار والتعليقات روابط لمصادر تشريعية أو إخبارية رسمية خارجية بغرض التوثيق؛ ولا يتحمل المكتب مسؤولية محتوى أو سياسات تلك المواقع الخارجية.</p>

            <h2>6. القانون الواجب التطبيق والاختصاص</h2>
            <p>تخضع هذه الشروط وتُفسّر وفقًا لقوانين جمهورية مصر العربية، وتختص المحاكم المصرية (محاكم أسوان) بنظر أي نزاع قد ينشأ عن استخدام الموقع.</p>

            <p>للاستفسار عن هذه الشروط أو لبدء استشارة قانونية، تفضل بزيارة <Link href="/contact">صفحة تواصل معنا</Link>.</p>
          </article>
        </div>
      </section>

      <style jsx>{`
        .hero-legal { padding: 130px 2rem 3.5rem; background: linear-gradient(135deg, #0b111b 0%, #102a43 58%, #0b1523 100%); color: #fff; text-align: center; }
        .hero-legal .hero-inner { max-width: 900px; margin: 0 auto; }
        .hero-legal .en-tag { display: block; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.35em; color: var(--matte-gold); opacity: 0.75; margin-bottom: 0.5rem; }
        .hero-legal h1 { font-family: var(--font-serif); font-size: clamp(2rem, 4vw, 3rem); font-weight: 900; color: #fff; margin: 0; }
        .hero-legal .gold-text { color: var(--matte-gold); }
        .hero-legal .sub { color: rgba(255,255,255,0.72); max-width: 680px; margin: 0.9rem auto 0; line-height: 1.85; font-size: 0.98rem; }
        .legal-doc-wrap { max-width: 900px; margin: 0 auto; }
        .legal-doc-meta { display: flex; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; font-size: 0.82rem; font-weight: 700; color: var(--charcoal); opacity: 0.75; }
        .legal-doc-meta span { display: inline-flex; align-items: center; gap: 0.4rem; }
        .legal-doc-meta :global(.icon-svg) { color: var(--matte-gold); }
        .legal-doc-card { background: #fff; border: 1px solid rgba(176,141,87,0.2); border-radius: 16px; padding: clamp(1.5rem, 4vw, 2.75rem); box-shadow: 0 12px 40px rgba(8,20,38,0.06); }
        .legal-doc-card h2 { font-family: var(--font-serif); font-size: 1.3rem; font-weight: 800; color: var(--very-dark-navy); margin: 1.8rem 0 0.7rem; border-right: 3px solid var(--matte-gold); padding-right: 0.75rem; }
        .legal-doc-card h2:first-child { margin-top: 0; }
        .legal-doc-card p, .legal-doc-card li { color: var(--charcoal); font-size: 0.95rem; line-height: 1.95; }
        .legal-doc-card ul { padding-right: 1.3rem; margin: 0.6rem 0 1rem; }
        .legal-doc-card li { margin-bottom: 0.45rem; }
        .legal-doc-card :global(a) { color: var(--matte-gold); font-weight: 800; text-decoration: underline; }
      `}</style>
    </Layout>
  );
}
