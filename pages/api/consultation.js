import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4mb',
    },
  },
};

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx'];
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

function getClientIp(req) {
  const raw =
    req.headers['x-real-ip'] ||
    req.headers['x-forwarded-for'] ||
    req.socket?.remoteAddress ||
    'unknown';
  return String(raw).split(',')[0].trim().slice(0, 64);
}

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

function generateReferenceCode() {
  return `CON-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ ok: false, error: 'الطريقة غير مسموح بها' });
  }

  // إلزام مفتاح الخادم السري فقط — دون أي تراجع إلى ANON_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error('Consultation API: missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL');
    return res.status(503).json({
      ok: false,
      fallbackRequired: true,
      error: 'تعذر استقبال الطلبات مؤقتًا؛ يرجى المحاولة بعد قليل أو الاتصال هاتفيًا بالمكتب.',
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const clientIp = getClientIp(req);

  try {
    // تقييد معدل الطلبات الدائم عبر قاعدة البيانات (يفشل مغلقًا عند تعذر الفحص)
    const since = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
    const { count, error: countError } = await supabase
      .from('consultation_attempts')
      .select('id', { count: 'exact', head: true })
      .eq('ip', clientIp)
      .gte('created_at', since);

    if (countError) {
      console.error('Consultation rate-limit check failed:', countError.message);
      return res.status(503).json({
        ok: false,
        fallbackRequired: true,
        error: 'تعذر التحقق من الخدمة مؤقتًا؛ يرجى المحاولة بعد قليل أو الاتصال هاتفيًا بالمكتب.',
      });
    }

    if ((count || 0) >= RATE_LIMIT_MAX) {
      return res.status(429).json({
        ok: false,
        error: 'تم إرسال عدة طلبات متتالية. يرجى الانتظار بضع دقائق قبل إرسال طلب جديد.',
      });
    }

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
      idempotencyKey,
    } = req.body || {};

    // Honeypot ضد البوتات
    if (website_hp && String(website_hp).trim() !== '') {
      return res.status(200).json({ ok: true, referenceCode: generateReferenceCode() });
    }

    if (!consent) {
      return res.status(400).json({
        ok: false,
        error: 'يجب الإقرار بصحة البيانات والموافقة على سياسة الخصوصية قبل الإرسال.',
      });
    }

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ ok: false, error: 'يرجى إدخال الاسم أو اسم الشركة.' });
    }

    const cleanPhone = String(phone || '').replace(/\s+/g, '').trim();
    if (!/^[+]?[0-9\-()]{8,20}$/.test(cleanPhone)) {
      return res.status(400).json({ ok: false, error: 'يرجى إدخال رقم هاتف صحيح للتواصل.' });
    }

    if (!location || String(location).trim().length < 2) {
      return res.status(400).json({ ok: false, error: 'يرجى تحديد المحافظة أو الدولة.' });
    }

    if (!details || String(details).trim().length < 10) {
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

    // منع التكرار عبر idempotencyKey إن وُجد
    const cleanIdempotency = idempotencyKey
      ? String(idempotencyKey).trim().slice(0, 64)
      : null;

    if (cleanIdempotency) {
      const { data: existing } = await supabase
        .from('website_consultations')
        .select('reference_code')
        .eq('idempotency_key', cleanIdempotency)
        .maybeSingle();
      if (existing?.reference_code) {
        return res.status(200).json({
          ok: true,
          referenceCode: existing.reference_code,
          savedToDatabase: true,
          deduplicated: true,
        });
      }
    }

    // تسجيل المحاولة في السجل الدائم
    await supabase.from('consultation_attempts').insert({ ip: clientIp });

    const referenceCode = generateReferenceCode();
    let attachmentPath = null;
    let attachmentName = null;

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
      const storagePath = `${referenceCode}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${attachmentName}`;
      const { error: uploadError } = await supabase.storage
        .from('consultation-attachments')
        .upload(storagePath, buffer, {
          contentType: attachment.type || 'application/octet-stream',
          upsert: false,
        });

      if (uploadError) {
        console.error('Supabase storage upload error:', uploadError.message);
        return res.status(502).json({
          ok: false,
          error: 'تعذر حفظ الملف المرفق. يرجى المحاولة مرة أخرى أو إرسال الطلب بدون مرفق.',
        });
      }
      attachmentPath = storagePath;
    }

    const record = {
      reference_code: referenceCode,
      idempotency_key: cleanIdempotency,
      client_name: String(name).trim().slice(0, 150),
      phone: cleanPhone,
      whatsapp: String(whatsapp || cleanPhone).trim().slice(0, 30),
      email: trimmedEmail || null,
      preferred_channel: String(preferredChannel || 'هاتف').trim().slice(0, 40),
      location: String(location).trim().slice(0, 100),
      urgency: String(urgency || 'عادية').trim().slice(0, 40),
      details: String(details).trim().slice(0, 5000),
      attachment_name: attachmentName,
      attachment_path: attachmentPath,
      status: 'new',
      source: 'website',
    };

    const { error: dbError } = await supabase.from('website_consultations').insert([record]);
    if (dbError) {
      console.error('Supabase consultation insert error:', dbError.message);
      if (attachmentPath) {
        await supabase.storage.from('consultation-attachments').remove([attachmentPath]).catch(() => {});
      }
      return res.status(503).json({
        ok: false,
        fallbackRequired: true,
        error: 'تعذر حفظ طلبك في النظام مؤقتًا. يرجى المحاولة مرة أخرى أو الاتصال هاتفيًا بالمكتب.',
      });
    }

    // إشعار مختصر فقط للمكتب عبر Resend (دون إرفاق مستندات حساسة أو تفاصيل القضية كاملة)
    let emailSent = false;
    const resendKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.CONSULTATION_NOTIFY_EMAIL;

    if (resendKey && notifyEmail) {
      try {
        const emailPayload = {
          from: process.env.RESEND_FROM_EMAIL || 'Jad Elrab Law <onboarding@resend.dev>',
          to: [notifyEmail],
          subject: `طلب استشارة أولية (${referenceCode}) - ${record.client_name}`,
          text: [
            `وصل طلب استشارة قانونية أولية جديد وحُفظ في قاعدة البيانات.`,
            `رقم المرجع: ${referenceCode}`,
            `الاسم / الشركة: ${record.client_name}`,
            `الهاتف: ${record.phone}`,
            `المحافظة / الدولة: ${record.location}`,
            `وسيلة التواصل المفضلة: ${record.preferred_channel}`,
            `درجة الاستعجال: ${record.urgency}`,
            `مرفق: ${attachmentPath ? 'نعم (محفوظ في المخزن الخاص)' : 'لا يوجد'}`,
            '',
            'يرجى مراجعة التفاصيل الكاملة والمرفقات من لوحة قيد / Supabase.',
          ].join('\n'),
        };

        const emailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(emailPayload),
        });
        emailSent = emailRes.ok;
      } catch (mailErr) {
        console.warn('Resend notification error:', mailErr.message);
      }
    }

    return res.status(200).json({
      ok: true,
      referenceCode,
      savedToDatabase: true,
      emailSent,
      hasAttachment: Boolean(attachmentPath),
      attachmentFailed: false,
      warning: null,
    });
  } catch (err) {
    console.error('Consultation API error:', err);
    return res.status(500).json({
      ok: false,
      error: 'حدث خطأ غير متوقع أثناء إرسال الطلب. يرجى المحاولة مرة أخرى أو الاتصال هاتفيًا بالمكتب.',
    });
  }
}
