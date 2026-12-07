-- ============================================================================
-- تكامل نموذج الاستشارات بالموقع مع قاعدة بيانات نظام «قيد» (Supabase)
-- نفّذ هذا الملف مرة واحدة داخل Supabase SQL Editor
-- ============================================================================

create table if not exists public.website_consultations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  client_name text not null,
  phone text not null,
  whatsapp text,
  email text,
  preferred_channel text not null default 'واتساب',
  location text not null,
  urgency text not null default 'عادية',
  details text not null,
  attachment_name text,
  attachment_path text,
  status text not null default 'new',
  source text not null default 'website',
  created_at timestamptz not null default now()
);

alter table public.website_consultations enable row level security;

-- السماح بإرسال طلبات جديدة من الموقع فقط (دون السماح بقراءة طلبات الآخرين عبر anon key)
drop policy if exists "Allow website consultation insert" on public.website_consultations;
create policy "Allow website consultation insert"
  on public.website_consultations
  for insert
  to anon, authenticated
  with check (true);

-- إنشاء حاوية خاصة ومشفّرة لمرفقات الاستشارات
insert into storage.buckets (id, name, public)
values ('consultation-attachments', 'consultation-attachments', false)
on conflict (id) do nothing;

-- السماح برفع المرفقات من الموقع دون السماح باستعراضها للعموم
drop policy if exists "Allow website attachment upload" on storage.objects;
create policy "Allow website attachment upload"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'consultation-attachments');
