import Link from 'next/link';
import Icon from './Icon';

function openProtectedEmail(e) {
  e.preventDefault();
  const user = ['ma', 'law', 'firm'].join('.');
  const domain = ['outlook', 'com'].join('.');
  window.location.href = `mailto:${user}@${domain}`;
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <h3><span>مكتب</span> جاد الرب</h3>
          <p>للمحاماة والاستشارات القانونية</p>
          <div className="social">
            <a href="https://www.facebook.com/malegal" target="_blank" rel="noopener noreferrer" aria-label="صفحة المكتب على فيسبوك"><Icon name="facebook-f" /></a>
            <a href="https://x.com/mahmoud_a_hamyd" target="_blank" rel="noopener noreferrer" aria-label="صفحة المكتب على إكس"><Icon name="x" /></a>
            <a href="https://www.linkedin.com/in/mahmoud-abdel-hamid-0a4664374" target="_blank" rel="noopener noreferrer" aria-label="صفحة الأستاذ محمود عبد الحميد جاد الرب على لينكدإن"><Icon name="linkedin-in" /></a>
          </div>
        </div>
        <div className="footer-col">
          <h4>روابط</h4>
          <Link href="/">الرئيسية</Link>
          <Link href="/about">عن المكتب</Link>
          <Link href="/specialties">التخصصات</Link>
          <Link href="/sectors">خدماتنا</Link>
          <Link href="/articles">المقالات والرأي القانوني</Link>
          <Link href="/faq">الأسئلة الشائعة</Link>
          <Link href="/contact">تواصل معنا</Link>
        </div>
        <div className="footer-col">
          <h4>خدمات</h4>
          <Link href="/contact?tab=consult#service-form">استشارة قانونية</Link>
          <Link href="/contact?tab=visit#service-form">حجز موعد</Link>
          <Link href="/contact?tab=representation#service-form">تمثيل قانوني</Link>
          <Link href="/client-inquiry">تابع ملفك لدينا</Link>
        </div>
        <div className="footer-col">
          <h4>اتصال</h4>
          <a href="tel:+201101076000"><Icon name="phone" /> <span dir="ltr">+20 110 107 6000</span></a>
          <a href="#contact-email" onClick={openProtectedEmail} aria-label="راسلنا عبر البريد الإلكتروني الرسمي">
            <Icon name="envelope" /> راسلنا عبر البريد الإلكتروني
          </a>
          <a href="https://maps.app.goo.gl/inYTfr9Js78JwXqx5" target="_blank" rel="noopener noreferrer"><Icon name="map-marker-alt" /> الموقع الجغرافي</a>
        </div>
      </div>
      <div className="footer-bottom">
        <p>جميع الحقوق محفوظة © {new Date().getFullYear()} – مكتب جاد الرب للمحاماة والاستشارات القانونية</p>
        <div className="footer-legal-links">
          <Link href="/privacy-policy">سياسة الخصوصية</Link>
          <span aria-hidden="true">•</span>
          <Link href="/terms">شروط الاستخدام وإخلاء المسؤولية</Link>
        </div>
      </div>
    </footer>
  );
}
