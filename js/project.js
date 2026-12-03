// Halaman "Semua karya": pencarian + filter kategori.
(async () => {
  const grid = document.getElementById("grid"), filters = document.getElementById("filters"), q = document.getElementById("q"), info = document.getElementById("info");
  const all = await getProjects();
  let cat = "Semua";

  const render = () => {
    const k = q.value.trim().toLowerCase();
    const list = all.filter(p => (cat === "Semua" || p.category === cat) &&
      (!k || [p.title, p.description, p.category].some(v => (v || "").toLowerCase().includes(k))));
    grid.innerHTML = list.length ? list.map(card).join("") : "<p class='text-mut'>Tidak ada karya yang cocok.</p>";
    info.textContent = `Menampilkan ${list.length} dari ${all.length} karya`;
  };

  renderFilters(filters, all, c => { cat = c; render(); });
  q.oninput = render;
  render();
  setupWhatsApp();
})();
