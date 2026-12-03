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
  const cats = ["Semua", ...new Set(all.map(p => p.category).filter(Boolean))];
  filters.innerHTML = cats.map((c, i) => `<button class="chip ${i ? "" : "on"}">${esc(c)}</button>`).join("");
  filters.onclick = e => {
    if (!e.target.classList.contains("chip")) return;
    filters.querySelectorAll(".chip").forEach(b => b.classList.remove("on"));
    e.target.classList.add("on"); render(e.target.textContent);
  };
  render();
  const c = document.getElementById("count"); if (c && all.length) c.textContent = all.length;
  document.querySelectorAll("[data-wa]").forEach(a => a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo FAVV, saya tertarik dengan layanan konsultan IT.")}`);
})();