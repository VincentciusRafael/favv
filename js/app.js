// Beranda: menu mobile, 9 karya pertama + filter kategori.

// Menu hamburger (layar kecil)
(() => {
  const btn = document.getElementById("menuBtn"), menu = document.getElementById("menu");
  if (!btn || !menu) return;
  const set = open => {
    menu.classList.toggle("hidden", !open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    btn.textContent = open ? "✕" : "☰";
  };
  btn.onclick = () => set(menu.classList.contains("hidden"));
  menu.onclick = e => { if (e.target.closest("a")) set(false); };
  document.addEventListener("keydown", e => e.key === "Escape" && set(false));
})();

(async () => {
  const LIMIT = 9;
  const grid = document.getElementById("grid"), filters = document.getElementById("filters"), more = document.getElementById("more");
  const all = await getProjects();

  const render = cat => {
    const list = cat && cat !== "Semua" ? all.filter(p => p.category === cat) : all;
    grid.innerHTML = list.length ? list.slice(0, LIMIT).map(card).join("") : "<p class='text-mut'>Belum ada karya.</p>";
    more.classList.toggle("hidden", list.length <= LIMIT);
    more.querySelector("span").textContent = list.length;
  };

  renderFilters(filters, all, render);
  render();

  const count = document.getElementById("count");
  if (count && all.length) count.textContent = all.length;
  setupWhatsApp();
})();
