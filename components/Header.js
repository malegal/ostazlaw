import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import Icon from './Icon';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef();
  const menuToggleRef = useRef();

  useEffect(() => {
    const handleScroll = () => {
      const header = document.getElementById('siteHeader');
      if (header) {
        header.classList.toggle('scrolled', window.scrollY > 50);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const closeMenu = () => {
    setMenuOpen(false);
    menuToggleRef.current?.focus();
  };

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && menuOpen) closeMenu();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [menuOpen]);

  return (
    <>
      <header className="site-header" id="siteHeader">
        <div className="header-brand">
          <Link href="/" className="brand-wordmark">
            <span className="brand-primary">JAD ELRAB</span>
            <span className="brand-secondary">LAW FIRM</span>
          </Link>
          <div className="header-brand-text">
            <span className="name">محمود عبد الحميد جاد الرب</span>
            <span className="sub">المحامي بالنقض والدستورية والإدارية العليا</span>
          </div>
        </div>
        <nav className="header-nav">
          <Link href="/">الرئيسية</Link>
          <Link href="/about">عن المكتب</Link>
          <Link href="/specialties">التخصصات</Link>
          <Link href="/sectors">خدماتنا</Link>
          <Link href="/news-archive"><span className="desktop-nav-label-full">المقالات القانونية</span><span className="desktop-nav-label-short">المقالات</span></Link>
          <Link href="/faq">الأسئلة الشائعة</Link>
          <Link href="/contact"><span className="desktop-nav-label-full">تواصل معنا</span><span className="desktop-nav-label-short">تواصل</span></Link>
        </nav>
        <div className="header-actions">
          <Link href="/contact?tab=consult#service-form" className="header-consult-link">استشارة مجانية</Link>
          <Link href="/client-inquiry" className="header-track-link"><Icon name="user" /> تابع ملفك</Link>
          <a href="tel:+201101076000" className="header-phone" aria-label="اتصال هاتفي" title="اتصال هاتفي">
            <Icon name="phone" />
            <span dir="ltr">+20 110 107 6000</span>
          </a>
          <a href="tel:+201101076000" className="header-mobile-phone" aria-label="اتصال هاتفي" title="اتصال هاتفي"><Icon name="phone" /></a>
          <button ref={menuToggleRef} className="menu-toggle" onClick={toggleMenu} aria-label="فتح القائمة" aria-expanded={menuOpen} aria-controls="mobile-navigation">
            <Icon name="bars-staggered" />
          </button>
        </div>
      </header>

      <nav className="mobile-action-bar" aria-label="إجراءات سريعة">
        <Link href="/contact?tab=consult#service-form" className="mobile-action-primary">استشارة مجانية</Link>
        <Link href="/client-inquiry" className="mobile-action-secondary"><Icon name="user" /> تابع ملفك</Link>
      </nav>

      <div id="mobile-navigation" className={`mobile-menu ${menuOpen ? 'open' : ''}`} ref={menuRef} role="dialog" aria-modal="true" aria-label="قائمة التنقل">
        <button className="mobile-menu-close" onClick={closeMenu} aria-label="إغلاق القائمة">
          <Icon name="times" />
        </button>
        <nav>
          <Link href="/" onClick={closeMenu}>الرئيسية</Link>
          <Link href="/about" onClick={closeMenu}>عن المكتب</Link>
          <Link href="/specialties" onClick={closeMenu}>التخصصات</Link>
          <Link href="/sectors" onClick={closeMenu}>خدماتنا</Link>
          <Link href="/news-archive" onClick={closeMenu}>المقالات القانونية</Link>
          <Link href="/faq" onClick={closeMenu}>الأسئلة الشائعة</Link>
          <Link href="/contact" onClick={closeMenu}>تواصل معنا</Link>
          <Link href="/contact?tab=consult#service-form" className="mobile-consult-link" onClick={closeMenu}>ابدأ استشارتك المجانية</Link>
          <Link href="/client-inquiry" className="mobile-track-link" onClick={closeMenu}><Icon name="folder-open" /> تابع ملفك</Link>
        </nav>
      </div>
    </>
  );
}
