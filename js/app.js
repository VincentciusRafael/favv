// Beranda: menampilkan 9 karya pertama + filter kategori.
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
