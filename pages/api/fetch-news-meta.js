import crypto from 'crypto';
import dns from 'dns/promises';
import net from 'net';

const DEFAULT_ALLOWED_DOMAINS = [
  'egypt.gov.eg',
  'cc.gov.eg',
  'moj.gov.eg',
  'alamiria.com',
  'parliament.gov.eg',
  'sis.gov.eg',
  'youm7.com',
  'ahram.org.eg',
  'almasryalyoum.com',
  'shorouknews.com',
  'masrawy.com',
];

const MAX_HTML_BYTES = 1.5 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 8000;

function getAllowedDomains() {
  const envList = process.env.NEWS_FETCH_ALLOWED_DOMAINS;
  if (!envList) return DEFAULT_ALLOWED_DOMAINS;
  return envList
    .split(',')
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
}

function isAllowedHost(hostname, allowedDomains) {
  const host = String(hostname || '').toLowerCase();
  if (!host || net.isIP(host)) return false;
  return allowedDomains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

function isPrivateOrReservedIp(ip) {
  if (!net.isIP(ip)) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    const [a, b] = parts;
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  const normalized = ip.toLowerCase();
  if (normalized === '::1' || normalized === '::') return true;
  if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
    return true;
  }
  if (normalized.startsWith('::ffff:')) {
    return isPrivateOrReservedIp(normalized.slice(7));
  }
  return false;
}

function safeTokenCompare(provided, expected) {
  const a = crypto.createHash('sha256').update(String(provided || '')).digest();
  const b = crypto.createHash('sha256').update(String(expected || '')).digest();
  return crypto.timingSafeEqual(a, b);
}

function extractMeta(html, propertyOrName) {
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${propertyOrName}["'][^>]+content=["']([^"']+)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${propertyOrName}["']`, 'i'),
  ];
  for (const regex of patterns) {
    const match = html.match(regex);
    if (match && match[1]) return match[1].trim();
  }
  return '';
}

function extractTitle(html) {
  const ogTitle = extractMeta(html, 'og:title');
  if (ogTitle) return ogTitle;
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return titleMatch && titleMatch[1] ? titleMatch[1].trim() : '';
}

function toArabicSlug(text) {
  return String(text || 'خبر-قانوني')
    .trim()
    .replace(/[^\u0600-\u06FFa-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .slice(0, 80);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const expectedToken = process.env.ADMIN_FETCH_TOKEN;
  if (!expectedToken) {
    return res.status(503).json({
      ok: false,
      error: 'ADMIN_FETCH_TOKEN غير مهيأ في متغيرات البيئة.',
    });
  }

  // قراءة التوكن من الترويسة فقط ومقارنته بزمن ثابت
  const providedToken = req.headers['x-admin-token'];
  if (!providedToken || !safeTokenCompare(providedToken, expectedToken)) {
    console.warn('Unauthorized fetch-news-meta attempt');
    return res.status(401).json({ ok: false, error: 'غير مصرح بهذا الإجراء.' });
  }

  const targetUrl = String(req.body?.url || '').trim();
  let parsedUrl;
  try {
    parsedUrl = new URL(targetUrl);
    if (parsedUrl.protocol !== 'https:') {
      throw new Error('HTTPS only');
    }
  } catch {
    return res.status(400).json({ ok: false, error: 'يرجى إدخال رابط صحيح يبدأ بـ https://' });
  }

  const allowedDomains = getAllowedDomains();
  if (!isAllowedHost(parsedUrl.hostname, allowedDomains)) {
    return res.status(403).json({
      ok: false,
      error: 'النطاق المطلوب غير مدرج ضمن المصادر الإخبارية والقانونية المعتمدة.',
    });
  }

  try {
    // التحقق من الـ DNS لمنع الوصول لعناوين الشبكات الداخلية (SSRF)
    const records = await dns.lookup(parsedUrl.hostname, { all: true });
    if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
      return res.status(403).json({ ok: false, error: 'عنوان الخادم غير مسموح به.' });
    }

    const response = await fetch(parsedUrl.toString(), {
      redirect: 'manual',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        'User-Agent': 'JadElrabLaw-EditorialFetcher/1.0',
        Accept: 'text/html,application/xhtml+xml',
      },
    });

    if (response.status >= 300 && response.status < 400) {
      return res.status(400).json({
        ok: false,
        error: 'الرابط يحتوي على إعادة توجيه؛ يرجى إدخال الرابط المباشر النهائي للخبر.',
      });
    }

    if (!response.ok) {
      return res.status(502).json({ ok: false, error: `تعذر قراءة الرابط (HTTP ${response.status})` });
    }

    const contentType = String(response.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
      return res.status(415).json({ ok: false, error: 'نوع المحتوى غير مدعوم؛ يُسمح بصفحات HTML فقط.' });
    }

    const arrayBuf = await response.arrayBuffer();
    if (arrayBuf.byteLength > MAX_HTML_BYTES) {
      return res.status(413).json({ ok: false, error: 'حجم الصفحة يتجاوز الحد المسموح به.' });
    }

    const html = Buffer.from(arrayBuf).toString('utf-8');
    const title = extractTitle(html) || 'مستجد تشريعي وقانوني';
    const description =
      extractMeta(html, 'og:description') ||
      extractMeta(html, 'description') ||
      '';
    const image = extractMeta(html, 'og:image') || '';
    const siteName = extractMeta(html, 'og:site_name') || parsedUrl.hostname;
    const publishedTime =
      extractMeta(html, 'article:published_time') ||
      new Date().toISOString().slice(0, 10);

    const dateStr = String(publishedTime).slice(0, 10);
    const slug = toArabicSlug(title);

    const markdownTemplate = `---
title: "${title.replace(/"/g, '\\"')}"
date: "${dateStr}"
category: "تحديث تشريعي"
description: "${description.replace(/"/g, '\\"')}"
sourceName: "${siteName.replace(/"/g, '\\"')}"
sourceUrl: "${parsedUrl.toString()}"
image: "${image}"
status: "draft"
---

## ملخص الخبر
${description || 'أضف هنا ملخصًا موجزًا للخبر أو القرار المنشور.'}

## تعليق ورأي مكتب جاد الرب للمحاماة
> أضف هنا التحليل القانوني للمكتب، وأثر هذا التطور على الأفراد أو الشركات والمستثمرين.

---
**المصدر الرسمي:** [${siteName}](${parsedUrl.toString()})
`;

    return res.status(200).json({
      ok: true,
      metadata: {
        title,
        description,
        image,
        siteName,
        date: dateStr,
        sourceUrl: parsedUrl.toString(),
        suggestedFilename: `blog/news/${slug}.md`,
      },
      markdownTemplate,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'تعذر جلب بيانات الرابط المطلوب.' });
  }
}
