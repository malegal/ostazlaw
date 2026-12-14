import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { getPortalSession, createReplyToken } from '../../lib/portal-session';

const ALLOWED_CATEGORIES = ['استفسار عن ملف', 'إرسال مستند', 'إخطار سداد', 'أخرى'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_SUBMISSIONS_PER_HOUR = 6;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jadelrablaw.vercel.app';

function detectMimeFromMagicBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null;
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

function sanitizeFileName(name) {
  return String(name || 'document')
    .replace(/[^a-zA-Z0-9._-\u0600-\u06FF]/g, '_')
    .slice(0, 100);
}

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

  const session = getPortalSession(req);
  if (!session || !session.fileId || !session.phone) {
    return res.status(401).json({
      ok: false,
      error: 'انتهت جلسة الدخول. يرجى إعادة التحقق برقم الهاتف والكود.',
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('portal_submissions')
      .select('id, reference_code, category, subject, message, attachment_name, status, office_reply, replied_at, created_at')
      .eq('file_id', String(session.fileId))
      .eq('client_phone', String(session.phone))
      .order('created_at', { ascending: false })
      .limit(25);

    if (error) {
      console.error('portal_submissions GET error:', error.message);
      return res.status(500).json({ ok: false, error: 'تعذر تحميل سجل المراسلات.' });
    }

    return res.status(200).json({
      ok: true,
      session: {
        clientName: session.clientName,
        phone: session.phone,
        fileCode: session.fileCode,
        fileType: session.fileType,
      },
      submissions: data || [],
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ ok: false, error: 'الطريقة غير مسموح بها' });
  }

  try {
    const { category, subject, message, clientEmail, idempotencyKey, uploadedAttachment } = req.body || {};
    const cleanCategory = ALLOWED_CATEGORIES.includes(category) ? category : 'استفسار عن ملف';
    const cleanSubject = String(subject || '').trim().slice(0, 140);
    const cleanMessage = String(message || '').trim().slice(0, 4000);
    const cleanEmail = String(clientEmail || '').trim().slice(0, 120);
    const cleanIdempotencyKey = String(idempotencyKey || '').trim().slice(0, 80) || null;

    if (cleanSubject.length < 3) {
      return res.status(400).json({ ok: false, error: 'يرجى كتابة موضوع واضح للرسالة.' });
    }
    if (cleanMessage.length < 5) {
      return res.status(400).json({ ok: false, error: 'يرجى كتابة نص الرسالة.' });
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ ok: false, error: 'صيغة البريد الإلكتروني غير صحيحة.' });
    }

    // منع التكرار عبر idempotency_key قبل أي عملية أخرى
    if (cleanIdempotencyKey) {
      const { data: existing } = await supabase
        .from('portal_submissions')
        .select('id, reference_code, category, subject, message, attachment_name, status, office_reply, replied_at, created_at')
        .eq('file_id', String(session.fileId))
        .eq('idempotency_key', cleanIdempotencyKey)
        .maybeSingle();

      if (existing) {
        return res.status(200).json({ ok: true, submission: existing, deduplicated: true });
      }
    }

    // حدّ الإرسال من نفس الملف خلال ساعة
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count, error: rateError } = await supabase
      .from('portal_submissions')
      .select('id', { count: 'exact', head: true })
      .eq('file_id', String(session.fileId))
      .gte('created_at', oneHourAgo);

    if (rateError) throw rateError;
    if ((count || 0) >= MAX_SUBMISSIONS_PER_HOUR) {
      return res.status(429).json({
        ok: false,
        error: 'تم إرسال عدة رسائل خلال الساعة الماضية. يرجى الانتظار قليلًا قبل إرسال رسالة جديدة.',
      });
    }

    let attachmentName = null;
    let attachmentPath = null;
    let attachmentMime = null;
    let attachmentSize = null;
    let attachmentSha256 = null;

    if (uploadedAttachment && uploadedAttachment.path && uploadedAttachment.name) {
      const safeFileId = String(session.fileId).replace(/[^a-zA-Z0-9_-]/g, '_');
      const requestedPath = String(uploadedAttachment.path).trim();

      // التحقق من أن المسار يتبع ملف هذه الجلسة فقط
      if (!requestedPath.startsWith(`${safeFileId}/`) || requestedPath.includes('..')) {
        return res.status(400).json({ ok: false, error: 'مسار الملف المرفق غير صالح.' });
      }

      const { data: blob, error: dlError } = await supabase.storage
        .from('portal-attachments')
        .download(requestedPath);

      if (dlError || !blob) {
        return res.status(400).json({ ok: false, error: 'تعذر العثور على الملف المرفق. يرجى إعادة رفعه.' });
      }

      const arrayBuf = await blob.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const detectedMime = detectMimeFromMagicBytes(buffer);

      if (!buffer.length || buffer.length > MAX_FILE_BYTES || !detectedMime) {
        await supabase.storage.from('portal-attachments').remove([requestedPath]).catch(() => {});
        return res.status(400).json({
          ok: false,
          error: 'الملف المرفق غير صالح أو يتجاوز 5 ميجابايت. المسموح: PDF أو JPG/PNG/WebP فقط.',
        });
      }

      attachmentName = sanitizeFileName(uploadedAttachment.name);
      attachmentPath = requestedPath;
      attachmentMime = detectedMime;
      attachmentSize = buffer.length;
      attachmentSha256 = crypto.createHash('sha256').update(buffer).digest('hex');
    }

    const referenceCode = `REQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const insertRecord = {
      reference_code: referenceCode,
      idempotency_key: cleanIdempotencyKey,
      file_type: String(session.fileType || 'judicial'),
      file_id: String(session.fileId),
      file_code: String(session.fileCode),
      client_name: String(session.clientName || 'موكل'),
      client_phone: String(session.phone),
      client_email: cleanEmail || null,
      category: cleanCategory,
      subject: cleanSubject,
      message: cleanMessage,
      attachment_name: attachmentName,
      attachment_path: attachmentPath,
      attachment_mime: attachmentMime,
      attachment_size: attachmentSize,
      attachment_sha256: attachmentSha256,
      status: 'pending',
      notification_status: 'pending',
      notification_attempts: 0,
    };

    const { data: inserted, error: insertError } = await supabase
      .from('portal_submissions')
      .insert([insertRecord])
      .select('id, reference_code, category, subject, message, attachment_name, status, office_reply, replied_at, created_at')
      .single();

    if (insertError || !inserted) {
      if (insertError?.code === '23505' && cleanIdempotencyKey) {
        const { data: existing } = await supabase
          .from('portal_submissions')
          .select('id, reference_code, category, subject, message, attachment_name, status, office_reply, replied_at, created_at')
          .eq('file_id', String(session.fileId))
          .eq('idempotency_key', cleanIdempotencyKey)
          .maybeSingle();
        if (existing) {
          return res.status(200).json({ ok: true, submission: existing, deduplicated: true });
        }
      }
      console.error('portal_submissions insert error:', insertError?.message);
      if (attachmentPath) {
        await supabase.storage.from('portal-attachments').remove([attachmentPath]).catch(() => {});
      }
      return res.status(503).json({
        ok: false,
        error: 'تعذر حفظ الرسالة في النظام مؤقتًا. يرجى المحاولة مرة أخرى.',
      });
    }

    // إرسال إشعار Resend وتسجيل نتيجته في قاعدة البيانات
    const resendKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.CONSULTATION_NOTIFY_EMAIL;
    let notifStatus = 'skipped';
    let notifError = null;

    if (resendKey && notifyEmail) {
      try {
        const replyToken = createReplyToken(inserted.id);
        const replyUrl = `${SITE_URL}/portal-reply?id=${encodeURIComponent(inserted.id)}&token=${encodeURIComponent(replyToken)}`;
        let signedFileUrl = '';
        if (attachmentPath) {
          const { data: signedData } = await supabase.storage
            .from('portal-attachments')
            .createSignedUrl(attachmentPath, 24 * 60 * 60);
          signedFileUrl = signedData?.signedUrl || '';
        }

        const html = `
          <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; line-height: 1.7; color: #102a43; max-width: 600px;">
            <h2 style="margin: 0 0 12px; color: #0b111b;">رسالة جديدة من بوابة العميل (${escapeHtml(referenceCode)})</h2>
            <p style="margin: 0 0 8px;"><strong>العميل:</strong> ${escapeHtml(insertRecord.client_name)}</p>
            <p style="margin: 0 0 8px;"><strong>كود الملف:</strong> ${escapeHtml(insertRecord.file_code)}</p>
            <p style="margin: 0 0 8px;"><strong>الهاتف:</strong> +20${escapeHtml(insertRecord.client_phone)}</p>
            <p style="margin: 0 0 8px;"><strong>التصنيف:</strong> ${escapeHtml(cleanCategory)}</p>
            <p style="margin: 0 0 8px;"><strong>الموضوع:</strong> ${escapeHtml(cleanSubject)}</p>
            <div style="background: #f6f8fa; border-right: 3px solid #b08d57; padding: 12px; margin: 12px 0; border-radius: 6px;">
              ${escapeHtml(cleanMessage).replace(/\n/g, '<br/>')}
            </div>
            ${signedFileUrl ? `<p><a href="${signedFileUrl}" style="color: #102a43; font-weight: bold;">تحميل الملف المرفق (${escapeHtml(attachmentName)}) — صالح 24 ساعة</a></p>` : ''}
            <p style="margin: 18px 0;">
              <a href="${replyUrl}" style="display: inline-block; background: #0b111b; color: #d1ad6b; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: bold;">
                الرد على الرسالة وتحديث حالتها
              </a>
            </p>
            <p style="font-size: 12px; color: #627d98;">صلاحية رابط الرد 72 ساعة. بمجرد كتابة ردك سيظهر في بوابة العميل بحالة «تم الرد».</p>
          </div>
        `;

        const mailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'Jad Elrab Law <onboarding@resend.dev>',
            to: [notifyEmail],
            subject: `بوابة العميل (${insertRecord.file_code}) — ${cleanSubject}`,
            html,
          }),
        });

        if (mailRes.ok) {
          notifStatus = 'sent';
        } else {
          notifStatus = 'failed';
          const errText = await mailRes.text().catch(() => '');
          notifError = `HTTP ${mailRes.status}: ${errText.slice(0, 200)}`;
        }
      } catch (mailErr) {
        notifStatus = 'failed';
        notifError = String(mailErr?.message || 'Resend request error').slice(0, 200);
      }

      await supabase
        .from('portal_submissions')
        .update({
          notification_status: notifStatus,
          notification_attempts: 1,
          last_notification_error: notifError,
        })
        .eq('id', inserted.id);
    }

    return res.status(200).json({ ok: true, submission: inserted });
  } catch (err) {
    console.error('portal-submissions POST error:', err);
    return res.status(500).json({ ok: false, error: 'حدث خطأ غير متوقع أثناء الإرسال.' });
  }
}
