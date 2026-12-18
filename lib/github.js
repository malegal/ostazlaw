import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const REPO_OWNER = process.env.GITHUB_OWNER || 'malegal';
const REPO_NAME = process.env.GITHUB_REPO || 'ostazlaw';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

function encodePathSegments(filePath) {
  return filePath.split('/').map((segment) => encodeURIComponent(segment)).join('/');
}

function isPublishedStatus(data) {
  const status = String(data?.status || 'published').trim().toLowerCase();
  return status !== 'draft' && status !== 'archived';
}

function readLocalFileContent(relativePath) {
  try {
    const fullPath = path.join(process.cwd(), relativePath);
    if (fs.existsSync(fullPath)) {
      return fs.readFileSync(fullPath, 'utf8');
    }
  } catch (err) {
    console.warn(`⚠️ تعذر قراءة الملف المحلي: ${relativePath}`, err.message);
  }
  return null;
}

function getLocalFilesInFolder(folder) {
  try {
    const dirPath = path.join(process.cwd(), folder);
    if (!fs.existsSync(dirPath)) return [];
    return fs
      .readdirSync(dirPath)
      .filter((name) => name.endsWith('.md'))
      .map((name) => ({ name, path: `${folder}/${name}` }));
  } catch (err) {
    console.warn(`⚠️ تعذر قراءة المجلد المحلي: ${folder}`, err.message);
    return [];
  }
}

async function fetchFileContent(filePath) {
  const decodedPath = decodeURIComponent(filePath);
  const safePath = encodePathSegments(decodedPath);
  const url = `https://raw.githubusercontent.com/${REPO_OWNER}/${REPO_NAME}/${BRANCH}/${safePath}`;
  const headers = {};
  if (GITHUB_TOKEN) {
    headers['Authorization'] = `token ${GITHUB_TOKEN}`;
  }
  try {
    const res = await fetch(url, { headers });
    if (res.ok) {
      return await res.text();
    }
  } catch (err) {
    console.warn(`⚠️ تعذر جلب الملف من GitHub: ${filePath}`);
  }

  const localContent = readLocalFileContent(decodedPath);
  if (localContent !== null) {
    return localContent;
  }
  throw new Error(`فشل جلب الملف: ${filePath}`);
}

