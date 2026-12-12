import Layout from '../components/Layout';
import Head from 'next/head';
import Link from 'next/link';
import Icon from '../components/Icon';
import { SITE_URL, OG_IMAGE, ORGANIZATION_SCHEMA } from '../lib/seo';

export default function PrivacyPolicy() {
  return (
    <Layout>
      <Head>
        <title>سياسة الخصوصية وحماية البيانات | مكتب جاد الرب للمحاماة</title>
        <meta name="description" content="سياسة الخصوصية وحماية بيانات العملاء في مكتب جاد الرب للمحاماة والاستشارات القانونية وفق قواعد السرية المهنية وقانون حماية البيانات الشخصية المصري." />
        <link rel="canonical" href={`${SITE_URL}/privacy-policy`} />
        <meta property="og:title" content="سياسة الخصوصية وحماية البيانات | مكتب جاد الرب للمحاماة" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/privacy-policy`} />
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
                  '@id': `${SITE_URL}/privacy-policy#webpage`,
                  url: `${SITE_URL}/privacy-policy`,
                  name: 'سياسة الخصوصية وحماية البيانات',
                },
              ],
            }),
          }}
        />
      </Head>

      <section className="hero-legal" aria-label="سياسة الخصوصية">
        <div className="hero-inner">
          <span className="en-tag">PRIVACY POLICY</span>
          <h1>سياسة الخصوصية <span className="gold-text">وحماية البيانات</span></h1>
          <p className="sub">السرية المهنية ركيزة أساسية في عملنا؛ نوضح هنا كيف نجمع بياناتك ونحميها داخل منظومة المكتب.</p>
        </div>
      </section>

      <section className="section section-light">
        <div className="section-inner legal-doc-wrap">
          <div className="legal-doc-meta">
            <span><Icon name="shield-alt" /> آخر تحديث: ديسمبر 2026</span>
            <span><Icon name="lock" /> خاضع لأحكام القانون المصري</span>
          </div>

          <article className="legal-doc-card">
            <h2>1. نطاق السياسة والجهة المسؤولة</h2>
            <p>تُطبّق هذه السياسة على جميع البيانات والمستندات التي يقدّمها الزوار والعملاء عبر موقع <strong>مكتب جاد الرب للمحاماة والاستشارات القانونية</strong> (مقره أسوان، جمهورية مصر العربية)، سواء من خلال نموذج طلب الاستشارة أو بوابة متابعة الملفات أو قنوات التواصل المرتبطة بالموقع.</p>

            <h2>2. البيانات التي نجمعها</h2>
            <ul>
              <li><strong>بيانات التواصل الأساسية:</strong> الاسم الكامل أو اسم الشركة، رقم الهاتف، رقم واتساب، البريد الإلكتروني (إن وجد)، والمحافظة.</li>
              <li><strong>تفاصيل المسألة والمرفقات:</strong> ملخص الوقائع والمستندات التي يختار الزائر رفعها طوعًا بغرض تقييم الموقف القانوني.</li>
              <li><strong>بيانات بوابة المتابعة:</strong> رقم الهاتف ورمز المتابعة الخاص بالعملاء الحاليين للتحقق من الهوية وعرض مستجدات الملفات.</li>
            </ul>

            <h2>3. أغراض استخدام البيانات</h2>
            <p>تُستخدم البيانات حصريًا للأغراض التالية:</p>
            <ul>
              <li>فحص طلبات الاستشارة الأولية والتواصل مع مقدم الطلب بالوسيلة التي اختارها.</li>
              <li>تمكين العملاء الحاليين من متابعة ملفاتهم عبر منظومة المكتب الداخلية.</li>
              <li>تحسين أداء الموقع وأمنه ومنع الاستخدامات الآلية أو غير المشروعة.</li>
            </ul>
            <p><strong>لا يقوم المكتب ببيع أو تأجير أو مشاركة بيانات العملاء أو مستنداتهم مع أي طرف ثالث لأغراض تسويقية أو تجارية.</strong></p>

            <h2>4. أمن المعلومات ومنظومة «قيد» (Qayd)</h2>
            <p>تُحفظ بيانات الاستشارات والمستندات المرفقة داخل قاعدة بيانات ومخزن ملفات مشفّر ومقيّد الصلاحيات ضمن منظومة <strong>Qayd</strong> لإدارة أعمال المكتب، ولا يطّلع عليها سوى المحامي المختص وفريق العمل المخوّل بذلك، التزامًا بواجب السرية المهنية المنصوص عليه في قانون المحاماة المصري وقانون حماية البيانات الشخصية رقم 151 لسنة 2020.</p>

            <h2>5. الاحتفاظ بالبيانات وحقوقك</h2>
            <p>نحتفظ بالبيانات للمدة اللازمة للرد على الاستشارة أو طوال مدة العلاقة المهنية وما تقتضيه الالتزامات القانونية. ويحق لك في أي وقت طلب الاطلاع على بياناتك، أو تصحيحها، أو طلب حذفها ما لم يوجد مانع قانوني أو التزام مهني يقتضي الاحتفاظ بها.</p>

            <h2>6. التواصل بشأن الخصوصية</h2>
            <p>لأي استفسار أو طلب يتعلق ببياناتك الشخصية، يمكنك التواصل معنا مباشرة عبر <Link href="/contact">صفحة تواصل معنا</Link> أو هاتفيًا على <span dir="ltr">+20 110 107 6000</span>.</p>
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
