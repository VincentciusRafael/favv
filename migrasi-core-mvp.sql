-- Migrasi untuk database yang SUDAH berjalan (jalankan sekali di Supabase > SQL Editor).
-- Menambah kolom Core MVP. Kolom 'description' dipakai sebagai deskripsi panjang (tidak perlu diubah).
alter table projects add column if not exists core_mvp text;
