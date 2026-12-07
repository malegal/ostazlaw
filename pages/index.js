import Layout from '../components/Layout';
import Link from 'next/link';
import Head from 'next/head';
import Image from 'next/image';
import { getAllArticles, getAllNews } from '../lib/github';
import ArticleCard from '../components/ArticleCard';
import NewsCard from '../components/NewsCard';
import Icon from '../components/Icon';
import {
  SITE_URL,
  OG_IMAGE,
  ORGANIZATION_SCHEMA,
  FOUNDER_SCHEMA,
  WEBSITE_SCHEMA,
} from '../lib/seo';

export default function Home({ articles, news }) {
  const latestArticles = articles && articles.length > 0 ? articles.slice(0, 3) : [];
  const latestNews = news && news.length > 0 ? news.slice(0, 3) : [];

  return (
    <Layout>
      <Head>
        <title>مكتب محاماة في أسوان للاستشارات والعقود والعقارات | جاد الرب</title>
        <meta name="description" content="مكتب جاد الرب للمحاماة في أسوان يقدم الاستشارات القانونية والتمثيل القضائي للأفراد والشركات والمستثمرين في العقود والعقارات والمنازعات المدنية والخدمات القانونية للأعمال في مصر." />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <meta property="og:title" content="مكتب محاماة في أسوان | جاد الرب للمحاماة والاستشارات القانونية" />
        <meta property="og:description" content="استشارات وتمثيل قانوني للأفراد والشركات والمستثمرين في العقود والعقارات والمنازعات المدنية والخدمات القانونية للأعمال." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="ar_EG" />
        <meta property="og:site_name" content="JAD ELRAB" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={OG_IMAGE} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              ORGANIZATION_SCHEMA,
              FOUNDER_SCHEMA,
              {
                "@type": "WebPage",
                "@id": `${SITE_URL}/#webpage`,
                "url": `${SITE_URL}/`,
                "name": "مكتب محاماة في أسوان – جاد الرب للمحاماة",
                "description": "خدمات قانونية للأفراد والشركات والمستثمرين في أسوان ومختلف محافظات مصر.",
                "isPartOf": { "@id": `${SITE_URL}/#website` },
                "about": { "@id": `${SITE_URL}/#organization` },
                "primaryImageOfPage": {
                  "@type": "ImageObject",
                  "url": `${SITE_URL}/mahmoud-abdel-hamid-lawyer-portrait.webp`,
                  "caption": "الأستاذ محمود عبد الحميد جاد الرب – المحامي بالنقض والدستورية والإدارية العليا"
                }
              },
              {
                "@type": "BreadcrumbList",
                "@id": `${SITE_URL}/#breadcrumb`,
                "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "الرئيسية", "item": `${SITE_URL}/` }]
              },
              WEBSITE_SCHEMA,
              {
                "@type": "FAQPage",
                "@id": `${SITE_URL}/#faq-segments`,
                "mainEntity": [
                  {
                    "@type": "Question",
                    "name": "هل يقدم مكتب جاد الرب استشارات قانونية للأفراد؟",
                    "acceptedAnswer": { "@type": "Answer", "text": "نعم، نساعد الأفراد على فهم موقفهم في العقود، والملكية، والإيجارات، والمطالبات والمنازعات المدنية." }
                  },
                  {
                    "@type": "Question",
                    "name": "هل يقدم المكتب خدمات قانونية للشركات والمنشآت؟",
                    "acceptedAnswer": { "@type": "Answer", "text": "نعم، نقدم دعمًا قانونيًا في العقود التجارية، الحوكمة، الشراكات، النزاعات التجارية والاستشارات المستمرة." }
                  },
                  {
                    "@type": "Question",
                    "name": "هل يقدم المكتب استشارات للمستثمرين ورجال الأعمال؟",
                    "acceptedAnswer": { "@type": "Answer", "text": "نعم، نراجع الاتفاقات وعقود الشراكة، ونقوم بالفحص القانوني للمشروعات وتقييم المخاطر قبل الاستثمار." }
                  }
                ]
              }
            ]
          })
        }} />
      </Head>

      <section className="hero" aria-label="الرسالة الرئيسية">
        <div className="hero-bg"><div className="glow"></div><div className="glow-2"></div></div>
        <div className="hero-content">
          <div className="hero-brand-signature">JAD ELRAB</div>
          <h1 className="hero-title"><span>جاد الرب</span><span>للمحاماة والاستشارات القانونية</span></h1>
          <p className="hero-subtitle">محمود عبد الحميد جاد الرب<br />المحامي بالنقض والدستورية والإدارية العليا</p>
          <p className="hero-protection-message">نحمي حقوقك ومصالحك، ونساعدك على تفادي النزاع قبل أن يبدأ.</p>

          <p className="hero-value">لا تتخذ قرارك القانوني وحدك</p>

          <div className="hero-cta-group">
            <Link href="/contact?tab=consult#service-form" className="btn-gold hero-consultation-cta">ابدأ استشارتك المجانية</Link>
            <Link href="/client-inquiry" className="btn-outline-gold case-tracking-cta">عميل حالي؟ تابع ملفك</Link>
          </div>
          <style jsx>{`
            .hero-value {
              color: #FFFFFF;
              font-size: clamp(1.05rem, 2.2vw, 1.35rem);
              font-weight: 500;
              margin: 22px 0 12px;
              opacity: 0.92;
            }
            .hero-cta-group {
              display: flex;
              flex-direction: row;
              align-items: center;
              justify-content: center;
              gap: 16px;
              flex-wrap: wrap;
            }
            @media (max-width: 640px) {
              .hero-cta-group {
                flex-direction: column;
                align-items: stretch;
              }
            }
          `}</style>

          <div
            className="hero-trust-line"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '6px 16px',
              fontSize: '14px',
              color: '#FFFFFF',
              opacity: 0.85,
              marginTop: '18px',
            }}
          >
            <span>خبرة عملية منذ 2005</span>
            <span>فهم للمخاطر قبل الالتزام</span>
            <span>سرية مهنية ووضوح في التعامل</span>
          </div>
        </div>
      </section>

      <section className="section client-segments-section" aria-label="خدماتنا">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">● خدماتنا</span>
            <h2>حلول قانونية تبدأ من فهم احتياجك</h2>
            <p>اختر الفئة الأقرب إليك لتعرف كيف نخدمك، ثم تواصل معنا عندما تكون مستعدًا لعرض مسألتك.</p>
          </div>
          <div className="client-segments-grid">
            <Link href="/sectors#business" className="client-segment-card client-segment-business reveal">
              <div className="client-segment-image" role="img" aria-label="مبنى يرمز إلى الشركات والأعمال"></div>
              <div className="client-segment-body">
                <span className="client-segment-kicker">للشركات والمنشآت</span>
                <h3>خدمات قانونية للشركات والمؤسسات</h3>
                <p>دعم قانوني في العقود التجارية، الحوكمة، الشراكات، النزاعات التجارية والاستشارات المستمرة.</p>
                <ul><li>استشارات قانونية مستمرة</li><li>دعم اتخاذ القرار القانوني</li><li>قراءة العقود وصياغتها باحتراف</li><li>حماية الاستثمارات والمصالح</li></ul>
                <span className="btn-outline-gold">اعرف أكثر <span aria-hidden="true">←</span></span>
              </div>
            </Link>

            <Link href="/sectors#investor" className="client-segment-card client-segment-entrepreneurs reveal">
              <div className="client-segment-image" role="img" aria-label="أدوات ترمز إلى الاستثمار وريادة الأعمال"></div>
              <div className="client-segment-body">
                <span className="client-segment-kicker">للمستثمرين ورجال الأعمال</span>
                <h3>استشارات قانونية للمستثمرين ورجال الأعمال</h3>
                <p>مراجعة الاتفاقات، عقود الشراكة، الفحص القانوني للمشروعات وتقييم المخاطر قبل الاستثمار.</p>
                <ul><li>مراجعة الاتفاقيات والعقود</li><li>تنظيم الشراكات والعلاقات</li><li>تقييم المخاطر قبل القرار</li></ul>
                <span className="btn-outline-gold">اعرف أكثر <span aria-hidden="true">←</span></span>
              </div>
            </Link>

            <Link href="/sectors#individual" className="client-segment-card client-segment-individuals reveal">
              <div className="client-segment-image" role="img" aria-label="صورة تعبر عن الحقوق والمصالح الشخصية"></div>
              <div className="client-segment-body">
                <span className="client-segment-kicker">للأفراد</span>
                <h3>استشارات قانونية للأفراد في العقارات والعقود والمنازعات</h3>
                <p>نساعدك على فهم موقفك في العقود، والملكية، والإيجارات، والمطالبات والمنازعات المدنية.</p>
                <ul><li>العقود والمستندات</li><li>العقارات والملكية والإيجارات</li><li>المطالبات والمنازعات المدنية</li></ul>
                <span className="btn-outline-gold">اعرف أكثر <span aria-hidden="true">←</span></span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-light" aria-label="عن المكتب">
        <div className="section-inner">
          <div className="welcome-greeting-banner reveal" role="region" aria-label="رسالة ترحيب">
            <div className="welcome-greeting-badge"><Icon name="scale-balanced" /> كلمة ترحيب من المكتب</div>
            <p className="welcome-greeting-text">
              مرحبًا بك في مكتب جاد الرب للمحاماة والاستشارات القانونية. ندرك أن كل مسألة قانونية تحمل معها قدرًا من القلق والتساؤل، ودورنا الأول أن نمنحك الوضوح والطمأنينة قبل أي خطوة—بسرية تامة وقراءة دقيقة للوقائع والمستندات.
            </p>
          </div>
          <div className="about-why-grid">
            <div className="about-image reveal">
              <div className="frame"><Image src="/mahmoud-abdel-hamid-lawyer-portrait.webp" alt="الأستاذ محمود عبد الحميد جاد الرب" width={480} height={480} priority className="about-image-inner" /></div>
              <div className="badge">خبرة مهنية منذ 2005</div>
            </div>
            <div className="about-content reveal">
              <span className="eyebrow">● عن المكتب</span>
              <h2>لا تبدأ كل المسائل القانونية من المحكمة،<br /><span className="gold-text">بل تبدأ أحيانًا من فهم ما لديك</span></h2>
              <p>مكتب جاد الرب للمحاماة والاستشارات القانونية مقره أسوان، وتمتد خدماته إلى العملاء في جميع محافظات مصر. نؤمن بأن دور المحامي لا يبدأ عند وقوع النزاع فقط؛ بل يبدأ قبل ذلك، بمساعدة العميل على فهم موقفه وحماية حقوقه ومصالحه قبل أن تتعقد المسألة أو تنتقل إلى المحكمة.</p>
              <p>ولهذا نبدأ من الوقائع والمستندات، ونقرأ ما قد يترتب على القرار قبل اتخاذه، ثم نوضح الخيارات والخطوة المناسبة. هدفنا أن يحصل العميل على رؤية قانونية عملية تساعده على حماية استثماره وموقفه القانوني، لا على مشورة عامة منفصلة عن واقعه.</p>
              <p>وتستند خبرة المكتب منذ عام <strong>2005</strong> إلى ممارسة عملية وكفاءة في التمثيل القضائي أمام مختلف درجات المحاكم، وصولًا إلى محكمة النقض والمحكمة الدستورية العليا.</p>
              <div className="about-why-points">
                <span className="point"><Icon name="check-circle" /> مشورة قانونية وقائية قبل بدء النزاع أو انتقاله إلى المحكمة.</span>
                <span className="point"><Icon name="check-circle" /> قراءة دقيقة للوقائع والمستندات ودعم اتخاذ القرار.</span>
                <span className="point"><Icon name="check-circle" /> حماية بيانات العملاء وعدم الاعتماد على برامج عامة من السوق.</span>
                <span className="point"><Icon name="check-circle" /> خبرة في التمثيل القضائي أمام أعلى درجات المحاكم.</span>
                <span className="point"><Icon name="check-circle" /> سرية مهنية ومتابعة عملية تناسب كل مسألة.</span>
              </div>
              <p className="qayd-note"><Icon name="shield-alt" /> لأن سرية البيانات جزء من العمل القانوني، طورنا نظام <strong>Qayd</strong> لإدارة أعمال المكتب داخليًا، بدل الاعتماد على برامج جاهزة لا نتحكم في بنيتها أو طريقة تعاملها مع البيانات.</p>
              <div className="signature">
                <div><div className="name">الأستاذ محمود عبد الحميد جاد الرب</div><div className="title">المؤسس – المحامي بالنقض والدستورية والإدارية العليا</div></div>
                <Link href="/about" className="btn-outline-gold">تعرف على المكتب</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-gray" aria-label="مجالات الممارسة القانونية">
        <div className="section-inner">
          <div className="section-head reveal"><span className="eyebrow">● مجالات الممارسة</span><h2>تعرّف على تخصصاتنا ومجالات عملنا</h2><p>نبدأ من فهم الوقائع، ثم نحدد المجال القانوني الأقرب إلى احتياجك والخطوة المناسبة للتعامل معه.</p></div>
          <div className="practice-grid">
            <Link href="/specialties" className="practice-link"><div className="practice-card reveal"><div className="icon-wrap"><Icon name="gavel" /></div><h3>المنازعات المدنية</h3><p>العقود، التعويضات، الملكية والإيجارات.</p></div></Link>
            <Link href="/specialties" className="practice-link"><div className="practice-card reveal"><div className="icon-wrap"><Icon name="chart-pie" /></div><h3>المعاملات التجارية</h3><p>الشركات، الشراكات والعقود التجارية.</p></div></Link>
            <Link href="/specialties" className="practice-link"><div className="practice-card reveal"><div className="icon-wrap"><Icon name="building" /></div><h3>الخدمات القانونية للأعمال</h3><p>الهيكلة، الحوكمة وصياغة العقود.</p></div></Link>
            <Link href="/specialties" className="practice-link"><div className="practice-card reveal"><div className="icon-wrap"><Icon name="landmark" /></div><h3>القضاء الإداري</h3><p>القرارات الإدارية والمنازعات الحكومية.</p></div></Link>
            <Link href="/specialties" className="practice-link"><div className="practice-card reveal"><div className="icon-wrap"><Icon name="scale-balanced" /></div><h3>الطعون القانونية</h3><p>الاستئناف والنقض والطعون الدستورية والإدارية العليا.</p></div></Link>
          </div>
          <div className="section-cta"><Link href="/specialties" className="btn-outline-gold">استعراض مجالات الممارسة</Link></div>
        </div>
      </section>

      <section className="section section-light" aria-label="كيف نبدأ معك">
        <div className="section-inner">
          <div className="section-head reveal"><span className="eyebrow">● كيف نبدأ معك</span><h2>ثلاث خطوات واضحة نحو القرار الصحيح</h2><p>لا تحتاج إلى صياغة قانونية أو ملف كامل في البداية؛ يكفي أن تشرح ما حدث وما الذي تريد الوصول إليه.</p></div>
          <div className="process-timeline">
            <div className="process-step reveal"><span className="num">01</span><div className="step-content"><h4>تشرح ما حدث</h4><p>ترسل ملخصًا بسيطًا للمسألة، دون الحاجة إلى معرفة اسم الدعوى أو الإجراء القانوني.</p></div></div>
            <div className="process-step reveal"><span className="num">02</span><div className="step-content"><h4>نفهم الصورة الأولية</h4><p>نراجع المعلومات الأساسية ونوضح ما يلزم من مستندات أو بيانات لفهم موقفك بدقة أكبر.</p></div></div>
            <div className="process-step reveal"><span className="num">03</span><div className="step-content"><h4>نوضح لك الرأي القانوني والخطوة المناسبة</h4><p>نرسم لك الرأي القانوني الأولي ونحدد الخيار الأنسب لحالتك، سواء بمكالمة سريعة أو مراجعة مستندات أو تحديد موعد بالمكتب.</p></div></div>
          </div>
          <p className="process-note"><Icon name="paperclip" /> لا تحتاج إلى رفع مستند في البداية. وإذا كان لديك عقد أو إنذار أو مستند ذو صلة، يمكنك ذكره أو إرفاقه لاحقًا بحسب طبيعة المسألة.</p>
          <div className="section-cta"><Link href="/contact?tab=consult#service-form" className="btn-outline-gold">اعرض مسألتك في استشارة أولية مجانية</Link></div>
        </div>
      </section>

      <section className="section section-gray client-portal-promo" aria-label="متابعة الملف">
        <div className="section-inner section-portal-inner">
          <div><span className="eyebrow">● للعميل الحالي</span><h2>هل لديك ملف لدى المكتب؟</h2><p>تابع آخر التحديثات المتعلقة بملفك باستخدام رقم الهاتف ورمز المتابعة.</p></div>
          <Link href="/client-inquiry" className="btn-outline-gold">متابعة ملفك</Link>
        </div>
      </section>

      <section className="section section-light" aria-label="المقالات القانونية">
        <div className="section-inner">
          <div className="section-head reveal"><span className="eyebrow">● المقالات القانونية</span><h2>المقالات القانونية والرأي المهني</h2><p>دراسات قانونية مبسّطة وأخبار تشريعية برؤية المكتب.</p></div>
          <div className="blog-grid">{latestArticles.length > 0 ? latestArticles.map((article) => <ArticleCard key={article.slug} article={article} />) : <div className="col-span-full text-center text-charcoal/50 py-10">لا توجد مقالات حالياً.</div>}</div>
          <div className="section-cta"><Link href="/news-archive" className="btn-outline-gold">تصفح المقالات القانونية</Link></div>
        </div>
      </section>

      <section className="section section-gray" aria-label="أخبار المكتب">
        <div className="section-inner">
          <div className="section-head reveal"><span className="eyebrow">● من أخبار المكتب</span><h2>مستجدات من الممارسة القانونية</h2><p>أخبار ومشاركات وتطورات من عمل المكتب ومجاله القانوني.</p></div>
          <div className="experience-grid">{latestNews.length > 0 ? latestNews.map((item) => <NewsCard key={item.slug} news={item} />) : <div className="col-span-full text-center text-charcoal/50 py-10">لا توجد أخبار حالياً.</div>}</div>
          <div className="section-cta"><Link href="/news-archive" className="btn-outline-gold">جميع المقالات والأخبار القانونية</Link></div>
        </div>
      </section>

      <section className="map-section" aria-label="موقع المكتب">
        <div className="map-container"><iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1819.3414902100868!2d32.8988582!3d24.0886561!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjTCsDA1JzE5LjIiTiAzMsKwNTMnNTUuOSJF!5e0!3m2!1sar!2seg!4v1700000000000!5m2!1sar!2seg" allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-cross-origin" title="موقع مكتب جاد الرب للمحاماة في أسوان"></iframe></div>
        <div className="map-address"><Icon name="map-marker-alt" /> شارع كسر الحجر، المتفرع من شارع كورنيش النيل، أمام مجمع المحاكم – أسوان، مصر</div>
      </section>

      <section className="cta-section" aria-label="ابدأ الخطوة الأولى">
        <div className="section-inner reveal">
          <span className="eyebrow">● الخطوة الأولى</span>
          <h2>الخطوة الأولى لا تحتاج إلى تعقيد أو تأخير</h2>
          <p>أرسل ملخصًا لما حدث، وابدأ استشارة أولية مجانية دون التزام. فالخطوة المبكرة قد تساعدك على فهم موقفك قبل أن تضيق الخيارات.</p>
          <div className="cta-actions">
            <Link href="/contact?tab=consult#service-form" className="btn-gold">ابدأ الاستشارة المجانية</Link>
            <a href="https://wa.me/201101076000" target="_blank" rel="noopener noreferrer" className="btn-outline-gold">تحدث معنا عبر واتساب</a>
          </div>
          <Link href="/client-inquiry" className="cta-secondary-link">عميل حالي؟ متابعة ملفك</Link>
        </div>
      </section>
    </Layout>
  );
}

export async function getStaticProps() {
  const articles = await getAllArticles();
  const news = await getAllNews();
  const processedArticles = articles.map((a) => ({ ...a, date: a.date ? new Date(a.date).toISOString() : null }));
  const processedNews = news.map((n) => ({ ...n, date: n.date ? new Date(n.date).toISOString() : null }));
  return { props: { articles: processedArticles, news: processedNews }, revalidate: 60 };
}
