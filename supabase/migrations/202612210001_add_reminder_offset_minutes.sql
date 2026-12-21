-- PetCare+: dukungan pengingat agenda dalam satuan menit.
-- Jalankan sekali melalui Supabase SQL Editor sebelum memakai pilihan
-- 10 menit, 30 menit, 1 jam, dan 1 hari pada form Schedule.

alter table public.care_reminders
add column if not exists offset_minutes integer;

-- Migrasikan pengingat lama H-7/H-2/H-1/Hari-H ke format menit.
update public.care_reminders
set offset_minutes = coalesce(days_before, 0) * 1440
where offset_minutes is null;

alter table public.care_reminders
alter column offset_minutes set default 0;

alter table public.care_reminders
alter column offset_minutes set not null;

alter table public.care_reminders
add constraint care_reminders_offset_minutes_nonnegative
check (offset_minutes >= 0);
