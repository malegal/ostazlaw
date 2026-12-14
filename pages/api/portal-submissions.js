import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { getPortalSession, createReplyToken } from '../../lib/portal-session';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx'];
const ALLOWED_CATEGORIES = ['استفسار عن ملف', 'إرسال مستند', 'إخطار سداد', 'أخرى'];
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const MAX_SUBMISSIONS_PER_HOUR = 6;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jadelrablaw.vercel.app';

function hasValidMagicBytes(buffer, fileName) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false;
  const lower = String(fileName || '').toLowerCase();
  if (lower.endsWith('.pdf')) {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (lower.endsWith('.png')) {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (lower.endsWith('.webp')) {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (lower.endsWith('.doc')) {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0 &&
      buffer[4] === 0xa1 &&
      buffer[5] === 0xb1 &&
      buffer[6] === 0x1a &&
      buffer[7] === 0xe1
    );
  }
  if (lower.endsWith('.docx')) {
    return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
  }
  return false;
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
    const { category, subject, message, clientEmail, attachment } = req.body || {};
    const cleanCategory = ALLOWED_CATEGORIES.includes(category) ? category : 'استفسار عن ملف';
    const cleanSubject = String(subject || '').trim().slice(0, 140);
    const cleanMessage = String(message || '').trim().slice(0, 4000);
    const cleanEmail = String(clientEmail || '').trim().slice(0, 120);

    if (cleanSubject.length < 3) {
      return res.status(400).json({ ok: false, error: 'يرجى كتابة موضوع واضح للرسالة.' });
    }
    if (cleanMessage.length < 5) {
      return res.status(400).json({ ok: false, error: 'يرجى كتابة نص الرسالة.' });
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ ok: false, error: 'صيغة البريد الإلكتروني غير صحيحة.' });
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

    if (attachment && attachment.dataBase64 && attachment.name) {
      const safeName = sanitizeFileName(attachment.name);
      const lower = safeName.toLowerCase();
      const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      if (!hasAllowedExt) {
        return res.status(400).json({
          ok: false,
          error: 'نوع الملف غير مدعوم. المسموح: PDF، صور، أو ملفات Word.',
        });
      }
      const base64Data = String(attachment.dataBase64).includes(',')
        ? String(attachment.dataBase64).split(',')[1]
        : String(attachment.dataBase64);
      const buffer = Buffer.from(base64Data, 'base64');

      if (!buffer.length || buffer.length > MAX_FILE_BYTES) {
        return res.status(400).json({
          ok: false,
          error: 'حجم الملف المرفق يجب ألا يتجاوز 3 ميجابايت.',
        });
      }
      if (!hasValidMagicBytes(buffer, lower)) {
        return res.status(400).json({
          ok: false,
          error: 'تعذر التحقق من صيغة الملف المرفق. يرجى اختيار ملف سليم.',
        });
      }

      const objectPath = `${session.fileCode}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from('portal-attachments')
        .upload(objectPath, buffer, {
          contentType: attachment.type || 'application/octet-stream',
          upsert: false,
        });

      if (uploadError) {
        console.error('portal-attachments upload error:', uploadError.message);
        return res.status(503).json({
          ok: false,
          error: 'تعذر رفع الملف المرفق حاليًا. يرجى المحاولة مرة أخرى.',
        });
      }

      attachmentName = safeName;
      attachmentPath = objectPath;
    }

    const referenceCode = `REQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const insertRecord = {
      reference_code: referenceCode,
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
      status: 'pending',
    };

    const { data: inserted, error: insertError } = await supabase
      .from('portal_submissions')
      .insert([insertRecord])
      .select('id, reference_code, category, subject, message, attachment_name, status, office_reply, replied_at, created_at')
      .single();

    if (insertError || !inserted) {
      console.error('portal_submissions insert error:', insertError?.message);
      if (attachmentPath) {
        await supabase.storage.from('portal-attachments').remove([attachmentPath]).catch(() => {});
      }
      return res.status(503).json({
        ok: false,
        error: 'تعذر حفظ الرسالة في النظام مؤقتًا. يرجى المحاولة مرة أخرى.',
      });
    }

    // إشعار عبر Resend يتضمن زر الرد السريع المباشر
    const resendKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.CONSULTATION_NOTIFY_EMAIL;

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
            <p style="font-size: 12px; color: #627d98;">بمجرد كتابة ردك من هذا الرابط، سيظهر مباشرة في بوابة العميل بحالة «تم الرد».</p>
          </div>
        `;

        await fetch('https://api.resend.com/emails', {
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
      } catch (mailErr) {
        console.warn('Portal Resend notify error:', mailErr.message);
      }
    }

    return res.status(200).json({ ok: true, submission: inserted });
  } catch (err) {
    console.error('portal-submissions POST error:', err);
    return res.status(500).json({ ok: false, error: 'حدث خطأ غير متوقع أثناء الإرسال.' });
  }
}
