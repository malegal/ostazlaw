-- ============================================================================
-- بوابة العميل المتكاملة: جدول مراسلات وطلبات الموكلين + حاوية المرفقات الخاصة
-- نفّذ هذا الملف داخل Supabase SQL Editor
-- ============================================================================

create table if not exists public.portal_submissions (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  office_id uuid,
  file_type text not null,
  file_id text not null,
  file_code text not null,
  client_name text not null,
  client_phone text not null,
  client_email text,
  category text not null default 'استفسار عن ملف',
  subject text not null,
  message text not null,
  attachment_name text,
  attachment_path text,
  status text not null default 'pending',
  office_reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists portal_submissions_file_idx
  on public.portal_submissions (file_id, client_phone, created_at desc);

create index if not exists portal_submissions_status_idx
  on public.portal_submissions (status, created_at desc);

alter table public.portal_submissions enable row level security;

-- لا توجد سياسات وصول عامة (anon/public)؛ جميع العمليات تمر عبر الخادم فقط.

-- حاوية خاصة للمرفقات المرسلة من بوابة العميل
insert into storage.buckets (id, name, public)
values ('portal-attachments', 'portal-attachments', false)
on conflict (id) do nothing;
