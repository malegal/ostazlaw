#!/usr/bin/env node
/**
 * إرسال روابط الموقع إلى IndexNow (Bing وYandex وNaver وSeznam؛ جوجل لا تدعمه).
 *
 * الاستخدام (يتطلب Node 18 فأعلى):
 *   node scripts/indexnow.js                     # كل روابط sitemap.xml
 *   node scripts/indexnow.js /about /contact     # روابط محددة فقط (مسارات أو روابط كاملة)
 *
 * شروط قبل التشغيل:
 *  1) ملف المفتاح public/<KEY>.txt منشور فعلاً على الموقع ويفتح على الجذر ويحتوي المفتاح فقط.
 *  2) الموقع منشور بعد آخر تعديل (انتظر اكتمال نشر Vercel).
 *  3) لا ترسل صفحات غير مفهرسة (مثل client-inquiry). الخريطة الحالية لا تحتويها.
 */
const SITE_URL = process.env.SITE_URL || 'https://jadelrablaw.vercel.app';
const KEY = '9badad61c86240aea9bc86bcf95f23b7';
const ENDPOINT = 'https://api.indexnow.org/IndexNow';

async function urlsFromSitemap() {
  const res = await fetch(`${SITE_URL}/sitemap.xml`);
  if (!res.ok) throw new Error(`تعذّر جلب الخريطة: HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

function normalize(arg) {
  return arg.startsWith('http') ? arg : `${SITE_URL}${arg.startsWith('/') ? '' : '/'}${arg}`;
}

async function main() {
  const host = new URL(SITE_URL).host;
  const args = process.argv.slice(2);
  const urlList = args.length ? args.map(normalize) : await urlsFromSitemap();
  const bad = urlList.filter((u) => new URL(u).host !== host);
  if (bad.length) throw new Error(`روابط لا تتبع النطاق ${host}:\n${bad.join('\n')}`);

  const body = {
    host,
    key: KEY,
    keyLocation: `${SITE_URL}/${KEY}.txt`,
    urlList,
  };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });

  const meanings = {
    200: 'تم الإرسال بنجاح',
    202: 'تم الاستلام، والتحقق من المفتاح قيد المعالجة',
    400: 'صيغة الطلب غير صحيحة',
    403: 'المفتاح غير صالح (الملف غير موجود أو لا يحتوي المفتاح)',
    422: 'الروابط لا تتبع النطاق أو المفتاح لا يطابق',
    429: 'طلبات كثيرة جداً، أعد المحاولة لاحقاً',
  };
  console.log(`HTTP ${res.status}: ${meanings[res.status] || res.statusText}`);
  console.log(`عدد الروابط المرسلة: ${urlList.length}`);
  if (res.status >= 400) process.exit(1);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
