import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState, useEffect, useRef } from 'react';
import Icon from './Icon';
import { trackEvent } from '../lib/analytics';

export default function Header() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef();
  const menuToggleRef = useRef();

  const isActive = (href) => {
    if (href === '/') return router.pathname === '/';
    if (href === '/sectors') return router.pathname === '/sectors' || router.pathname.startsWith('/sectors/');
    if (href === '/specialties') return router.pathname === '/specialties' || router.pathname.startsWith('/specialties/');
    if (href === '/articles') {
      return ['/articles', '/news-archive', '/article/[slug]', '/news/[slug]', '/blog'].includes(router.pathname);
    }
    return router.pathname === href;
  };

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
            <span className="brand-primary">مكتب جاد الرب للمحاماة</span>
            <span className="brand-secondary">محمود عبد الحميد جاد الرب — المحامي بالنقض</span>
          </Link>
        </div>
        <nav className="header-nav">
          <Link href="/" className={isActive('/') ? 'active' : ''}>الرئيسية</Link>
          <Link href="/about" className={isActive('/about') ? 'active' : ''}>عن المكتب</Link>
          <Link href="/sectors" className={isActive('/sectors') ? 'active' : ''}>خدماتنا</Link>
          <Link href="/specialties" className={isActive('/specialties') ? 'active' : ''}>التخصصات</Link>
          <Link href="/articles" className={isActive('/articles') ? 'active' : ''}>
            <span className="desktop-nav-label-full">المقالات والرأي القانوني</span>
            <span className="desktop-nav-label-short" aria-hidden="true">المقالات</span>
          </Link>
          <Link href="/faq" className={isActive('/faq') ? 'active' : ''}>الأسئلة الشائعة</Link>
          <Link href="/contact" className={isActive('/contact') ? 'active' : ''}>تواصل معنا</Link>
        </nav>
        <div className="header-actions">
          <Link href="/contact?tab=consult#service-form" className="header-consult-link" onClick={() => trackEvent('consultation_start', { location: 'header' })}>استشارة أولية</Link>
          <Link href="/client-inquiry" className="header-track-link"><Icon name="user" /> بوابة العميل</Link>
          <a href="tel:+201101076000" className="header-phone" aria-label="اتصال هاتفي" title="اتصال هاتفي" onClick={() => trackEvent('phone_click', { location: 'header_desktop' })}>
            <Icon name="phone" />
            <span dir="ltr">+20 110 107 6000</span>
          </a>
          <a href="tel:+201101076000" className="header-mobile-phone" aria-label="اتصال هاتفي" title="اتصال هاتفي" onClick={() => trackEvent('phone_click', { location: 'header_mobile' })}><Icon name="phone" /></a>
          <button ref={menuToggleRef} className="menu-toggle" onClick={toggleMenu} aria-label="فتح القائمة" aria-expanded={menuOpen} aria-controls="mobile-navigation">
            <Icon name="bars-staggered" />
          </button>
        </div>
      </header>

      <nav className="mobile-action-bar" aria-label="إجراءات سريعة">
        <Link href="/contact?tab=consult#service-form" className="mobile-action-primary">استشارة أولية</Link>
        <Link href="/client-inquiry" className="mobile-action-secondary"><Icon name="user" /> بوابة العميل</Link>
      </nav>

      <div id="mobile-navigation" className={`mobile-menu ${menuOpen ? 'open' : ''}`} ref={menuRef} role="dialog" aria-modal="true" aria-label="قائمة التنقل">
        <button className="mobile-menu-close" onClick={closeMenu} aria-label="إغلاق القائمة">
          <Icon name="times" />
        </button>
        <nav>
          <Link href="/" className={isActive('/') ? 'active' : ''} onClick={closeMenu}>الرئيسية</Link>
          <Link href="/about" className={isActive('/about') ? 'active' : ''} onClick={closeMenu}>عن المكتب</Link>
          <Link href="/sectors" className={isActive('/sectors') ? 'active' : ''} onClick={closeMenu}>خدماتنا</Link>
          <Link href="/specialties" className={isActive('/specialties') ? 'active' : ''} onClick={closeMenu}>التخصصات</Link>
          <Link href="/articles" className={isActive('/articles') ? 'active' : ''} onClick={closeMenu}>المقالات والرأي القانوني</Link>
          <Link href="/faq" className={isActive('/faq') ? 'active' : ''} onClick={closeMenu}>الأسئلة الشائعة</Link>
          <Link href="/contact" className={isActive('/contact') ? 'active' : ''} onClick={closeMenu}>تواصل معنا</Link>
          <Link href="/contact?tab=consult#service-form" className="mobile-consult-link" onClick={closeMenu}>اطلب استشارة أولية</Link>
          <Link href="/client-inquiry" className="mobile-track-link" onClick={closeMenu}><Icon name="folder-open" /> بوابة العميل</Link>
        </nav>
      </div>
    </>
  );
}
