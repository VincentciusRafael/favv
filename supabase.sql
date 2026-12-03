-- Jalankan di Supabase > SQL Editor
create table if not exists projects (
  id bigint generated always as identity primary key,
  title text not null,
  category text,
  description text,
  url text not null,
  thumbnail_url text,
  sort_order int default 0,
  created_at timestamptz default now()
);
create table if not exists admins (user_id uuid primary key references auth.users(id) on delete cascade);

alter table projects enable row level security; 
alter table admins enable row level security;

-- Pengunjung (tanpa login) boleh melihat
create policy "public read" on projects for select using (true);
-- Hanya admin yang boleh tambah/ubah/hapus
create policy "admin write" on projects for all
  using (exists (select 1 from admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from admins a where a.user_id = auth.uid()));
create policy "read own admin row" on admins for select using (user_id = auth.uid());

-- Data awal
insert into projects (title, category, description, url, sort_order) values
('AI Software Architect','AI Tool','Asisten AI untuk merancang arsitektur software dari ide sampai diagram.','https://aisoftwarearchitect-sigma.vercel.app/',4),
('Business Pivot','Bisnis','Membantu pebisnis menemukan arah pivot yang tepat berbasis data.','https://businesspivot.vercel.app/',5),
('Contractor Assistant','Konstruksi','Asisten digital untuk kontraktor: estimasi, jadwal, dan dokumen proyek.','https://contractorassistent.vercel.app/',9),
('Sales Opportunity Finder','Sales','Menemukan peluang penjualan baru dengan bantuan AI.','https://salesopportunityfinder.vercel.app/',11);

-- SETELAH membuat user admin di Authentication > Users, jadikan dia admin:
-- insert into admins (user_id) select id from auth.users where email = 'EMAIL_ADMIN_KAMU';
