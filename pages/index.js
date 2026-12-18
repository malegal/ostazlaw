import Layout from '../components/Layout';
import Link from 'next/link';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { getAllArticles, getAllNews } from '../lib/github';
import { getGoogleReviews } from '../lib/google-reviews';
import ArticleCard from '../components/ArticleCard';
import NewsCard from '../components/NewsCard';
import Icon from '../components/Icon';
import {
  SITE_URL,
  SITE_NAME,
  OG_IMAGE,
  ORGANIZATION_SCHEMA,
  FOUNDER_SCHEMA,
  WEBSITE_SCHEMA,
} from '../lib/seo';

// لا يُعرض قسم التقييمات إلا بعد وصول عدد التقييمات الموثقة إلى هذا الحد (غيّره عند الحاجة).
const MIN_REVIEWS_TO_SHOW = 2;

export default function Home({ articles, news, googleReviews }) {
  const [portraitColorized, setPortraitColorized] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setPortraitColorized(true), 250);
    return () => clearTimeout(timer);
  }, []);
  const latestArticles = articles && articles.length > 0 ? articles.slice(0, 3) : [];
  const latestNews = news && news.length > 0 ? news.slice(0, 3) : [];
  const yearsExp = Math.max(20, new Date().getFullYear() - 2005);

  return (
    <Layout>
      <Head>
        <title>محامي في أسوان | مكتب جاد الرب للمحاماة – محمود عبد الحميد</title>
        <meta name="description" content="محامي في أسوان بخبرة مهنية منذ 2005. مكتب جاد الرب للمحاماة بإدارة الأستاذ محمود عبد الحميد جاد الرب، المحامي بالنقض والدستورية والإدارية العليا. احجز استشارتك القانونية الأولية في أسوان ومختلف محافظات مصر." />
        <link rel="canonical" href={`${SITE_URL}/`} />
        <link rel="preload" as="image" href="/hero-legal-aswan.webp" type="image/webp" />
        <meta property="og:title" content="محامي في أسوان | مكتب جاد الرب للمحاماة – محمود عبد الحميد" />
        <meta
          property="og:description"
          content="محامي في أسوان بخبرة مهنية منذ 2005. مكتب جاد الرب للمحاماة بإدارة الأستاذ محمود عبد الحميد جاد الرب، المحامي بالنقض والدستورية والإدارية العليا. احجز استشارتك القانونية الأولية في أسوان ومختلف محافظات مصر."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="ar_EG" />
        <meta property="og:site_name" content={SITE_NAME} />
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
                  '@type': 'WebPage',
                  '@id': `${SITE_URL}/#webpage`,
                  url: `${SITE_URL}/`,
                  name: 'محامي في أسوان | مكتب جاد الرب للمحاماة – محمود عبد الحميد',
                  description: 'استشارة قانونية أولية وخدمات قانونية للأفراد والشركات والمستثمرين في أسوان ومختلف محافظات مصر.',
                  isPartOf: { '@id': `${SITE_URL}/#website` },
                  about: { '@id': `${SITE_URL}/#organization` },
                  primaryImageOfPage: {
                    '@type': 'ImageObject',
                    url: `${SITE_URL}/mahmoud-abdel-hamid-lawyer-portrait.webp`,
                    caption: 'الأستاذ محمود عبد الحميد جاد الرب – المحامي بالنقض والدستورية والإدارية العليا',
                  },
                },
                {
                  '@type': 'BreadcrumbList',
                  '@id': `${SITE_URL}/#breadcrumb`,
                  itemListElement: [{ '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE_URL}/` }],
                },
                WEBSITE_SCHEMA,
                {
                  '@type': 'FAQPage',
                  '@id': `${SITE_URL}/#faq-segments`,
                  mainEntity: [
                    {
                      '@type': 'Question',
                      name: 'هل يمكنني أن أستشيرك في عقد أو مشكلة تخصني أنا؟',
                      acceptedAnswer: {
                        '@type': 'Answer',
                        text: 'نعم. نشرح لك موقفك في العقود والملكية والإيجارات والمطالبات، ونقول لك ما لك وما عليك قبل أي خطوة.',
                      },
                    },
                    {
                      '@type': 'Question',
                      name: 'هل يخدم المكتب شركتي أو منشأتي؟',
                      acceptedAnswer: {
                        '@type': 'Answer',
                        text: 'نعم. نراجع عقودك وشراكاتك ونحل ما ينشأ من نزاعات تجارية، ونكون قريبين منك كمستشار قانوني متى احتجت.',
                      },
                    },
                    {
                      '@type': 'Question',
                      name: 'أنا مستثمر، هل أستشيركم قبل أن ألتزم بصفقة؟',
                      acceptedAnswer: {
                        '@type': 'Answer',
                        text: 'بالتأكيد، وهذا أفضل وقت. نفحص الاتفاقات وعقود الشراكة ونقيّم المخاطر قبل أن تضع أموالك.',
                      },
                    },
                  ],
                },
              ],
            }),
          }}
        />
      </Head>

      {/* 1) الواجهة الموحدة تحت الهيدر: الترحيب بجانب الصورة الشخصية مباشرة */}
      <section className="hero-client-welcome" aria-label="الترحيب والتعريف">
        <div className="hero-bg">
          <div className="glow"></div>
          <div className="glow-2"></div>
        </div>
        <div className="welcome-hero-inner">
          <div className="welcome-hero-grid">
            <div className="welcome-hero-copy">
              <h1 className="welcome-hero-title">
                مسألتك القانونية <span className="gold-text">لا تحتاج أن تواجهها وحدك</span>
              </h1>
              <p className="welcome-hero-lead">أهلاً بك. نعرف أنك لم تصل إلى هنا بلا سبب.</p>
              <p className="welcome-hero-body">
                ربما لديك عقد لا تطمئن لبنوده، أو عقار تريد حماية ملكيته، أو خلاف بدأ يستنزف وقتك وأعصابك. أياً كان السبب، لست مضطراً أن تحمل القلق وحدك أو تفهم القانون وحدك.
              </p>
              <p className="welcome-hero-body">
                نبدأ بأن نسمعك. ثم نفحص ما لديك من مستندات، ونشرح لك موقفك والخيارات المطروحة أمامك بلغة واضحة، ونحدد معاً الخطوة التالية. لا تحتاج إلى صياغة قانونية ولا إلى ملف مكتمل؛ يكفي أن تحكي لنا ما حدث.
              </p>

              <div className="welcome-lawyer-sig">
                <strong>الأستاذ محمود عبد الحميد جاد الرب</strong>
                <span>المحامي بالنقض والدستورية والإدارية العليا</span>
              </div>

              <blockquote className="welcome-quote">
                «المسألة القانونية لا تبدأ دائماً في المحكمة؛ كثيراً ما تبدأ بأن تفهم ما بين يديك.»
              </blockquote>

              <div className="welcome-cta-group">
                <Link href="/contact?tab=consult#service-form" className="btn-gold">
                  احكِ لنا ما حدث — استشارة قانونية أولية
                </Link>
                <Link href="/specialties" className="btn-outline-gold">
                  استكشف التخصصات القانونية
                </Link>
              </div>
              <div className="welcome-track-link-wrap">
                <Link href="/client-inquiry" className="welcome-track-link">
                  لديك ملف عندنا؟ ادخل إلى بوابة العميل <Icon name="arrow-left" />
                </Link>
              </div>
            </div>

            <div className="welcome-hero-portrait">
              <div className="portrait-frame">
                <Image
                  src="/mahmoud-abdel-hamid-lawyer-cutout.webp"
                  alt="الأستاذ محمود عبد الحميد جاد الرب – المحامي بالنقض والدستورية والإدارية العليا"
                  width={480}
                  height={640}
                  sizes="(max-width: 768px) 280px, 410px"
                  priority
                  loading="eager" fetchPriority="high" className={`portrait-img ${portraitColorized ? 'is-colorized' : ''}`}
                />
              </div>
              <div className="portrait-badge">خبرة مهنية منذ 2005</div>
            </div>
          </div>

          <ul className="welcome-trust-bar" aria-label="ما نلتزم به معك">
            <li>
              <Icon name="check-circle" /> أكثر من {yearsExp} عاماً من العمل بجانب الأفراد والشركات في أسوان وبقية المحافظات
            </li>
            <li>
              <Icon name="lock" /> سرية تامة لكل ما تقوله لنا وتسلّمه إلينا
            </li>
            <li>
              <Icon name="comments" /> لغة واضحة بلا تعقيد ولا مصطلحات غامضة
            </li>
            <li>
              <Icon name="scale-balanced" /> تعرف الخيارات والمخاطر قبل أن تقرر
            </li>
          </ul>
        </div>
      </section>

      {/* 2) بطاقات الفئات: أين يقلقك الأمر؟ */}
      <section className="section client-segments-section" aria-label="خدماتنا حسب احتياجك">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">● خدماتنا القانونية</span>
            <h2>أين يقلقك الأمر؟ نبدأ من هناك</h2>
            <p>اختر ما يشبه موقفك، وستعرف كيف نقف معك.</p>
          </div>
          <div className="client-segments-grid">
            <Link href="/sectors/individuals" className="client-segment-card client-segment-individuals reveal">
              <div className="client-segment-image" role="img" aria-label="الاستشارات القانونية للأفراد والأسر"></div>
              <div className="client-segment-body">
                <span className="client-segment-kicker">للأفراد والأسر</span>
                <h3>عقدك، وبيتك، وحقك: لا تقرّر في غموض</h3>
                <p>تخشى توقيع عقد لا تفهم كل ما فيه؟ أم تريد حماية شقتك أو أرضك؟ أم تبحث عن حق ضاع أو ضرر وقع؟ نقرأ المستند معك، ونشرح لك ما لك وما عليك قبل أي خطوة.</p>
                <ul>
                  <li>عقد أمامك ولا تطمئن له؟ نراجعه معك قبل التوقيع</li>
                  <li>شقة أو أرض أو إيجار: نحمي ملكيتك وحقك فيها</li>
                  <li>ضرر وقع أو حق تأخر: نبحث معك طريق التعويض أو الاسترداد</li>
                </ul>
                <span className="btn-outline-gold">
                  اعرف أكثر <span aria-hidden="true">←</span>
                </span>
              </div>
            </Link>

            <Link href="/sectors/business" className="client-segment-card client-segment-business reveal">
              <div className="client-segment-image" role="img" aria-label="الخدمات القانونية للشركات والمنشآت"></div>
              <div className="client-segment-body">
                <span className="client-segment-kicker">للشركات والمنشآت</span>
                <h3>قراراتك التجارية على أرض ثابتة</h3>
                <p>عقود لا تترك ثغرات، وشراكات واضحة الحقوق، ومستشار قانوني قريب منك كلما احتجت إليه، حتى تركّز أنت على عملك.</p>
                <ul>
                  <li>عقودك التجارية تُقرأ وتُصاغ بما يحمي مصلحتك</li>
                  <li>شراكاتك تُنظَّم قبل أن تتحول إلى خلاف</li>
                  <li>رأي قانوني متاح عند كل قرار مهم</li>
                </ul>
                <span className="btn-outline-gold">
                  اعرف أكثر <span aria-hidden="true">←</span>
                </span>
              </div>
            </Link>

            <Link href="/sectors/investors" className="client-segment-card client-segment-entrepreneurs reveal">
              <div className="client-segment-image" role="img" aria-label="الاستشارات القانونية للمستثمرين ورجال الأعمال"></div>
              <div className="client-segment-body">
                <span className="client-segment-kicker">للمستثمرين ورجال الأعمال</span>
                <h3>اعرف المخاطر قبل أن تضع أموالك</h3>
                <p>قبل الاتفاق أو الشراكة أو شراء مشروع، نفحص الوضع القانوني ونُريك أين تقف وأين تحذر، لتقرر وأنت مطمئن.</p>
                <ul>
                  <li>اتفاقياتك وعقود الشراكة تُراجع قبل التوقيع</li>
                  <li>المشروع يُفحص قانونياً قبل أن تلتزم</li>
                  <li>المخاطر تُشرح لك بوضوح لا بلغة المختصين فقط</li>
                </ul>
                <span className="btn-outline-gold">
                  اعرف أكثر <span aria-hidden="true">←</span>
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 3) مجالات الممارسة: ما الذي يحتاج إلى حل عندك؟ */}
      <section className="section section-gray" aria-label="ما الذي يحتاج إلى حل عندك؟">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">● مجالات الممارسة</span>
            <h2>ما الذي يحتاج إلى حل عندك؟</h2>
            <p>لا تقلق من التصنيف. احكِ لنا ما حدث، ونحدد نحن المجال القانوني المناسب.</p>
          </div>
          <div className="practice-grid">
            <Link href="/specialties/contracts-civil" className="practice-link">
              <div className="practice-card reveal">
                <div className="icon-wrap"><Icon name="gavel" /></div>
                <h3>المنازعات المدنية</h3>
                <p>خلاف على عقد أو ملكية أو إيجار أو تعويض.</p>
              </div>
            </Link>
            <Link href="/specialties/business-commercial" className="practice-link">
              <div className="practice-card reveal">
                <div className="icon-wrap"><Icon name="chart-pie" /></div>
                <h3>المعاملات التجارية</h3>
                <p>شراكة أو صفقة أو عقد تجاري تريد تأمينه.</p>
              </div>
            </Link>
            <Link href="/sectors/business" className="practice-link">
              <div className="practice-card reveal">
                <div className="icon-wrap"><Icon name="building" /></div>
                <h3>الخدمات القانونية للأعمال</h3>
                <p>مشروع أو شركة تريد أن تقف على أساس قانوني سليم.</p>
              </div>
            </Link>
            <Link href="/specialties/administrative" className="practice-link">
              <div className="practice-card reveal">
                <div className="icon-wrap"><Icon name="landmark" /></div>
                <h3>القضاء الإداري والمنازعات الحكومية</h3>
                <p>قرار حكومي أضرّ بك وتريد الطعن فيه.</p>
              </div>
            </Link>
            <Link href="/specialties/appeals" className="practice-link">
              <div className="practice-card reveal">
                <div className="icon-wrap"><Icon name="scale-balanced" /></div>
                <h3>الطعون القانونية</h3>
                <p>حكم صدر ضدك وتريد معرفة فرص الطعن.</p>
              </div>
            </Link>
          </div>
          <div className="section-cta">
            <Link href="/specialties" className="btn-outline-gold">استعراض كافة التخصصات القانونية</Link>
          </div>
        </div>
      </section>

      {/* 3.5) نماذج من مسائل توليناها */}
      <section className="section section-light case-examples-section" aria-label="نماذج من مسائل توليناها">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">● من واقع الممارسة</span>
            <h2>نماذج من مسائل توليناها</h2>
            <p>بسرية تامة ودون ذكر أي بيانات تعريفية — هكذا نحول القلق القانوني إلى مسار عملي واضح.</p>
          </div>
          <div className="case-examples-grid">
            <article className="case-example-card reveal">
              <span className="case-example-tag">منازعات عقارية ونقض</span>
              <h3>استرداد عقار مؤجّر في موقع حيوي بأسوان</h3>
              <p><strong>الموقف:</strong> عقار تجاري مؤجّر لإحدى الشركات منذ سبعينيات القرن العشرين بقيمة سوقية كبيرة، وأراد الورثة إنهاء العلاقة الإيجارية واسترداد الحيازة.</p>
              <p><strong>ما فعلناه:</strong> تولينا النزاع عبر كافة درجات التقاضي حتى تأيّد الحكم لصالح موكلينا أمام محكمة النقض.</p>
            </article>

            <article className="case-example-card reveal">
              <span className="case-example-tag">أحوال شخصية وجنائي</span>
              <h3>حماية حق في الميراث وملاحقة شهادة الزور</h3>
              <p><strong>الموقف:</strong> استصدر عميل إعلام وراثة شرعيًا للمطالبة بحقه في تركة جدته، فطعن أقاربه عليه واستعانوا بشاهدي زور.</p>
              <p><strong>ما فعلناه:</strong> أثبتنا صحة موقف موكلنا، ثم تتبّعنا شاهدي الزور جنائيًا حتى صدر حكم بحبسهما سنة لكل منهما.</p>
            </article>

            <article className="case-example-card reveal">
              <span className="case-example-tag">قضاء إداري وعمالي</span>
              <h3>إلغاء قرارات نقل تعسفي وتعويض موكل</h3>
              <p><strong>الموقف:</strong> واجه عميل سلسلة قرارات تعسفية من جهة عمله شملت النقل التعسفي والخصم من الراتب.</p>
              <p><strong>ما فعلناه:</strong> باشرنا الدعوى وألغينا القرارات التعسفية، وحصلنا لموكلنا على التعويض المستحق عن الأضرار التي لحقت به.</p>
            </article>

            <article className="case-example-card reveal">
              <span className="case-example-tag">معاملات تجارية وشركات</span>
              <h3>استرداد مستحقات شركة وتعويضها عن إخلال تعاقدي</h3>
              <p><strong>الموقف:</strong> تعاقدت شركة على استئجار معدات من مقاول، وبعد سداد المقابل المالي امتنع عن تسليم المعدات.</p>
              <p><strong>ما فعلناه:</strong> تولينا الدعوى التجارية وأثبتنا الإخلال التعاقدي حتى صدر حكم باسترداد المبالغ المدفوعة وتعويض الشركة.</p>
            </article>
          </div>
          <p className="case-examples-note">النماذج أعلاه مسائل حقيقية باشرها المكتب دون ذكر أي بيانات شخصية حفظًا للسرية، ولكل قضية وقائعها وظروفها المستقلة.</p>
        </div>
      </section>

      {/* 4) الخطوات الثلاث */}
      <section className="section section-light" aria-label="كيف تبدأ معنا">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">● كيف تبدأ</span>
            <h2>ثلاث خطوات بسيطة، وأنت تعرف موقفك</h2>
            <p>لا تحتاج إلى صياغة قانونية ولا إلى ملف كامل. يكفي أن تحكي ما حدث.</p>
          </div>
          <div className="process-timeline">
            <div className="process-step reveal">
              <span className="num">01</span>
              <div className="step-content">
                <h4>احكِ لنا ما حدث</h4>
                <p>بكلماتك أنت، في رسالة قصيرة. لا تحتاج أن تعرف اسم الدعوى أو الإجراء.</p>
              </div>
            </div>
            <div className="process-step reveal">
              <span className="num">02</span>
              <div className="step-content">
                <h4>نفهم ونراجع</h4>
                <p>نسألك فقط عما نحتاجه، ونطلب المستندات المهمة وحدها.</p>
              </div>
            </div>
            <div className="process-step reveal">
              <span className="num">03</span>
              <div className="step-content">
                <h4>تعرف موقفك وخطوتك التالية</h4>
                <p>رأي أولي واضح، وخيارات أمامك، وتقرر أنت بعد أن ترى الصورة كاملة.</p>
              </div>
            </div>
          </div>
          <p className="process-note">
            <Icon name="paperclip" /> لا تحتاج إلى رفع مستند في البداية. وإذا كان لديك عقد أو إنذار أو مستند ذو صلة، يمكنك ذكره أو إرفاقه لاحقًا بحسب طبيعة المسألة.
          </p>
          <div className="section-cta">
            <Link href="/contact?tab=consult#service-form" className="btn-outline-gold">
              ابدأ استشارتك القانونية الأولية
            </Link>
          </div>
        </div>
      </section>

      {/* 5) تقييمات العملاء من Google Maps (تظهر تلقائيًا فقط عند توفر تقييمات حقيقية) */}
      {googleReviews && googleReviews.userRatingCount >= MIN_REVIEWS_TO_SHOW && googleReviews.reviews.length > 0 && (
        <section className="section section-gray google-reviews-section" aria-label="تقييمات العملاء">
          <div className="section-inner">
            <div className="section-head reveal">
              <span className="eyebrow">● تقييمات خرائط جوجل</span>
              <h2>تقييم العملاء على خرائط جوجل</h2>
              <p>
                <span style={{ color: '#d49b27', fontSize: '1.15rem', marginInlineEnd: '0.4rem' }} aria-hidden="true">★★★★★</span>
                <strong>{Number(googleReviews.rating).toFixed(1)} / 5</strong>{' '}
                ({googleReviews.userRatingCount === 1
                  ? 'تقييم موثق على خرائط جوجل'
                  : `${googleReviews.userRatingCount} تقييمات موثقة على خرائط جوجل`})
              </p>
            </div>
            {googleReviews.reviews.length > 0 && (
              <div className="reviews-grid">
                {googleReviews.reviews.map((rev, i) => (
                  <article key={i} className="review-card reveal">
                    <div className="review-stars" aria-label={`${rev.rating} من 5 نجوم`}>
                      {'★'.repeat(Math.round(rev.rating))}
                    </div>
                    <p className="review-text">«{rev.text}»</p>
                    <div className="review-meta">
                      <strong>{rev.author}</strong>
                      {rev.relativeTime && <span>{rev.relativeTime}</span>}
                    </div>
                  </article>
                ))}
              </div>
            )}
            <div className="section-cta">
              <a
                href={googleReviews.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-gold"
              >
                شاهد التقييم أو أضف تقييمك على خرائط جوجل
              </a>
            </div>
          </div>
        </section>
      )}

      {/* 6) بوابة متابعة العملاء */}
      <section className="section section-gray client-portal-promo" aria-label="متابعة الملف">
        <div className="section-inner section-portal-inner">
          <div>
            <span className="eyebrow">● للعميل الحالي</span>
            <h2>هل لديك ملف لدى المكتب؟</h2>
            <p>تابع آخر التحديثات المتعلقة بملفك باستخدام رقم الهاتف ورمز المتابعة.</p>
          </div>
          <Link href="/client-inquiry" className="btn-outline-gold">متابعة ملفك</Link>
        </div>
      </section>

      {/* 7) المقالات القانونية */}
      <section className="section section-light" aria-label="المقالات القانونية">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">● المقالات القانونية</span>
            <h2>المقالات القانونية والرأي المهني</h2>
            <p>دراسات قانونية مبسّطة وأخبار تشريعية برؤية المكتب.</p>
          </div>
          <div className="blog-grid">
            {latestArticles.length > 0 ? (
              latestArticles.map((article) => <ArticleCard key={article.slug} article={article} />)
            ) : (
              <div className="col-span-full text-center text-charcoal/50 py-10">لا توجد مقالات حالياً.</div>
            )}
          </div>
          <div className="section-cta">
            <Link href="/articles" className="btn-outline-gold">تصفح المقالات القانونية</Link>
          </div>
        </div>
      </section>

      {/* 8) أخبار وتحديثات */}
      <section className="section section-gray" aria-label="أخبار المكتب">
        <div className="section-inner">
          <div className="section-head reveal">
            <span className="eyebrow">● مستجدات وتشريعات</span>
            <h2>مستجدات من الممارسة القانونية</h2>
            <p>أخبار ومشاركات وتطورات تشريعية بتعليق المكتب.</p>
          </div>
          <div className="experience-grid">
            {latestNews.length > 0 ? (
              latestNews.map((item) => <NewsCard key={item.slug} news={item} />)
            ) : (
              <div className="col-span-full text-center text-charcoal/50 py-10">لا توجد أخبار حالياً.</div>
            )}
          </div>
          <div className="section-cta">
            <Link href="/articles" className="btn-outline-gold">جميع المقالات والأخبار القانونية</Link>
          </div>
        </div>
      </section>

      {/* 9) الخريطة */}
      <section className="map-section" aria-label="موقع المكتب">
        <div className="map-container">
          <iframe
            src="https://maps.google.com/maps?cid=12356417319018489130&hl=ar&z=17&output=embed"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-cross-origin"
            title="موقع مكتب جاد الرب للمحاماة في أسوان"
          ></iframe>
        </div>
        <div className="map-address">
          <Icon name="map-marker-alt" /> شارع كسر الحجر (شارع الدكتور محمد ياسين عليان)، المتفرع من شارع كورنيش النيل، أمام مجمع المحاكم – أسوان، مصر
        </div>
      </section>

      {/* 10) الدعوة الختامية */}
      <section className="cta-section" aria-label="ابدأ الخطوة الأولى">
        <div className="section-inner reveal">
          <span className="eyebrow">● الخطوة الأولى</span>
          <h2>الخطوة الأولى لا تحتاج إلى تعقيد</h2>
          <p>احكِ لنا ما حدث، ولن نطلب منك التزاماً. فكلما فهمت موقفك مبكراً، كانت خياراتك أوسع.</p>
          <div className="cta-actions">
            <Link href="/contact?tab=consult#service-form" className="btn-gold">ابدأ استشارتك القانونية الأولية</Link>
            <a href="tel:+201101076000" className="btn-outline-gold">
              <Icon name="phone-alt" /> اتصال هاتفي بالمكتب
            </a>
          </div>
          <Link href="/client-inquiry" className="cta-secondary-link">لديك ملف عندنا؟ بوابة العميل</Link>
        </div>
      </section>

      <style jsx>{`
        .hero-client-welcome {
          position: relative;
          background: linear-gradient(135deg, rgba(11, 17, 27, 0.84) 0%, rgba(16, 42, 67, 0.78) 58%, rgba(11, 21, 35, 0.86) 100%), url('/hero-legal-aswan.webp') center/cover no-repeat;
          color: #fff;
          padding: 120px 2rem 3.5rem;
          overflow: hidden;
        }
        .welcome-hero-inner {
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
          z-index: 2;
        }
        .welcome-hero-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.85fr;
          gap: 3rem;
          align-items: center;
        }
        .welcome-hero-title {
          font-family: var(--font-serif);
          font-size: clamp(2rem, 3.6vw, 3.1rem);
          font-weight: 900;
          line-height: 1.2;
          margin: 0 0 1.15rem;
          color: #fff;
        }
        .welcome-hero-title .gold-text {
          color: var(--matte-gold);
        }
        .welcome-hero-lead {
          font-size: 1.12rem;
          font-weight: 800;
          color: #f3dfb9;
          margin: 0 0 0.65rem;
        }
        .welcome-hero-body {
          color: rgba(255, 255, 255, 0.88);
          font-size: 0.98rem;
          line-height: 1.9;
          margin: 0 0 0.85rem;
        }
        .welcome-lawyer-sig {
          margin: 1rem 0;
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
        }
        .welcome-lawyer-sig strong {
          color: #fff;
          font-size: 1rem;
        }
        .welcome-lawyer-sig span {
          color: var(--matte-gold);
          font-size: 0.85rem;
          font-weight: 700;
        }
        .welcome-quote {
          margin: 1rem 0 1.4rem;
          padding: 0.85rem 1.15rem;
          border-right: 3px solid var(--matte-gold);
          background: rgba(176, 141, 87, 0.1);
          border-radius: 8px;
          color: rgba(255, 255, 255, 0.94);
          font-weight: 700;
          font-size: 0.96rem;
          line-height: 1.75;
        }
        .welcome-cta-group {
          display: flex;
          flex-wrap: wrap;
          gap: 0.9rem;
          align-items: center;
        }
        .welcome-cta-group :global(a) {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
        }
        .welcome-track-link-wrap {
          margin-top: 0.9rem;
        }
        .welcome-track-link {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.85rem;
          font-weight: 700;
          text-decoration: underline;
          text-underline-offset: 4px;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }
        .welcome-track-link:hover {
          color: var(--matte-gold);
        }
        .welcome-hero-portrait {
          position: relative;
          max-width: 410px;
          width: 100%;
          margin-inline: auto;
        }
        .portrait-frame {
          aspect-ratio: 3 / 4;
          border-radius: 0;
          overflow: visible;
          border: none;
          box-shadow: none;
          background: transparent;
        }
        .portrait-frame :global(img) {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center bottom;
          display: block;
          filter: contrast(1.02) drop-shadow(0 18px 34px rgba(0, 0, 0, 0.55));
        }
        .portrait-frame :global(img.is-colorized) {
          filter: contrast(1.02) drop-shadow(0 18px 34px rgba(0, 0, 0, 0.55));
        }
        .portrait-badge {
          position: absolute;
          bottom: 0.75rem;
          right: 0.75rem;
          background: var(--matte-gold);
          color: #111;
          padding: 0.55rem 1.2rem;
          border-radius: 8px;
          font-weight: 900;
          font-size: 0.78rem;
          box-shadow: 0 6px 20px rgba(176, 141, 87, 0.3);
        }
        .welcome-trust-bar {
          list-style: none;
          margin: 2.5rem 0 0;
          padding: 1.15rem 0 0;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 0.85rem 1.25rem;
        }
        .welcome-trust-bar li {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          color: rgba(255, 255, 255, 0.84);
          font-size: 0.82rem;
          font-weight: 600;
          line-height: 1.6;
        }
        .welcome-trust-bar :global(.icon-svg) {
          color: var(--matte-gold);
          margin-top: 0.2rem;
          flex-shrink: 0;
        }
        .case-examples-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.5rem;
          margin-top: 1.5rem;
        }
        .case-example-card {
          background: var(--pure-white);
          border: 1px solid rgba(176, 141, 87, 0.22);
          border-right: 4px solid var(--matte-gold);
          border-radius: 14px;
          padding: 1.6rem 1.5rem;
          box-shadow: 0 6px 22px rgba(8, 20, 38, 0.05);
        }
        .case-example-tag {
          display: inline-block;
          background: rgba(176, 141, 87, 0.14);
          color: #8A6A3A;
          padding: 0.2rem 0.75rem;
          border-radius: 999px;
          font-size: 0.74rem;
          font-weight: 800;
          margin-bottom: 0.7rem;
        }
        .case-example-card h3 {
          margin: 0 0 0.75rem;
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--very-dark-navy);
        }
        .case-example-card p {
          margin: 0 0 0.55rem;
          color: var(--charcoal);
          font-size: 0.9rem;
          line-height: 1.8;
        }
        .case-example-card p:last-child {
          margin-bottom: 0;
        }
        .case-examples-note {
          text-align: center;
          margin: 1.5rem auto 0;
          max-width: 720px;
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-weight: 600;
        }
        @media (max-width: 820px) {
          .case-examples-grid {
            grid-template-columns: 1fr;
          }
        }
        .reviews-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-top: 1.5rem;
        }
        .review-card {
          background: var(--pure-white);
          border: 1px solid rgba(176, 141, 87, 0.2);
          border-radius: 14px;
          padding: 1.5rem;
          box-shadow: 0 4px 18px rgba(8, 20, 38, 0.05);
        }
        .review-stars {
          color: #d49b27;
          font-size: 1rem;
          margin-bottom: 0.6rem;
        }
        .review-text {
          color: var(--charcoal);
          font-size: 0.9rem;
          line-height: 1.8;
          margin: 0 0 1rem;
        }
        .review-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          color: var(--text-secondary);
        }
        @media (max-width: 900px) {
          .hero-client-welcome {
            padding: 100px 1.25rem 2.75rem;
          }
          .welcome-hero-grid {
            grid-template-columns: 1fr;
            gap: 2.2rem;
          }
          .welcome-hero-copy {
            display: flex;
            flex-direction: column;
          }
          .welcome-hero-title {
            order: 1;
          }
          .welcome-hero-lead {
            order: 2;
            margin-bottom: 1.15rem;
          }
          .welcome-cta-group {
            order: 3;
            margin: 0.25rem 0 0.75rem;
          }
          .welcome-track-link-wrap {
            order: 4;
            margin-bottom: 1.5rem;
          }
          .welcome-hero-body {
            order: 5;
          }
          .welcome-lawyer-sig {
            order: 6;
          }
          .welcome-quote {
            order: 7;
          }
          .welcome-hero-portrait {
            max-width: 280px;
            margin: 0 auto;
          }
        }
      `}</style>
    </Layout>
  );
}

export async function getStaticProps() {
  const [articles, news, googleReviews] = await Promise.all([
    getAllArticles(),
    getAllNews(),
    getGoogleReviews(),
  ]);
  const processedArticles = articles.map((a) => ({ ...a, date: a.date ? new Date(a.date).toISOString() : null }));
  const processedNews = news.map((n) => ({ ...n, date: n.date ? new Date(n.date).toISOString() : null }));
  return { props: { articles: processedArticles, news: processedNews, googleReviews }, revalidate: 14400 };
}
