-- ============================================================================
-- تحصين بوابة العميل (P0): منع التكرار، تتبع إشعارات البريد، وتقييد حاوية المرفقات
-- نفّذ هذا الملف داخل Supabase SQL Editor
-- ============================================================================

alter table public.portal_submissions
  add column if not exists idempotency_key text,
  add column if not exists notification_status text not null default 'pending',
  add column if not exists notification_attempts integer not null default 0,
  add column if not exists last_notification_error text,
  add column if not exists attachment_mime text,
  add column if not exists attachment_size integer,
  add column if not exists attachment_sha256 text;

create unique index if not exists portal_submissions_idempotency_idx
  on public.portal_submissions (file_id, idempotency_key)
  where idempotency_key is not null;

-- تقييد حاوية المرفقات: 5 ميجابايت كحد أقصى وPDF/صور فقط
update storage.buckets
set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
where id = 'portal-attachments';
