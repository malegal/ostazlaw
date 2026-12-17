import Icon from './Icon';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../lib/analytics';

export default function FloatingButtons() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(scrollable > 0 && (window.scrollY / scrollable >= 0.2 || window.scrollY > 240));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 20);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const closeModal = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => { trackEvent('contact_router_open'); setOpen(true); }}
        className={`float-contact-btn ${visible ? 'is-visible' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="contact-router-dialog"
        aria-label="راسلنا — اختر مسار التواصل المناسب"
      >
        <Icon name="comment-dots" />
        <span>راسلنا</span>
      </button>

      {open && (
        <div
          className="contact-router-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            id="contact-router-dialog"
            className="contact-router-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-router-title"
          >
            <div className="contact-router-head">
              <div>
                <span className="contact-router-kicker">مكتب جاد الرب للمحاماة</span>
                <h2 id="contact-router-title">كيف نساعدك اليوم؟</h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className="contact-router-close"
                onClick={closeModal}
                aria-label="إغلاق نافذة التواصل"
              >
                <Icon name="times" />
              </button>
            </div>

            <p className="contact-router-sub">
              اختر المسار المناسب لطلبك لنوجّهك مباشرة دون انتظار:
            </p>

            <div className="contact-router-options">
              <Link
                href="/contact?tab=consult#service-form"
                className="contact-router-card is-primary"
                onClick={() => { trackEvent('consultation_start', { location: 'floating_contact', audience: 'new_visitor' }); setOpen(false); }}
              >
                <div className="contact-router-icon">
                  <Icon name="file-signature" />
                </div>
                <div className="contact-router-copy">
                  <strong>أنا زائر جديد</strong>
                  <span>اطلب استشارة قانونية أولية أو أرسل تفاصيل مسألتك الجديدة ومستنداتك المبدئية.</span>
                </div>
                <Icon name="arrow-left" className="contact-router-arrow" />
              </Link>

              <Link
                href="/client-inquiry?intent=message"
                className="contact-router-card"
                onClick={() => { trackEvent('client_portal_click', { location: 'floating_contact' }); setOpen(false); }}
              >
                <div className="contact-router-icon">
                  <Icon name="folder-open" />
                </div>
                <div className="contact-router-copy">
                  <strong>أنا عميل حالي — بوابة العميل</strong>
                  <span>ادخل برقم الهاتف وكود الملف لمتابعة ملفك أو إرسال رسالة ومستند للمكتب ومتابعة الرد.</span>
                </div>
                <Icon name="arrow-left" className="contact-router-arrow" />
              </Link>
            </div>

            <div className="contact-router-foot">
              <span>للحالات العاجلة فقط:</span>
              <a href="tel:+201101076000" dir="ltr" onClick={() => trackEvent('phone_click', { location: 'floating_contact' })}>+20 110 107 6000</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
