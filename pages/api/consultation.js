import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '8mb',
    },
  },
};

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx'];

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
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateLimitStore = new Map();

function sanitizeFileName(name) {
  return String(name || 'document')
    .replace(/[^a-zA-Z0-9._-\u0600-\u06FF]/g, '_')
    .slice(0, 100);
}

function generateReferenceCode() {
  return `CON-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }
  entry.count += 1;
  return false;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ ok: false, error: 'الطريقة غير مسموح بها' });
  }

  const clientIp =
    String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
      .split(',')[0]
      .trim();

  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      ok: false,
      error: 'تم إرسال عدة طلبات متتالية. يرجى الانتظار قليلًا أو التواصل عبر واتساب.',
    });
  }

  try {
    const {
      name,
      phone,
      whatsapp,
      email,
      preferredChannel,
      location,
      urgency,
      details,
      attachment,
      consent,
      website_hp,
    } = req.body || {};

    // Honeypot check: bots filling the hidden field get a silent 200 without touching DB
    if (website_hp && String(website_hp).trim().length > 0) {
      return res.status(200).json({ ok: true, referenceCode: 'CON-VERIFIED' });
    }

    if (!name || !phone || !location || !details || !consent) {
      return res.status(400).json({
        ok: false,
        error: 'يرجى استيفاء الحقول الأساسية والموافقة على شروط الإرسال.',
      });
    }

    const phoneDigits = String(phone).replace(/\D/g, '');
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      return res.status(400).json({
        ok: false,
        error: 'يرجى إدخال رقم هاتف صحيح للتواصل.',
      });
    }

    if (String(details).trim().length < 10) {
      return res.status(400).json({
        ok: false,
        error: 'يرجى كتابة وصف مختصر واضح للمسألة القانونية (10 أحرف على الأقل).',
      });
    }

    const trimmedEmail = email ? String(email).trim() : '';
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);
    if (String(preferredChannel || '').includes('بريد') && !emailValid) {
      return res.status(400).json({
        ok: false,
        error: 'يرجى إدخال بريد إلكتروني صحيح عند اختيار التواصل عبر البريد.',
      });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return res.status(503).json({
        ok: false,
        fallbackRequired: true,
        error: 'إعدادات قاعدة البيانات غير مكتملة على الخادم؛ يرجى الإرسال عبر واتساب.',
      });
    }

    const referenceCode = generateReferenceCode();
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    let attachmentPath = null;
    let attachmentName = null;
    let attachmentBase64 = null;
    let attachmentFailed = false;

    if (attachment && attachment.name && attachment.dataBase64) {
      const lowerName = String(attachment.name).toLowerCase();
      const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
      if (!hasAllowedExt) {
        return res.status(400).json({
          ok: false,
          error: 'صيغة الملف غير مدعومة. الصيغ المتاحة: PDF، صور، أو ملفات Word.',
        });
      }

      const cleanBase64 = String(attachment.dataBase64).replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');
      if (buffer.byteLength > MAX_FILE_BYTES) {
        return res.status(400).json({
          ok: false,
          error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (3 ميجابايت).',
        });
      }
      if (!hasValidMagicBytes(buffer, attachment.name)) {
        return res.status(400).json({
          ok: false,
          error: 'محتوى الملف لا يطابق الصيغة المعلنة. يرجى رفع ملف PDF أو صورة أو Word سليم.',
        });
      }

      attachmentName = sanitizeFileName(attachment.name);
      attachmentBase64 = cleanBase64;
      const storagePath = `${referenceCode}/${Date.now()}-${attachmentName}`;
      const { error: uploadError } = await supabase.storage
        .from('consultation-attachments')
        .upload(storagePath, buffer, {
          contentType: attachment.type || 'application/octet-stream',
          upsert: false,
        });

      if (!uploadError) {
        attachmentPath = storagePath;
      } else {
        attachmentFailed = true;
        console.warn('Supabase storage upload warning:', uploadError.message);
      }
    }

    const record = {
      reference_code: referenceCode,
      client_name: String(name).trim(),
      phone: String(phone).trim(),
      whatsapp: String(whatsapp || phone).trim(),
      email: email ? String(email).trim() : null,
      preferred_channel: String(preferredChannel || 'واتساب').trim(),
      location: String(location).trim(),
      urgency: String(urgency || 'عادية').trim(),
      details: String(details).trim(),
      attachment_name: attachmentName,
      attachment_path: attachmentPath,
      status: 'new',
      source: 'website',
    };

    let savedToDatabase = false;
    const { error: dbError } = await supabase.from('website_consultations').insert([record]);
    if (!dbError) {
      savedToDatabase = true;
    } else {
      console.warn('Supabase insert warning:', dbError.message);
    }

    let emailSent = false;
    const resendKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.CONSULTATION_NOTIFY_EMAIL;

    if (resendKey && notifyEmail) {
      try {
        const emailPayload = {
          from: process.env.RESEND_FROM_EMAIL || 'Jad Elrab Law <onboarding@resend.dev>',
          to: [notifyEmail],
          subject: `استشارة جديدة (${referenceCode}) - ${record.client_name}`,
          text: [
            `رقم المرجع: ${referenceCode}`,
            `الاسم / الشركة: ${record.client_name}`,
            `الهاتف: ${record.phone}`,
            `واتساب: ${record.whatsapp}`,
            `البريد: ${record.email || 'غير مذكور'}`,
            `المحافظة: ${record.location}`,
            `الوسيلة المفضلة: ${record.preferred_channel}`,
            `درجة الاستعجال: ${record.urgency}`,
            `المرفق: ${attachmentName || 'لا يوجد'}${attachmentPath ? ` (محفوظ في قيد: ${attachmentPath})` : attachmentFailed ? ' (فشل الرفع الآلي)' : ''}`,
            '',
            'تفاصيل المسألة:',
            record.details,
          ].join('\n'),
        };

        if (attachmentBase64 && attachmentName) {
          emailPayload.attachments = [
            {
              filename: attachmentName,
              content: attachmentBase64,
            },
          ];
        }

        let emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(emailPayload),
        });

        if (!emailRes.ok && emailPayload.attachments) {
          delete emailPayload.attachments;
          emailRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(emailPayload),
          });
        }
        emailSent = emailRes.ok;
      } catch (mailErr) {
        console.warn('Resend notification error:', mailErr.message);
      }
    }

    if (!savedToDatabase && !emailSent) {
      return res.status(503).json({
        ok: false,
        fallbackRequired: true,
        referenceCode,
        error: 'تعذر الحفظ الآلي مؤقتًا؛ يمكنك استكمال الإرسال عبر واتساب المكتب مباشرة.',
      });
    }

    return res.status(200).json({
      ok: true,
      referenceCode,
      savedToDatabase,
      emailSent,
      hasAttachment: Boolean(attachmentPath),
      attachmentFailed,
      warning: attachmentFailed
        ? 'تم حفظ طلبك بنجاح، لكن تعذر رفع الملف المرفق آليًا؛ يمكنك إرساله عبر واتساب المكتب.'
        : null,
    });
  } catch (err) {
    console.error('Consultation API error:', err);
    return res.status(500).json({
      ok: false,
      error: 'حدث خطأ غير متوقع أثناء إرسال الطلب. يرجى المحاولة مرة أخرى أو التواصل عبر واتساب.',
    });
  }
}
