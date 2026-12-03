// Isi dengan data dari Supabase > Project Settings > API
const SUPABASE_URL = "https://mrntwrwbnbinvwsldqzm.supabase.co";      // contoh: https://xxxx.supabase.co
const SUPABASE_ANON_KEY = "sb_publishable_D1VPJCg9QiNH7Ark3tKAAA_MFYpm1om"; // publishable / anon public key (aman dipakai di frontend)
const WA_NUMBER = "6285954584658"; // nomor WhatsApp untuk tombol kontak

// Data contoh dipakai otomatis jika Supabase belum diisi
const SEED_PROJECTS = [
  {id:1,title:"AI Software Architect",category:"AI Tool",description:"Asisten AI untuk merancang arsitektur software dari ide sampai diagram.",url:"https://aisoftwarearchitect-sigma.vercel.app/"},
  {id:2,title:"Business Pivot",category:"Bisnis",description:"Membantu pebisnis menemukan arah pivot yang tepat berbasis data.",url:"https://businesspivot.vercel.app/"},
  {id:3,title:"Contractor Assistant",category:"Konstruksi",description:"Asisten digital untuk kontraktor: estimasi, jadwal, dan dokumen proyek.",url:"https://contractorassistent.vercel.app/"},
  {id:4,title:"Sales Opportunity Finder",category:"Sales",description:"Menemukan peluang penjualan baru dengan bantuan AI.",url:"https://salesopportunityfinder.vercel.app/"}
];
