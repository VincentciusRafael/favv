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
  const cats = ["Semua", ...new Set(all.map(p => p.category).filter(Boolean))];
  filters.innerHTML = cats.map((c, i) => `<button class="chip ${i ? "" : "on"}">${esc(c)}</button>`).join("");
  filters.onclick = e => {
    if (!e.target.classList.contains("chip")) return;
    filters.querySelectorAll(".chip").forEach(b => b.classList.remove("on"));
    e.target.classList.add("on"); cat = e.target.textContent; render();
  };
  q.oninput = render; render();
  document.querySelectorAll("[data-wa]").forEach(a => a.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo FAVV, saya tertarik dengan layanan konsultan IT.")}`);
})();