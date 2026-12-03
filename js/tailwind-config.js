// Konfigurasi Tailwind untuk semua halaman (dimuat tepat setelah cdn.tailwindcss.com).
// Palet light: Color Hunt  #F4BAA3 · #F4F0E2 · #A6C8E2 · #619DC6
tailwind.config = {
  theme: {
    extend: {
      colors: {
        bg:   "#F4F0E2",  // krem  : latar halaman
        card: "#FFFDF8",  // krem terang : kartu
        line: "#E6DFCB",  // garis halus
        ink:  "#1B3550",  // teks utama (biru tua)
        mut:  "#5F7487",  // teks sekunder
        c:    "#619DC6",  // biru   : aksen utama / tombol
        deep: "#2F6A97",  // biru tua: aksen untuk teks (kontras aman)
        c2:   "#F4BAA3",  // peach  : aksen kedua
        sky:  "#A6C8E2"   // biru muda
      },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"], head: ["Space Grotesk", "sans-serif"] },
      boxShadow: { soft: "0 10px 30px -12px rgba(47,106,151,.28)", pop: "0 18px 40px -14px rgba(47,106,151,.40)" }
    }
  }
};
