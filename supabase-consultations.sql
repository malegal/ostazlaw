-- ============================================================================
-- تكامل نموذج الاستشارات بالموقع مع قاعدة بيانات نظام «قيد» (Supabase)
-- تحديث أمني (المرحلة الأولى): منع الكتابة والرفع العام عبر anon/authenticated
-- نفّذ هذا الملف داخل Supabase SQL Editor
-- ============================================================================

create table if not exists public.website_consultations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  idempotency_key text unique,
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

alter table public.website_consultations
  add column if not exists idempotency_key text unique;

alter table public.website_consultations enable row level security;

-- إزالة سياسات الإدخال العامة؛ جميع الإضافات تتم عبر API الخادم باستخدام SERVICE_ROLE_KEY فقط
drop policy if exists "Allow website consultation insert" on public.website_consultations;

-- جدول دائم لتقييد معدل طلبات الاستشارة (Rate Limiting) عبر الخادم فقط
create table if not exists public.consultation_attempts (
  id bigint generated always as identity primary key,
  ip text not null,
  created_at timestamptz not null default now()
);

create index if not exists consultation_attempts_ip_created_idx
  on public.consultation_attempts (ip, created_at desc);

alter table public.consultation_attempts enable row level security;

-- إنشاء حاوية خاصة ومشفّرة لمرفقات الاستشارات
insert into storage.buckets (id, name, public)
values ('consultation-attachments', 'consultation-attachments', false)
on conflict (id) do nothing;

-- إزالة سياسات الرفع العامة إلى حاوية المرفقات؛ الرفع يتم عبر الخادم فقط
drop policy if exists "Allow website attachment upload" on storage.objects;
