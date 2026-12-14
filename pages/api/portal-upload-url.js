import crypto from 'crypto';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { getPortalSession } from '../../lib/portal-session';

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'];
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 ميجابايت

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ ok: false, error: 'الطريقة غير مسموح بها' });
  }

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

  const { fileName, fileSize } = req.body || {};
  const ext = path.extname(String(fileName || '').trim()).toLowerCase();
  const sizeNum = Number(fileSize);

  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return res.status(400).json({
      ok: false,
      error: 'نوع الملف غير مدعوم. المسموح: PDF أو صور (JPG, PNG, WebP) فقط.',
    });
  }

  if (!Number.isFinite(sizeNum) || sizeNum <= 0 || sizeNum > MAX_FILE_BYTES) {
    return res.status(400).json({
      ok: false,
      error: 'حجم الملف يجب ألا يتجاوز 5 ميجابايت.',
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  // مسار التخزين يعتمد على fileId الداخلي + UUID عشوائي (لا يعتمد على كود الملف وحده)
  const safeFileId = String(session.fileId).replace(/[^a-zA-Z0-9_-]/g, '_');
  const objectPath = `${safeFileId}/${crypto.randomUUID()}${ext}`;

  const { data, error } = await supabase.storage
    .from('portal-attachments')
    .createSignedUploadUrl(objectPath);

  if (error || !data?.signedUrl) {
    console.error('createSignedUploadUrl error:', error?.message);
    return res.status(503).json({
      ok: false,
      error: 'تعذر تجهيز رابط الرفع الآمن. يرجى المحاولة مرة أخرى.',
    });
  }

  return res.status(200).json({
    ok: true,
    signedUrl: data.signedUrl,
    path: data.path || objectPath,
  });
}
