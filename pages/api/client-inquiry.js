import { createClient } from '@supabase/supabase-js';

const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 8;
const inquiryRateStore = new Map();

function checkRateLimit(key) {
  const now = Date.now();
  const entry = inquiryRateStore.get(key);
  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    inquiryRateStore.set(key, { windowStart: now, count: 1 });
    return false;
  }
  if (entry.count >= RATE_MAX_ATTEMPTS) return true;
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

  const { phone, code } = req.body || {};
  const digits = String(phone || '').replace(/\D/g, '');
  const localPhone = digits.replace(/^20/, '').replace(/^0/, '');
  const cleanCode = String(code || '').trim().toUpperCase();

  if (!localPhone || !cleanCode) {
    return res.status(400).json({ ok: false, error: 'يرجى إدخال رقم الهاتف والكود.' });
  }

  if (checkRateLimit(`ip:${clientIp}`) || checkRateLimit(`phone:${localPhone}`)) {
    return res.status(429).json({
      ok: false,
      error: 'تكررت المحاولات غير الصحيحة. يرجى الانتظار بضع دقائق ثم المحاولة مجددًا.',
    });
  }

  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://mgvyieyismzzvdejsvcv.supabase.co';
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1ndnlpZXlpc216enZkZWpzdmN2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1NDI2NTMsImV4cCI6MjA5OTExODY1M30.xE-K83Ku3ei3GlFkwKivtBzGMDyK60R6MnYr2eEFz-I';

  try {
    const supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false },
    });

    const phoneVariants = [
      ...new Set([digits, `20${localPhone}`, `0${localPhone}`].filter(Boolean)),
    ];

    for (const phoneVariant of phoneVariants) {
      const { data, error } = await supabase.rpc('get_portal_file_data', {
        p_phone: phoneVariant,
        p_code: cleanCode,
      });
      if (!error && data && data.file) {
        return res.status(200).json({ ok: true, data });
      }
    }

    return res.status(404).json({
      ok: false,
      error: 'لم نجد ملفًا بهذه البيانات. تأكد من رقم الهاتف والكود ثم حاول مرة أخرى.',
    });
  } catch (err) {
    console.error('Client inquiry API error:', err);
    return res.status(500).json({
      ok: false,
      error: 'تعذر الاستعلام مؤقتًا. يرجى المحاولة بعد قليل.',
    });
  }
}
