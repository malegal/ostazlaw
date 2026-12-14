import { createClient } from '@supabase/supabase-js';
import { setPortalSessionCookie, clearPortalSessionCookie } from '../../lib/portal-session';

// بلا قيم افتراضية: إن غابت المتغيرات يفشل الطلب ولا يتراجع إلى مفتاح أضعف.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// حدّ المحاولات الفاشلة لكل IP حقيقي للزائر (يُحسب من جدول portal_attempts).
// حدّ رقم الهاتف موجود داخل دالة قاعدة البيانات نفسها (get_portal_file_data)،
// فيبقى فعّالًا حتى لو استُدعيت الدالة مباشرة.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_IP = 20;

// شكل عام للكود: حروف وأرقام وشرطات (يقبل MJ-7K9P2M وكذلك JELR-2026-0042).
const CODE_RE = /^[A-Z0-9][A-Z0-9-]{3,39}$/;

const MSG_NOT_FOUND =
  'لم نجد ملفًا بهذه البيانات. تأكد من رقم الهاتف والكود ثم حاول مرة أخرى.';
const MSG_RATE =
  'تكررت المحاولات غير الصحيحة. يرجى الانتظار بضع دقائق ثم المحاولة مجددًا.';
const MSG_SERVER = 'تعذر الاستعلام مؤقتًا. يرجى المحاولة بعد قليل.';

function getClientIp(req) {
  // على Vercel تضبط المنصة x-real-ip من الاتصال الفعلي.
  const raw =
    req.headers['x-real-ip'] ||
    req.headers['x-forwarded-for'] ||
    req.socket?.remoteAddress ||
    'unknown';
  return String(raw).split(',')[0].trim().slice(0, 64);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'DELETE') {
    clearPortalSessionCookie(res);
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST', 'DELETE']);
    return res.status(405).json({ ok: false, error: 'الطريقة غير مسموح بها' });
  }

  if (!SUPABASE_URL || !SERVICE_KEY) {
    console.error('Client inquiry: missing Supabase environment variables');
    return res.status(500).json({ ok: false, error: MSG_SERVER });
  }

  const { phone, code } = req.body || {};
  const digits = String(phone || '').replace(/\D/g, '').slice(0, 15);
  const localPhone = digits.replace(/^20/, '').replace(/^0/, '');
  const cleanCode = String(code || '').trim().toUpperCase().slice(0, 40);

  if (!localPhone || !cleanCode) {
    return res.status(400).json({ ok: false, error: 'يرجى إدخال رقم الهاتف والكود.' });
  }

  // مدخلات بصيغة غير معقولة لا تصل لقاعدة البيانات، وتُعامل كأنها غير موجودة.
  if (!/^\d{8,10}$/.test(localPhone) || !CODE_RE.test(cleanCode)) {
    return res.status(404).json({ ok: false, error: MSG_NOT_FOUND });
  }

  const ip = getClientIp(req);
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false },
  });

  try {
    // 1) حدّ الـ IP قبل أي محاولة تحقق. إن تعذّر الفحص نمنع الطلب (فشل مغلق).
    const since = new Date(Date.now() - WINDOW_MS).toISOString();
    const { count, error: countError } = await supabase
      .from('portal_attempts')
      .select('id', { count: 'exact', head: true })
      .eq('ip', ip)
      .eq('ok', false)
      .gte('created_at', since);
    if (countError) throw countError;

    if ((count || 0) >= MAX_FAILS_PER_IP) {
      return res.status(429).json({ ok: false, error: MSG_RATE });
    }

    // 2) التحقق عبر الدالة (حدّ الهاتف داخلها).
    const phoneVariants = [
      ...new Set([digits, `20${localPhone}`, `0${localPhone}`].filter(Boolean)),
    ];

    let found = null;
    for (const variant of phoneVariants) {
      const { data, error } = await supabase.rpc('get_portal_file_data', {
        p_phone: variant,
        p_code: cleanCode,
      });
      if (!error && data && data.file) {
        found = data;
        break;
      }
    }

    // 3) سجل كل محاولة (ناجحة أو فاشلة)، وهو أيضًا سجل دخول للمراجعة.
    const { error: logError } = await supabase
      .from('portal_attempts')
      .insert({ phone: localPhone, ip, ok: Boolean(found) });
    if (logError) console.error('portal_attempts insert failed:', logError.message);

    if (found) {
      const file = found.file || {};
      const resolvedCode =
        file.case_code || file.file_code || file.main_file_code || cleanCode;
      setPortalSessionCookie(res, {
        fileId: String(file.id || resolvedCode),
        fileType: found.file_type || 'judicial',
        fileCode: String(resolvedCode),
        clientName: String(file.client_name || 'موكل'),
        phone: localPhone,
      });
      return res.status(200).json({ ok: true, data: found });
    }
    return res.status(404).json({ ok: false, error: MSG_NOT_FOUND });
  } catch (err) {
    console.error('Client inquiry API error:', err);
    return res.status(500).json({ ok: false, error: MSG_SERVER });
  }
}
