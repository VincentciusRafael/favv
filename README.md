# FAVV Website

Website statis (HTML + Tailwind CDN + Supabase). Tidak perlu build; cukup upload semua file ke hosting (Vercel/Netlify/GitHub Pages).

## Struktur

```
index.html        Beranda (hero, tentang, karya, tim, tombol login admin)
project.html      Halaman "Semua karya" (cari + filter)
admin.html        Panel admin (tambah / ubah / hapus karya)
supabase.sql      Skema tabel + aturan keamanan (RLS) + data awal
asset/            Foto tim
js/
  config.js         URL & key Supabase, nomor WhatsApp
  db.js             Helper bersama: koneksi, getProjects, kartu, filter, cek admin
  app.js            Logika beranda
  project.js        Logika halaman semua karya
  admin.js          Logika panel admin
  auth.js           Tombol & modal login admin di beranda
  tim.js            Bagian tim (slider)
  tailwind-config.js  Warna & font Tailwind
```

## Setup

1. Supabase: buat project > SQL Editor > jalankan `supabase.sql`. (Database lama: jalankan `migrasi-core-mvp.sql` sekali untuk menambah kolom Core MVP.)
2. Authentication > Providers > Email: **matikan "Allow new users to sign up"**. Buat user admin lewat Users > Add user.
3. Jalankan query `insert into admins ...` (ada di bagian bawah `supabase.sql`) dengan email admin.
4. Isi `js/config.js` (URL, anon key, nomor WA).
5. Buka `index.html` (atau deploy). Admin ada di `/admin.html`.

## Catatan

- Urutan muat script di tiap halaman: `supabase-js` → `config.js` → `db.js` → script halaman.
- Kartu karya menampilkan deskripsi yang dipotong 3 baris + "Baca selengkapnya"; klik kartu membuka popup berisi deskripsi lengkap dan Core MVP (satu poin per baris, diisi lewat admin).
- Filter kategori dibuat dari kolom `category` apa adanya (peka huruf besar/kecil), jadi di admin pilih kategori dari dropdown agar tidak terpecah.
