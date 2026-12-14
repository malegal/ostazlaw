import crypto from 'crypto';

const COOKIE_NAME = 'jadelrab_portal_session';
const SESSION_TTL_SEC = 30 * 60; // 30 دقيقة
const REPLY_TTL_SEC = 14 * 24 * 60 * 60; // 14 يومًا لرابط الرد من البريد

function getSecret(purpose) {
  const base =
    process.env.PORTAL_SESSION_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    '';
  if (!base) {
    throw new Error('Missing PORTAL_SESSION_SECRET or SUPABASE_SERVICE_ROLE_KEY');
  }
  return crypto.createHmac('sha256', base).update(purpose).digest();
}

function signPayload(payloadObj, purpose) {
  const data = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret(purpose)).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyPayload(token, purpose) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', getSecret(purpose)).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

export function setPortalSessionCookie(res, sessionData) {
  const token = signPayload(
    {
      ...sessionData,
      exp: Date.now() + SESSION_TTL_SEC * 1000,
    },
    'portal-session-v1'
  );
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SEC}`,
  ];
  if (isProd) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function clearPortalSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production';
  const attrs = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isProd) attrs.push('Secure');
  res.setHeader('Set-Cookie', attrs.join('; '));
}

export function getPortalSession(req) {
  const cookies = parseCookies(req);
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  return verifyPayload(token, 'portal-session-v1');
}

export function createReplyToken(submissionId) {
  return signPayload(
    {
      id: String(submissionId),
      exp: Date.now() + REPLY_TTL_SEC * 1000,
    },
    'portal-reply-v1'
  );
}

export function verifyReplyToken(token, expectedId) {
  const payload = verifyPayload(token, 'portal-reply-v1');
  if (!payload || !payload.id) return false;
  return String(payload.id) === String(expectedId);
}