async function getFilesInFolder(folder) {
  const url = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/contents/${folder}?ref=${BRANCH}`;
  const headers = { Accept: 'application/vnd.github.v3+json' };
  if (GITHUB_TOKEN) headers['Authorization'] = `token ${GITHUB_TOKEN}`;

  try {
    const res = await fetch(url, { headers });
    if (res.ok) {
      const files = await res.json();
      if (Array.isArray(files) && files.length > 0) {
        return files.filter((f) => f.name.endsWith('.md'));
      }
    }
  } catch (err) {
    console.warn(`⚠️ تعذر جلب القائمة من GitHub API (${folder})، سيتم الاعتماد على الملفات المحلية.`);
  }

  return getLocalFilesInFolder(folder);
}

function toStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? '').trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .replace(/^\[|\]$/g, '')
      .split(/[,،]/)
      .map((item) => item.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);
  }
  return [];
}

function safeDate(date) {
  if (!date) return null;
  if (date instanceof Date) return date.toISOString();
  try {
    const d = new Date(date);
    if (!isNaN(d.getTime())) return d.toISOString();
  } catch {}
  return String(date);
}

export async function getAllArticles() {
  try {
    const files = await getFilesInFolder('blog/articles');
    const articles = await Promise.all(
      files.map(async (file) => {
        try {
          const content = await fetchFileContent(file.path);
          const { data, content: bodyText } = matter(content);
          if (!isPublishedStatus(data)) return null;
          const wordCount = String(bodyText || '').trim().split(/\s+/).filter(Boolean).length;
          const readingMinutes = Math.max(1, Math.ceil(wordCount / 180));
          const cleanSlug = decodeURIComponent(file.name).replace(/\.md$/, '');
          return {
            slug: cleanSlug,
            title: data.title || 'بدون عنوان',
            date: safeDate(data.date),
            author: data.author || '',
            category: data.category || 'general',
            description: data.description || '',
            seoKeyword: data.seoKeyword || '',
            tags: toStringArray(data.tags),
            specialties: toStringArray(data.specialties),
            relatedSlugs: toStringArray(data.relatedSlugs),
            image: data.image || '',
            contentType: data.type || 'مقال قانوني',
            readingMinutes,
          };
        } catch (err) {
          console.warn(`⚠️ فشل قراءة الملف: ${file.name}`);
          return null;
        }
      })
    );
    return articles
      .filter(Boolean)
      .sort((a, b) => (a.date && b.date ? new Date(b.date) - new Date(a.date) : 0));
  } catch (error) {
    console.error('❌ خطأ في جلب المقالات:', error);
    return [];
  }
}

export async function getArticleBySlug(slug) {
  try {
    const decodedSlug = decodeURIComponent(slug).trim().replace(/\.md$/, '');
    const filePath = `blog/articles/${decodedSlug}.md`;
    const content = await fetchFileContent(filePath);
    const { data, content: markdown } = matter(content);
    if (!isPublishedStatus(data)) return null;
    return {
      slug: decodedSlug,
      title: data.title || 'بدون عنوان',
      date: safeDate(data.date),
      author: data.author || '',
      category: data.category || 'general',
      description: data.description || '',
      seoKeyword: data.seoKeyword || '',
      tags: toStringArray(data.tags),
      specialties: toStringArray(data.specialties),
      relatedSlugs: toStringArray(data.relatedSlugs),
      image: data.image || '',
      content: markdown,
    };
  } catch (err) {
    console.error(`❌ فشل جلب المقال: ${slug}`, err.message);
    return null;
  }
}

export async function getAllNews() {
  try {
    const files = await getFilesInFolder('blog/news');
    const newsItems = await Promise.all(
      files.map(async (file) => {
        try {
          const content = await fetchFileContent(file.path);
          const { data, content: bodyText } = matter(content);
          if (!isPublishedStatus(data)) return null;
          const wordCount = String(bodyText || '').trim().split(/\s+/).filter(Boolean).length;
          const readingMinutes = Math.max(1, Math.ceil(wordCount / 180));
          const cleanSlug = decodeURIComponent(file.name).replace(/\.md$/, '');
          return {
            slug: cleanSlug,
            title: data.title || 'بدون عنوان',
            date: safeDate(data.date),
            description: data.description || '',
            category: data.category || 'خبر',
            contentType: data.type || 'خبر وتحديث',
            icon: data.icon || 'fa-newspaper',
            tags: data.tags || '',
            image: data.image || '',
            readingMinutes,
          };
        } catch (err) {
          console.warn(`⚠️ فشل قراءة ملف الخبر: ${file.name}`);
          return null;
        }
      })
    );
    return newsItems
      .filter(Boolean)
      .sort((a, b) => (a.date && b.date ? new Date(b.date) - new Date(a.date) : 0));
  } catch (error) {
    console.error('❌ خطأ في جلب الأخبار:', error);
    return [];
  }
}

export async function getNewsBySlug(slug) {
  try {
    const decodedSlug = decodeURIComponent(slug).trim().replace(/\.md$/, '');
    const filePath = `blog/news/${decodedSlug}.md`;
    const content = await fetchFileContent(filePath);
    const { data, content: markdown } = matter(content);
    if (!isPublishedStatus(data)) return null;
    return {
      slug: decodedSlug,
      title: data.title || 'بدون عنوان',
      date: safeDate(data.date),
      description: data.description || '',
      category: data.category || 'خبر',
      icon: data.icon || 'fa-newspaper',
      tags: data.tags || '',
      image: data.image || '',
      content: markdown,
    };
  } catch (err) {
    console.error(`❌ فشل جلب الخبر: ${slug}`, err.message);
    return null;
  }
}
