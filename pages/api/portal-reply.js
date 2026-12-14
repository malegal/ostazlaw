import { createClient } from '@supabase/supabase-js';
import { verifyReplyToken } from '../../lib/portal-session';

const ALLOWED_STATUSES = ['pending', 'in_review', 'replied', 'needs_info'];
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jadelrablaw.vercel.app';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({ ok: false, error: 'الخدمة غير متاحة مؤقتًا.' });
  }

  const id = String(req.method === 'GET' ? req.query?.id : req.body?.id || '').trim();
  const token = String(req.method === 'GET' ? req.query?.token : req.body?.token || '').trim();

  if (!id || !token || !verifyReplyToken(token, id)) {
    return res.status(403).json({
      ok: false,
      error: 'رابط الرد غير صالح أو منتهي الصلاحية.',
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('portal_submissions')
      .select('id, reference_code, file_code, client_name, client_phone, client_email, category, subject, message, attachment_name, attachment_path, status, office_reply, replied_at, created_at')
      .eq('id', id)
      .single();

    if (error || !data) {
      return res.status(404).json({ ok: false, error: 'لم يتم العثور على الرسالة.' });
    }

    let attachmentUrl = null;
    if (data.attachment_path) {
      const { data: signedData } = await supabase.storage
        .from('portal-attachments')
        .createSignedUrl(data.attachment_path, 60 * 60);
      attachmentUrl = signedData?.signedUrl || null;
    }

    const { attachment_path, ...safeSubmission } = data;
    return res.status(200).json({ ok: true, submission: safeSubmission, attachmentUrl });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ ok: false, error: 'الطريقة غير مسموح بها' });
  }

  const { status, officeReply } = req.body || {};
  const cleanStatus = ALLOWED_STATUSES.includes(status) ? status : 'replied';
  const cleanReply = String(officeReply || '').trim().slice(0, 4000);

  if ((cleanStatus === 'replied' || cleanStatus === 'needs_info') && cleanReply.length < 2) {
    return res.status(400).json({ ok: false, error: 'يرجى كتابة نص الرد للعميل.' });
  }

  const nowIso = new Date().toISOString();
  const updatePayload = {
    status: cleanStatus,
    office_reply: cleanReply || null,
    replied_at: cleanReply ? nowIso : null,
    updated_at: nowIso,
  };

  const { data: updated, error: updateError } = await supabase
    .from('portal_submissions')
    .update(updatePayload)
    .eq('id', id)
    .select('id, reference_code, file_code, client_name, client_phone, client_email, subject, status, office_reply, replied_at')
    .single();

  if (updateError || !updated) {
    return res.status(500).json({ ok: false, error: 'تعذر حفظ الرد حاليًا.' });
  }

  // تنبيه العميل بالبريد إذا أضاف بريده الإلكتروني
  let clientEmailSent = false;
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && updated.client_email && (cleanStatus === 'replied' || cleanStatus === 'needs_info')) {
    try {
      const portalUrl = `${SITE_URL}/client-inquiry`;
      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'Jad Elrab Law <onboarding@resend.dev>',
          to: [updated.client_email],
          subject: `تحديث على رسالتك لدى مكتب جاد الرب (${updated.reference_code})`,
          html: `
            <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; line-height: 1.7; color: #102a43; max-width: 560px;">
              <h2 style="margin: 0 0 10px; color: #0b111b;">مكتب جاد الرب للمحاماة</h2>
              <p>السلام عليكم ${escapeHtml(updated.client_name)}،</p>
              <p>تم الرد على رسالتك بخصوص ملفك (${escapeHtml(updated.file_code)}) تحت رقم المرجع <strong>${escapeHtml(updated.reference_code)}</strong>.</p>
              <p style="margin: 16px 0;">
                <a href="${portalUrl}" style="display: inline-block; background: #0b111b; color: #d1ad6b; padding: 11px 18px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                  افتح بوابة العميل لقراءة الرد
                </a>
              </p>
              <p style="font-size: 12px; color: #627d98;">حفاظًا على سرية بياناتك، يُعرض الرد كاملًا داخل بوابة العميل بعد التحقق بالهاتف والكود.</p>
            </div>
          `,
        }),
      });
      clientEmailSent = mailRes.ok;
    } catch {}
  }

  const waText = `السلام عليكم ${updated.client_name}، تم الرد على رسالتك بخصوص ملفك لدى مكتب جاد الرب، ويمكنك قراءة الرد كاملًا عبر بوابة العميل: ${SITE_URL}/client-inquiry`;
  const waNotifyUrl = `https://wa.me/20${updated.client_phone}?text=${encodeURIComponent(waText)}`;

  return res.status(200).json({
    ok: true,
    submission: updated,
    clientEmailSent,
    waNotifyUrl,
  });
}
