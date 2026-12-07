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

  const providedToken = req.headers['x-admin-token'] || req.body?.token;
  if (providedToken !== expectedToken) {
    return res.status(401).json({ ok: false, error: 'غير مصرح بهذا الإجراء.' });
  }

  const targetUrl = String(req.body?.url || '').trim();
  let parsedUrl;
  try {
    parsedUrl = new URL(targetUrl);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error('Invalid protocol');
  } catch {
    return res.status(400).json({ ok: false, error: 'يرجى إدخال رابط صحيح يبدأ بـ https://' });
  }

  try {
    const response = await fetch(parsedUrl.toString(), {
      headers: {
        'User-Agent': 'JadElrabLaw-EditorialFetcher/1.0',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!response.ok) {
      return res.status(502).json({ ok: false, error: `تعذر قراءة الرابط (HTTP ${response.status})` });
    }

    const html = await response.text();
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
    return res.status(500).json({ ok: false, error: err.message });
  }
}
