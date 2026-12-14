import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const STATUS_LABELS = {
  pending: 'جديدة — بانتظار المراجعة',
  in_review: 'قيد المراجعة',
  replied: 'تم الرد',
  needs_info: 'مطلوب توضيح أو مستند',
};

export default function PortalReplyPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submission, setSubmission] = useState(null);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [status, setStatus] = useState('replied');
  const [officeReply, setOfficeReply] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedResult, setSavedResult] = useState(null);

  useEffect(() => {
    if (!router.isReady) return;
    const id = String(router.query.id || '').trim();
    const token = String(router.query.token || '').trim();
    if (!id || !token) {
      setError('رابط الرد غير مكتمل.');
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch(
          `/api/portal-reply?id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`
        );
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setError(data.error || 'تعذر فتح الرسالة.');
        } else {
          setSubmission(data.submission);
          setAttachmentUrl(data.attachmentUrl || '');
          setOfficeReply(data.submission.office_reply || '');
          setStatus(
            data.submission.status === 'pending' ? 'replied' : data.submission.status
          );
        }
      } catch {
        setError('تعذر الاتصال بالخادم.');
      } finally {
        setLoading(false);
      }
    })();
  }, [router.isReady, router.query.id, router.query.token]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSavedResult(null);
    try {
      const res = await fetch('/api/portal-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: router.query.id,
          token: router.query.token,
          status,
          officeReply,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'تعذر حفظ الرد.');
      } else {
        setSubmission((prev) => ({
          ...prev,
          status: data.submission.status,
          office_reply: data.submission.office_reply,
          replied_at: data.submission.replied_at,
        }));
        setSavedResult(data);
      }
    } catch {
      setError('حدث خطأ أثناء الاتصال بالخادم.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Head>
        <title>الرد السريع على رسالة العميل | مكتب جاد الرب</title>
        <meta name="robots" content="noindex, nofollow, noarchive" />
      </Head>

      <main className="pr-wrap" dir="rtl">
        <div className="pr-card">
          <div className="pr-head">
            <span className="pr-kicker">مكتب جاد الرب للمحاماة — الرد السريع</span>
            <h1>رسالة من بوابة العميل</h1>
          </div>

          {loading && <p className="pr-muted">جاري تحميل بيانات الرسالة...</p>}

          {!loading && error && !submission && (
            <div className="pr-alert pr-alert-error">{error}</div>
          )}

          {submission && (
            <>
              <div className="pr-meta-grid">
                <div>
                  <span>رقم المرجع</span>
                  <strong dir="ltr">{submission.reference_code}</strong>
                </div>
                <div>
                  <span>كود الملف</span>
                  <strong dir="ltr">{submission.file_code}</strong>
                </div>
                <div>
                  <span>العميل</span>
                  <strong>{submission.client_name}</strong>
                </div>
                <div>
                  <span>الهاتف</span>
                  <strong dir="ltr">+20{submission.client_phone}</strong>
                </div>
                <div>
                  <span>التصنيف</span>
                  <strong>{submission.category}</strong>
                </div>
                <div>
                  <span>الحالة الحالية</span>
                  <strong>{STATUS_LABELS[submission.status] || submission.status}</strong>
                </div>
              </div>

              <div className="pr-msg-box">
                <div className="pr-msg-subject">الموضوع: {submission.subject}</div>
                <p className="pr-msg-body">{submission.message}</p>
                {submission.attachment_name && (
                  <div className="pr-attach">
                    <strong>المرفق: {submission.attachment_name}</strong>
                    {attachmentUrl ? (
                      <a href={attachmentUrl} target="_blank" rel="noopener noreferrer">
                        فتح / تحميل المرفق
                      </a>
                    ) : (
                      <span>(تعذر توليد رابط التحميل)</span>
                    )}
                  </div>
                )}
              </div>

              <form onSubmit={handleSave} className="pr-form">
                <label htmlFor="pr-status">تحديث حالة الطلب</label>
                <select
                  id="pr-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="replied">تم الرد</option>
                  <option value="in_review">قيد المراجعة</option>
                  <option value="needs_info">مطلوب توضيح أو مستند إضافي</option>
                </select>

                <label htmlFor="pr-reply">نص الرد (سيظهر للعميل داخل بوابة العميل)</label>
                <textarea
                  id="pr-reply"
                  rows={5}
                  value={officeReply}
                  onChange={(e) => setOfficeReply(e.target.value)}
                  placeholder="اكتب رد المكتب أو التعليمات المطلوبة من العميل..."
                  required={status === 'replied' || status === 'needs_info'}
                />

                {error && <div className="pr-alert pr-alert-error">{error}</div>}

                <button type="submit" className="pr-btn" disabled={saving}>
                  {saving ? 'جاري حفظ الرد...' : 'حفظ الرد ونشره في بوابة العميل'}
                </button>
              </form>

              {savedResult && (
                <div className="pr-alert pr-alert-ok">
                  <strong>تم حفظ الرد وتحديث الحالة بنجاح.</strong>
                  <p>
                    {savedResult.clientEmailSent
                      ? 'تم إرسال إشعار تلقائي للعميل على بريده الإلكتروني.'
                      : 'الرد ظاهر الآن للعميل فور دخوله إلى بوابة العميل.'}
                  </p>
                  {savedResult.waNotifyUrl && (
                    <a
                      href={savedResult.waNotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pr-wa-btn"
                    >
                      تنبيه العميل عبر واتساب المكتب (رسالة آمنة بدون تفاصيل)
                    </a>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <style jsx>{`
        .pr-wrap {
          min-height: 100vh;
          background: #f4f6f9;
          padding: 2rem 1rem;
          font-family: 'IBM Plex Sans Arabic', Tahoma, sans-serif;
          color: #102a43;
        }
        .pr-card {
          max-width: 720px;
          margin: 0 auto;
          background: #fff;
          border-radius: 16px;
          border: 1px solid rgba(16, 42, 67, 0.12);
          box-shadow: 0 12px 32px rgba(11, 17, 27, 0.08);
          padding: 1.75rem;
        }
        .pr-head {
          border-bottom: 1px solid rgba(16, 42, 67, 0.1);
          padding-bottom: 1rem;
          margin-bottom: 1.25rem;
        }
        .pr-kicker {
          display: block;
          font-size: 0.78rem;
          font-weight: 800;
          color: #b08d57;
          margin-bottom: 0.25rem;
        }
        .pr-head h1 {
          margin: 0;
          font-size: 1.45rem;
          color: #0b111b;
        }
        .pr-meta-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.75rem;
          margin-bottom: 1.25rem;
        }
        .pr-meta-grid > div {
          background: #faf9f6;
          border: 1px solid rgba(16, 42, 67, 0.08);
          border-radius: 10px;
          padding: 0.65rem 0.8rem;
        }
        .pr-meta-grid span {
          display: block;
          font-size: 0.72rem;
          color: #627d98;
        }
        .pr-meta-grid strong {
          font-size: 0.9rem;
          color: #0b111b;
        }
        .pr-msg-box {
          background: #f8fafc;
          border-right: 4px solid #b08d57;
          border-radius: 10px;
          padding: 1rem 1.15rem;
          margin-bottom: 1.5rem;
        }
        .pr-msg-subject {
          font-weight: 800;
          margin-bottom: 0.5rem;
          color: #0b111b;
        }
        .pr-msg-body {
          margin: 0;
          white-space: pre-wrap;
          line-height: 1.75;
        }
        .pr-attach {
          margin-top: 0.85rem;
          padding-top: 0.75rem;
          border-top: 1px dashed rgba(16, 42, 67, 0.16);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .pr-attach a {
          background: #0b111b;
          color: #d1ad6b;
          padding: 0.45rem 0.9rem;
          border-radius: 8px;
          text-decoration: none;
          font-size: 0.84rem;
          font-weight: 700;
        }
        .pr-form {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }
        .pr-form label {
          font-size: 0.86rem;
          font-weight: 800;
        }
        .pr-form select,
        .pr-form textarea {
          width: 100%;
          border: 1px solid rgba(16, 42, 67, 0.22);
          border-radius: 10px;
          padding: 0.75rem;
          font-family: inherit;
          font-size: 0.94rem;
          color: #0b111b;
        }
        .pr-btn {
          margin-top: 0.5rem;
          background: linear-gradient(110deg, #b08d57, #d1ad6b);
          color: #111;
          border: 0;
          border-radius: 10px;
          padding: 0.85rem 1.2rem;
          font-family: inherit;
          font-size: 0.95rem;
          font-weight: 900;
          cursor: pointer;
        }
        .pr-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .pr-alert {
          margin-top: 1rem;
          border-radius: 10px;
          padding: 0.9rem 1rem;
          font-size: 0.88rem;
          line-height: 1.65;
        }
        .pr-alert-error {
          background: #fff5f5;
          border: 1px solid #feb2b2;
          color: #9b2c2c;
        }
        .pr-alert-ok {
          background: #f0fff4;
          border: 1px solid #9ae6b4;
          color: #22543d;
        }
        .pr-alert-ok p {
          margin: 0.35rem 0 0.75rem;
        }
        .pr-wa-btn {
          display: inline-block;
          background: #0b111b;
          color: #d1ad6b;
          padding: 0.55rem 1rem;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 800;
          font-size: 0.84rem;
        }
        .pr-muted {
          color: #627d98;
        }
        @media (max-width: 640px) {
          .pr-meta-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>
    </>
  );
}
