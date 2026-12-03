# FAVV Website
1. Supabase: buat project > SQL Editor > jalankan `supabase.sql`.
2. Authentication > Providers > Email: **matikan "Allow new users to sign up"**. Buat user admin lewat Users > Add user.
3. Jalankan query `insert into admins ...` (ada di bagian bawah supabase.sql) dengan email admin.
4. Isi `js/config.js` (URL, anon key, nomor WA).
5. Buka `index.html` (atau deploy ke Vercel/Netlify). Admin di `/admin.html`.
