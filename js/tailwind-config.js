// Konfigurasi Tailwind untuk semua halaman (dimuat tepat setelah cdn.tailwindcss.com).
tailwind.config = {
  theme: {
    extend: {
      colors: { bg: "#070b18", card: "#0f1630", line: "#1e2a52", mut: "#8f9bc4", c: "#22d3ee", c2: "#6366f1" },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"], head: ["Space Grotesk", "sans-serif"] }
    }
  }
};
