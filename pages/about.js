import Layout from '../components/Layout';
import Link from 'next/link';
import Head from 'next/head';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import Icon from '../components/Icon';
import { SITE_URL, OG_IMAGE, ORGANIZATION_SCHEMA, FOUNDER_SCHEMA, WEBSITE_SCHEMA } from '../lib/seo';

export default function About() {
  const leadershipImageRef = useRef(null);
  const yearsExp = Math.max(20, new Date().getFullYear() - 2005);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (leadershipImageRef.current) {
        leadershipImageRef.current.classList.add('colorized');
      }
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Layout>
      <Head>
        <title>مكتب جاد الرب للمحاماة في أسوان | خبرة منذ 2005</title>
        <meta
          name="description"
          content="تعرّف على مكتب جاد الرب للمحاماة في أسوان، الذي يديره الأستاذ محمود عبد الحميد جاد الرب، ومنهجه في دراسة الملفات والاستشارات والتمثيل القضائي منذ 2005."
        />
        <link rel="canonical" href={`${SITE_URL}/about`} />
        <meta property="og:title" content="مكتب جاد الرب للمحاماة في أسوان | خبرة منذ 2005" />
        <meta property="og:description" content="نصغي إليك أولاً ثم نشرح لك موقفك بوضوح، بخبرة تمتد منذ 2005." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${SITE_URL}/about`} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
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
                  '@type': 'AboutPage',
                  '@id': `${SITE_URL}/about#webpage`,
                  url: `${SITE_URL}/about`,
                  name: 'مكتبنا القانوني في أسوان',
                  isPartOf: { '@id': `${SITE_URL}/#website` },
                  about: { '@id': `${SITE_URL}/#organization` },
                  primaryImageOfPage: {
                    '@type': 'ImageObject',
                    url: `${SITE_URL}/mahmoud-abdel-hamid-lawyer-portrait.webp`,
                    caption: 'الأستاذ محمود عبد الحميد جاد الرب – المحامي بالنقض والدستورية والإدارية العليا',
                  },
                },
                WEBSITE_SCHEMA,
              ],
            }),
          }}
        />
      </Head>

      {/* أعلى الصفحة */}
      <section className="hero-about" aria-label="مكتبنا القانوني في أسوان">
        <div className="hero-glow"></div>
        <div className="hero-glow-2"></div>
        <div className="hero-inner">
          <div className="hero-title-wrap reveal">
            <span className="en-tag">YOUR LEGAL PARTNER IN ASWAN</span>
            <h1><span className="gold-text">مكتبنا القانوني في أسوان</span></h1>
            <p className="hero-lead">
              أكثر من {yearsExp} عاماً بجانب الأفراد والشركات والمستثمرين، نصغي إليك أولاً ثم نشرح لك موقفك القانوني بوضوح.
            </p>
            <div className="cta-wrap">
              <Link href="/contact?tab=consult#service-form" className="btn-gold">احكِ لنا ما حدث — استشارة قانونية أولية</Link>
              <Link href="/specialties" className="btn-outline-white">استكشف التخصصات القانونية</Link>
            </div>
          </div>
        </div>
      </section>

      {/* قسم المقر ومجمع المحاكم */}
      <section className="about-definition" aria-label="مقر المكتب أمام مجمع محاكم أسوان">
        <div className="inner">
          <div className="def-grid">
            <div className="def-text reveal">
              <h2>مكتبنا على بُعد خطوات <span className="gold-text">من المحكمة</span></h2>
              <p>
                نحن في أسوان، شارع كسر الحجر (شارع الدكتور محمد ياسين عليان) المتفرع من كورنيش النيل، أمام مجمع المحاكم.
              </p>
              <p>
                تستند خبرة المكتب منذ عام <strong>2005</strong> إلى ممارسة عملية في الاستشارات القانونية والتمثيل القضائي للأفراد والشركات والمستثمرين في أسوان ومختلف محافظات مصر.
              </p>
              <div className="def-cards">
                <div className="def-card gold-underline-card"><span className="icon"><Icon name="map-marker-alt" /></span><h4>المقر: أمام مجمع محاكم أسوان</h4></div>
                <div className="def-card gold-underline-card"><span className="icon"><Icon name="briefcase" /></span><h4>أفراد وشركات ومستثمرون</h4></div>
                <div className="def-card gold-underline-card"><span className="icon"><Icon name="gavel" /></span><h4>استشارات قانونية وتمثيل قضائي</h4></div>
                <div className="def-card gold-underline-card"><span className="icon"><Icon name="clock" /></span><h4>أكثر من {yearsExp} عاماً من الخبرة</h4></div>
              </div>
            </div>
            <div className="def-image reveal" style={{ transitionDelay: '0.15s' }}>
              <Image
                src="/aswan-courts-complex.webp"
                alt="مجمع محاكم أسوان المقابل لمقر مكتب جاد الرب للمحاماة بشارع كسر الحجر (شارع الدكتور محمد ياسين عليان)"
                width={1200}
                height={1103}
                priority
                className="def-image-inner"
              />
            </div>
          </div>
        </div>
      </section>

      {/* من سيستمع إليك */}
      <section className="section section-gray" aria-label="من سيستمع إليك">
        <div className="section-inner">
          <div className="section-head reveal">
            <h2>من سيستمع إليك</h2>
            <p>خبرة قضائية راسخة تقود قراءة موقفك القانوني بهدوء ووضوح.</p>
          </div>
          <div className="leadership-grid">
            <div className="leadership-image reveal" id="leadershipImage" ref={leadershipImageRef}>
              <Image
                src="/mahmoud-abdel-hamid-lawyer-cutout.webp"
                alt="الأستاذ محمود عبد الحميد جاد الرب"
                width={480}
                height={640}
                className="leadership-image-inner"
                priority
              />
            </div>
            <div className="leadership-content reveal" style={{ transitionDelay: '0.15s' }}>
              <h3>الأستاذ محمود عبد الحميد جاد الرب</h3>
              <div className="title">المحامي بالنقض والدستورية والإدارية العليا</div>
              <div className="en-title">Founder &amp; Managing Attorney</div>
              <p>
                الأستاذ محمود عبد الحميد جاد الرب، المحامي بالنقض والدستورية والإدارية العليا، يؤمن بأن القرار القانوني الصحيح يبدأ بفهم صحيح لما حدث. لذلك لا يستعجل في الرأي؛ يسمعك أولاً، ويقرأ مستنداتك، ثم يضع أمامك الخيارات والمخاطر بصراحة، لتقرر وأنت ترى الصورة كاملة.
              </p>
              <div className="leadership-quote">«نؤمن بأن القرار القانوني الصحيح يبدأ بفهم صحيح للوقائع، وأن أفضل المرافعات هي التي يسبقها أفضل إعداد.»</div>
            </div>
            <div className="leadership-side reveal" style={{ transitionDelay: '0.3s' }}>
              <div className="side-label">لماذا تثق بنا؟</div>
              <ul className="leadership-trust-list">
                <li><Icon name="check-circle" /> نوضح لك موقفك القانوني قبل أن نقترح أي إجراء.</li>
                <li><Icon name="check-circle" /> نعرفك بالخيارات ونطاق العمل بوضوح منذ البداية.</li>
                <li><Icon name="check-circle" /> أسرارك محفوظة في كل ما تقوله لنا ونتسلّمه منك.</li>
                <li><Icon name="check-circle" /> نطلعك على مستجدات ملفك دون أن تضطر إلى السؤال كل مرة.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* بياناتك في أيدٍ أمينة (نظام قيد) */}
      <section className="section section-gray" aria-label="بياناتك في أيدٍ أمينة">
        <div className="section-inner philosophy-layout">
          <div className="qayd-showcase-card reveal">
            <div className="qayd-logo-wrap">
              <Image src="/qayd-logo.webp" alt="شعار نظام قيد الرقمي لإدارة وأرشفة القضايا" width={220} height={220} className="qayd-logo-img" />
            </div>
            <p className="qayd-showcase-caption">
              طورنا نظاماً رقمياً خاصاً بنا لمتابعة وحفظ وأرشفة القضايا والملفات بسرية تامة.
            </p>
            <div className="qayd-showcase-pills">
              <span>متابعة لحظية</span>
              <span>أرشفة رقمية</span>
              <span>سرية مشفرة</span>
            </div>
          </div>
          <div className="philosophy-copy">
            <div className="qayd-inline reveal" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
              <span className="eyebrow">● خصوصية ملفاتك</span>
              <h3>بياناتك في <span className="gold-text">أيدٍ أمينة</span></h3>
              <p>
                طورنا نظاماً خاصاً (<strong>Qayd</strong>) لإدارة ملفات المكتب حتى تبقى معلوماتك تحت سيطرتنا، لا لدى برامج عامة لا نعرف كيف تتعامل مع البيانات. وتستطيع أنت متابعة ملفك عبر الموقع برقم هاتفك ورمز المتابعة.
              </p>
              <Link href="/client-inquiry" className="text-link">تابع ملفك عبر الموقع <Icon name="arrow-left" /></Link>
            </div>
            <div className="beliefs-note reveal">
              <h3>قيم تحفظ حقك</h3>
              <p>الوضوح، والسرية، والدقة، والمسؤولية معايير ترافقك في الرأي والإجراء والمتابعة.</p>
              <div className="beliefs-list">
                <span><Icon name="scale-balanced" /> النزاهة والوضوح</span>
                <span><Icon name="lock" /> السرية التامة</span>
                <span><Icon name="crosshairs" /> الدقة</span>
                <span><Icon name="handshake" /> المسؤولية</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* كيف نسير معك */}
      <section className="section section-light" aria-label="كيف نسير معك">
        <div className="section-inner">
          <div className="section-head reveal">
            <h2>كيف نسير معك</h2>
            <p>خمس خطوات واضحة تبدأ بالاستماع وتنتهي بمتابعة مستمرة دون تعقيد.</p>
          </div>
          <div className="process-timeline">
            <div className="process-step gold-underline-card reveal reveal-d1">
              <span className="num">١</span>
              <div className="step-content"><h4>الاستماع</h4><p>نسمعك حتى نفهم ما حدث وما تريد الوصول إليه.</p></div>
            </div>
            <div className="process-step gold-underline-card reveal reveal-d2">
              <span className="num">٢</span>
              <div className="step-content"><h4>الدراسة</h4><p>ندرس موقفك وما بين يديك من مستندات وأدلة.</p></div>
            </div>
            <div className="process-step gold-underline-card reveal reveal-d3">
              <span className="num">٣</span>
              <div className="step-content"><h4>الخطة والقرار</h4><p>نضع أمامك خطة واضحة بخيارات ومخاطر، ويبقى القرار لك.</p></div>
            </div>
            <div className="process-step gold-underline-card reveal reveal-d4">
              <span className="num">٤</span>
              <div className="step-content"><h4>التنفيذ</h4><p>ننفذ ما اتفقنا عليه بإجراءات منظمة.</p></div>
            </div>
            <div className="process-step gold-underline-card reveal reveal-d1">
              <span className="num">٥</span>
              <div className="step-content"><h4>المتابعة</h4><p>نبقيك على اطلاع على المستجدات والخطوات التالية.</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* لماذا وثق بنا العملاء؟ */}
      <section className="section section-gray" aria-label="لماذا وثق بنا العملاء؟">
        <div className="section-inner">
          <div className="section-head reveal">
            <h2>لماذا وثق بنا العملاء؟</h2>
            <p>التزام مهني واضح يحمي وقتك وحقوقك وخصوصيتك.</p>
          </div>
          <div className="trust-grid">
            <div className="trust-card gold-underline-card reveal reveal-d1"><span className="icon"><Icon name="check-circle" /></span><h4>نوضح لك موقفك قبل أي إجراء</h4></div>
            <div className="trust-card gold-underline-card reveal reveal-d2"><span className="icon"><Icon name="check-circle" /></span><h4>نعرفك بالخيارات ونطاق العمل بوضوح</h4></div>
            <div className="trust-card gold-underline-card reveal reveal-d3"><span className="icon"><Icon name="check-circle" /></span><h4>نحفظ أسرارك بالكامل</h4></div>
          </div>
        </div>
      </section>

      {/* الدعوة الختامية */}
      <section className="cta-final" aria-label="دعوة للتواصل">
        <div className="section-inner reveal">
          <h2>هل تبحث عن محامٍ تستطيع أن تحكي له كل شيء؟</h2>
          <p>احكِ لنا ما حدث وابدأ باستشارة قانونية أولية. نستمع، ثم نُريك أين تقف.</p>
          <div className="cta-actions">
            <Link href="/contact?tab=consult#service-form" className="btn-gold">ابدأ استشارتك القانونية الأولية</Link>
            <Link href="/specialties" className="btn-outline-white">استكشف التخصصات القانونية</Link>
          </div>
        </div>
      </section>

      <style jsx>{`
        .hero-about { padding: 120px 2rem 4rem; background: linear-gradient(135deg, rgba(11,17,27,0.86) 0%, rgba(16,42,67,0.82) 58%, rgba(11,21,35,0.88) 100%), url('/about.webp') center/cover no-repeat; position: relative; overflow: hidden; min-height: 55vh; display: flex; align-items: center; }
        .hero-about .hero-glow { position: absolute; width: 60vw; height: 60vw; border-radius: 50%; background: radial-gradient(circle, rgba(176,141,87,0.05) 0%, transparent 70%); top: -20%; right: -20%; pointer-events: none; animation: orbFloat 20s ease-in-out infinite alternate; }
        .hero-about .hero-glow-2 { position: absolute; width: 40vw; height: 40vw; border-radius: 50%; background: radial-gradient(circle, rgba(176,141,87,0.03) 0%, transparent 70%); bottom: -20%; left: -10%; pointer-events: none; animation: orbFloat 25s ease-in-out infinite alternate-reverse; }
        @keyframes orbFloat { 0% { transform: translate(0,0) scale(1); } 100% { transform: translate(40px, -30px) scale(1.05); } }
        .hero-about .hero-inner { max-width: 900px; margin: 0 auto; position: relative; z-index: 1; width: 100%; }
        .hero-about .hero-title-wrap { text-align: center; }
        .hero-about .hero-title-wrap .en-tag { font-size: 0.65rem; font-weight: 800; letter-spacing: 0.4em; text-transform: uppercase; color: var(--matte-gold); opacity: 0.7; display: block; margin-bottom: 0.4rem; }
        .hero-about .hero-title-wrap h1 { font-size: clamp(2.2rem, 5vw, 3.6rem); font-weight: 900; color: #fff; line-height: 1.15; }
        .hero-about .hero-title-wrap h1 .gold-text { color: var(--matte-gold); }
        .hero-about .hero-lead { color: rgba(255,255,255,0.86); font-weight: 600; font-size: 1.05rem; line-height: 1.9; max-width: 650px; margin: 1.1rem auto 0; }
        .hero-about .cta-wrap { margin-top: 1.8rem; display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
        .about-definition { padding: 5rem 2rem; background: var(--warm-off-white); }
        .about-definition .inner { max-width: 1200px; margin: 0 auto; }
        .about-definition .def-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
        .about-definition .def-text p { color: var(--charcoal); font-weight: 600; font-size: 1.02rem; line-height: 1.9; margin-bottom: 0.9rem; }
        .about-definition .def-text h2 { font-size: clamp(1.8rem, 3vw, 2.5rem); font-weight: 900; color: var(--charcoal); line-height: 1.2; margin-bottom: 1rem; }
        .about-definition .def-text h2 .gold-text { color: #8A6A3A; }
        .about-definition .def-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1.5rem; }
        .about-definition .def-card { background: var(--pure-white); padding: 1.2rem 1rem; border-radius: 10px; border: 1px solid rgba(0,0,0,0.04); text-align: center; transition: all 0.4s var(--ease-out); position: relative; }
        .about-definition .def-card .icon { font-size: 1.4rem; color: var(--matte-gold); margin-bottom: 0.35rem; display: block; }
        .about-definition .def-card h4 { font-size: 0.85rem; font-weight: 700; color: var(--charcoal); }
        .about-definition .def-image { border-radius: 12px; overflow: hidden; border: 1px solid rgba(176,141,87,0.2); box-shadow: 0 8px 40px rgba(0,0,0,0.08); aspect-ratio: 4 / 3; }
        .about-definition .def-image :global(img) { width: 100%; height: 100%; object-fit: cover; object-position: center 42%; display: block; }
        .qayd-showcase-card { background: linear-gradient(145deg, #0b111b 0%, #16243a 100%); border: 1px solid rgba(176,141,87,0.35); border-radius: 16px; padding: 2.2rem 1.8rem; text-align: center; box-shadow: 0 16px 45px rgba(8,20,38,0.18); color: #fff; }
        .qayd-logo-wrap { width: 150px; height: 150px; margin: 0 auto 1.2rem; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.35); border: 1px solid rgba(176,141,87,0.3); }
        .qayd-logo-wrap :global(img) { width: 100%; height: 100%; object-fit: cover; display: block; }
        .qayd-showcase-caption { color: rgba(255,255,255,0.9); font-size: 0.95rem; font-weight: 700; line-height: 1.8; margin: 0 0 1.1rem; }
        .qayd-showcase-pills { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; }
        .qayd-showcase-pills span { background: rgba(176,141,87,0.16); border: 1px solid rgba(176,141,87,0.35); color: #f3dfb9; font-size: 0.75rem; font-weight: 800; padding: 0.3rem 0.75rem; border-radius: 999px; }
        .philosophy-layout { display: grid; grid-template-columns: 0.85fr 1.15fr; gap: 3rem; align-items: center; }
        .philosophy-image { border-radius: 12px; overflow: hidden; border: 1px solid rgba(176,141,87,0.15); box-shadow: 0 8px 40px rgba(0,0,0,0.06); }
        .philosophy-image-inner { width: 100%; height: auto; aspect-ratio: 4 / 3; object-fit: cover; display: block; }
        .beliefs-note { margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid rgba(176,141,87,0.18); }
        .beliefs-note h3, .qayd-inline h3 { color: var(--charcoal); font-size: 1.35rem; font-weight: 900; margin-bottom: 0.5rem; }
        .beliefs-note p, .qayd-inline p { color: var(--charcoal); font-weight: 600; line-height: 1.85; font-size: 0.95rem; }
        .beliefs-list { display: flex; flex-wrap: wrap; gap: 0.55rem; margin-top: 0.8rem; }
        .beliefs-list span { display: inline-flex; align-items: center; gap: 0.35rem; background: var(--pure-white); border: 1px solid rgba(0,0,0,0.05); border-radius: 20px; padding: 0.35rem 0.7rem; color: var(--charcoal); font-size: 0.75rem; font-weight: 700; }
        .beliefs-list .icon-svg { color: var(--matte-gold); }
        .qayd-inline .eyebrow { display: block; margin-bottom: 0.35rem; }
        .qayd-inline .text-link { display: inline-flex; align-items: center; gap: 0.4rem; margin-top: 0.5rem; font-weight: 800; color: #8A6A3A; }
        .leadership-grid { display: grid; grid-template-columns: 0.8fr 1.2fr 1fr; gap: 2.5rem; align-items: center; }
        .leadership-side { order: 1; }
        .leadership-content { order: 2; }
        .leadership-image { order: 3; border-radius: 0; overflow: visible; border: none; box-shadow: none; background: transparent; }
        .leadership-image :global(img) { width: 100%; height: auto; aspect-ratio: 3 / 4; object-fit: contain; object-position: center bottom; display: block; filter: drop-shadow(0 16px 32px rgba(11,21,35,0.22)); }
        .leadership-content h3 { font-size: 1.7rem; font-weight: 900; color: var(--charcoal); margin-bottom: 0.2rem; }
        .leadership-content .title { font-size: 1rem; font-weight: 700; color: #8A6A3A; margin-bottom: 0.2rem; }
        .leadership-content .en-title { font-size: 0.7rem; font-weight: 600; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.9rem; }
        .leadership-content p { color: var(--charcoal); font-weight: 600; line-height: 1.85; font-size: 0.96rem; margin-bottom: 0.6rem; }
        .leadership-side { background: var(--pure-white); padding: 1.8rem 1.4rem; border-radius: 12px; border: 1px solid rgba(176,141,87,0.18); }
        .leadership-side .side-label { font-size: 0.9rem; font-weight: 800; color: var(--very-dark-navy); margin-bottom: 0.8rem; }
        .leadership-trust-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; }
        .leadership-trust-list li { display: flex; align-items: flex-start; gap: 0.5rem; color: var(--charcoal); font-size: 0.84rem; font-weight: 700; line-height: 1.6; }
        .leadership-trust-list .icon-svg { color: var(--matte-gold); flex-shrink: 0; margin-top: 0.2rem; }
        .leadership-quote { margin-top: 1.5rem; padding: 1.3rem 1.8rem; border-right: 3px solid var(--matte-gold); background: rgba(176,141,87,0.06); border-radius: 8px; font-size: 1.05rem; font-weight: 700; color: var(--charcoal); line-height: 1.8; }
        .trust-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; }
        .trust-card { background: var(--pure-white); padding: 1.6rem 1.2rem; border-radius: 10px; border: 1px solid rgba(0,0,0,0.04); text-align: center; }
        .trust-card .icon { font-size: 1.4rem; color: var(--matte-gold); margin-bottom: 0.4rem; display: block; }
        .trust-card h4 { font-size: 0.9rem; font-weight: 800; color: var(--charcoal); }
        .cta-final { background: var(--very-dark-navy); padding: 4.5rem 2rem; text-align: center; color: #fff; }
        .cta-final h2 { font-size: clamp(1.8rem, 3.2vw, 2.6rem); font-weight: 900; color: #fff; margin-bottom: 0.6rem; }
        .cta-final p { max-width: 640px; margin: 0.4rem auto 2rem; color: rgba(255,255,255,0.8); font-weight: 500; font-size: 1rem; line-height: 1.8; }
        .cta-final .cta-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem; }
        @media (max-width: 1024px) { .trust-grid { grid-template-columns: repeat(2, 1fr); } .leadership-grid { grid-template-columns: 1fr 1fr; gap: 2rem; } .leadership-image, .leadership-content, .leadership-side { order: 0; } .leadership-side { grid-column: span 2; } }
        @media (max-width: 820px) { .about-definition .def-grid { grid-template-columns: 1fr; gap: 2.5rem; } .philosophy-layout { grid-template-columns: 1fr; } .trust-grid { grid-template-columns: 1fr; } .leadership-grid { grid-template-columns: 1fr; gap: 1.5rem; } .leadership-side { grid-column: span 1; } .leadership-image { max-width: 280px; margin: 0 auto; } }
        @media (max-width: 640px) { .about-definition .def-cards { grid-template-columns: 1fr; } }
      `}</style>
    </Layout>
  );
}
