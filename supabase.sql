-- Jalankan di Supabase > SQL Editor
create table if not exists projects (
  id bigint generated always as identity primary key,
  title text not null,
  category text,
  description text,   -- deskripsi panjang (boleh beberapa paragraf)
  core_mvp text,      -- satu poin per baris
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
insert into projects (title, category, description, core_mvp, url, sort_order) values
('AI Software Architect','AI Tool',
 'AI Software Architect adalah asisten berbasis AI yang membantu developer, mahasiswa, dan founder merancang arsitektur software dari nol. Kamu cukup menceritakan ide produknya, lalu AI menyusun komponen sistem, pilihan teknologi, alur data, sampai diagram arsitektur yang siap dibahas bersama tim.

Tujuannya sederhana: memangkas waktu yang biasanya habis untuk diskusi awal dan riset teknologi, sehingga tim bisa langsung masuk ke tahap membangun.',
 'Input ide atau kebutuhan produk dalam bahasa sehari-hari
Rekomendasi arsitektur dan tech stack otomatis
Diagram arsitektur yang bisa langsung dilihat
Penjelasan alasan di balik tiap pilihan teknologi',
 'https://aisoftwarearchitect-sigma.vercel.app/',4),
('Business Pivot','Bisnis',
 'Business Pivot membantu pebisnis yang bisnisnya mulai stagnan untuk menemukan arah pivot yang tepat. Alih-alih menebak, pengguna mengisi kondisi bisnisnya saat ini, lalu aplikasi menganalisis dan menyajikan opsi pivot beserta pertimbangan risikonya.

Cocok untuk UMKM, startup tahap awal, dan mahasiswa yang sedang mengembangkan ide bisnis.',
 'Form kondisi bisnis saat ini (produk, pasar, masalah)
Analisis berbasis data untuk menilai kebutuhan pivot
Rekomendasi arah pivot beserta risiko dan peluangnya
Ringkasan langkah awal yang bisa langsung dijalankan',
 'https://businesspivot.vercel.app/',5),
('Contractor Assistant','Konstruksi',
 'Contractor Assistant adalah asisten digital untuk kontraktor yang ingin mengelola proyek tanpa tumpukan kertas dan spreadsheet yang berantakan. Estimasi biaya, jadwal pekerjaan, dan dokumen proyek dikumpulkan di satu tempat sehingga mudah dipantau dan dibagikan ke klien.

Dibuat agar kontraktor kecil dan menengah bisa bekerja lebih rapi dan terlihat profesional di mata klien.',
 'Estimasi biaya proyek (RAB) otomatis
Penjadwalan pekerjaan dan pelacakan progres
Pembuatan dokumen proyek siap kirim
Satu dashboard untuk memantau semua proyek',
 'https://contractorassistent.vercel.app/',9),
('Sales Opportunity Finder','Sales',
 'Sales Opportunity Finder membantu tim sales menemukan peluang penjualan baru dengan bantuan AI. Pengguna menjelaskan produk dan target pasarnya, lalu aplikasi mencari dan menyaring calon pelanggan yang paling potensial, lengkap dengan saran pendekatan awalnya.

Dengan begitu, waktu sales tidak habis untuk mencari prospek dan bisa difokuskan untuk closing.',
 'Input profil produk dan target pasar
Daftar calon pelanggan potensial hasil penyaringan AI
Skor prioritas untuk tiap peluang
Saran pesan atau pendekatan pertama ke prospek',
 'https://salesopportunityfinder.vercel.app/',11);

-- SETELAH membuat user admin di Authentication > Users, jadikan dia admin:
-- insert into admins (user_id) select id from auth.users where email = 'EMAIL_ADMIN_KAMU';
