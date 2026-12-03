// Bagian Tim: slider otomatis. Sentuh/klik kartu -> muncul pop up profil anggota.
// Edit isi TEAM di bawah untuk mengganti data (desc & focus bebas diubah).
(() => {
  const TEAM = [
    { name: "Vincent", nick: "Kicentt", role: "Business Process & Enterprise Analyst", photo: "asset/cent.JPG",
      desc: "Memetakan alur bisnis dan kebutuhan klien menjadi spesifikasi yang jelas sebelum produk dibangun.",
      focus: ["Proses bisnis", "Requirement", "Enterprise system"] },
    { name: "Awan", nick: "Awoga", role: "UI/UX & Product Experience Designer", photo: "asset/wan.jpeg",
      desc: "Merancang pengalaman produk yang rapi, mudah dipakai, dan enak dilihat.",
      focus: ["UI/UX", "Prototype", "Design system"] },
    { name: "Putra", nick: "Sensei", role: "Full-Stack Product Architect & Tech Lead", photo: "asset/put.jpeg",
      desc: "Memimpin arsitektur teknis dan membangun produk dari front-end sampai back-end.",
      focus: ["Full-stack", "Arsitektur", "Tech lead"] },
    { name: "Vereus", nick: "Ko Ver", role: "Venture & Industrial Strategy Lead", photo: "asset/ver.jpeg",
      desc: "Menjaga arah venture supaya produk punya model bisnis dan strategi industri yang masuk akal.",
      focus: ["Strategi venture", "Industri", "Model bisnis"] },
    { name: "Fikri", nick: "Vi", role: "Product Manager & Growth Lead", photo: "asset/vi.jpeg",
      desc: "Mengatur roadmap produk dan strategi pertumbuhan agar produk benar-benar sampai ke pengguna.",
      focus: ["Product management", "Growth", "Roadmap"] },
  ];
  const sec = document.getElementById("tim");
  if (!sec) return;
  const N = TEAM.length;

  document.head.insertAdjacentHTML("beforeend", `<style>
  .tm-wrap{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
  .tm-track{display:flex;width:max-content;animation:tm 40s linear infinite}
  .tm-wrap:focus-within .tm-track,.tm-wrap.paused .tm-track{animation-play-state:paused}
  @media (hover:hover){.tm-wrap:hover .tm-track{animation-play-state:paused}}
  @keyframes tm{to{transform:translateX(-50%)}}
  .tm-card{position:relative;z-index:1;display:block;cursor:pointer;font:inherit;transition:transform .3s ease,border-color .3s,box-shadow .3s}
  .tm-card .tm-hint{display:inline-block;margin-top:.75rem;font-size:.75rem;font-weight:600;color:#2F6A97;opacity:.0;transform:translateY(4px);transition:all .25s}
  .tm-card:focus-visible{outline:2px solid #619DC6;outline-offset:3px}
  @media (hover:hover){
    .tm-card:hover{z-index:2;border-color:#619DC6;transform:scale(1.08);box-shadow:0 18px 44px -10px #619DC680}
    .tm-card:hover .tm-hint{opacity:1;transform:none}
  }
  @media (hover:none){.tm-card .tm-hint{opacity:.85;transform:none}}
  @media (prefers-reduced-motion:reduce){.tm-track{animation:none}.tm-wrap{overflow-x:auto}}
  #tmModal.flex{animation:tmFade .2s ease}
  #tmModal.flex .tm-panel{animation:tmPop .3s cubic-bezier(.2,.9,.3,1.2)}
  @keyframes tmFade{from{opacity:0}to{opacity:1}}
  @keyframes tmPop{from{opacity:0;transform:translateY(18px) scale(.94)}to{opacity:1;transform:none}}
  @media (prefers-reduced-motion:reduce){#tmModal.flex,#tmModal.flex .tm-panel{animation:none}}
  </style>`);

  const avatar = (p, size) => `<div class="relative ${size} rounded-full bg-gradient-to-br from-sky to-c2 ring-4 ring-white shadow-soft flex items-center justify-center font-head font-bold text-ink overflow-hidden mx-auto">${esc(p.name[0])}<img src="${esc(p.photo)}" alt="${esc(p.name)}" class="absolute inset-0 w-full h-full object-cover" onerror="this.remove()"></div>`;

  const cards = [...TEAM, ...TEAM].map((p, k) => `
    <button type="button" data-i="${k % N}" aria-haspopup="dialog" aria-label="Lihat profil ${esc(p.name)}" class="tm-card box w-56 mr-4 shrink-0 text-center">
      ${avatar(p, "w-20 h-20 text-2xl mb-3")}
      <h3 class="font-bold">${esc(p.name)} / ${esc(p.nick)}</h3>
      <p class="text-mut text-sm mt-1">${esc(p.role)}</p>
      <span class="tm-hint">Lihat profil →</span>
    </button>`).join("");

  sec.innerHTML = `
    <div class="text-center"><span class="eyebrow">TIM</span><h2 class="h2">Squad di balik FAVV</h2>
      <p class="text-mut max-w-md mx-auto">Sentuh atau klik salah satu kartu untuk melihat profilnya.</p></div>
    <div class="tm-wrap mt-6 py-10"><div class="tm-track">${cards}</div></div>`;

  // ---------- Pop up ----------
  document.body.insertAdjacentHTML("beforeend", `
  <div id="tmModal" class="hidden fixed inset-0 z-50 items-center justify-center bg-ink/45 backdrop-blur-sm p-5" role="dialog" aria-modal="true" aria-labelledby="tmName">
    <div class="tm-panel box w-full max-w-sm relative text-center !p-8 overflow-hidden">
      <div class="absolute -top-16 -left-16 w-44 h-44 rounded-full bg-c2/50 blur-2xl pointer-events-none"></div>
      <div class="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-sky/60 blur-2xl pointer-events-none"></div>
      <button type="button" id="tmClose" aria-label="Tutup" class="absolute top-3 right-4 z-10 text-mut hover:text-deep text-xl">✕</button>
      <div id="tmBody" class="relative"></div>
      <div class="relative flex items-center justify-between mt-6 pt-4 border-t border-line">
        <button type="button" id="tmPrev" class="chip" aria-label="Anggota sebelumnya">‹ Sebelumnya</button>
        <span id="tmCount" class="text-xs text-mut"></span>
        <button type="button" id="tmNext" class="chip" aria-label="Anggota berikutnya">Berikutnya ›</button>
      </div>
    </div>
  </div>`);

  const modal = document.getElementById("tmModal"), body = document.getElementById("tmBody"), wrap = sec.querySelector(".tm-wrap");
  let cur = 0, last = null;

  const fill = i => {
    cur = (i + N) % N;
    const p = TEAM[cur];
    body.innerHTML = `
      ${avatar(p, "w-32 h-32 text-5xl mb-4")}
      <h3 id="tmName" class="text-2xl font-bold">${esc(p.name)}</h3>
      <span class="eyebrow mt-2">${esc(p.nick.toUpperCase())}</span>
      <p class="font-semibold text-deep mt-3">${esc(p.role)}</p>
      <p class="text-mut text-sm mt-3">${esc(p.desc)}</p>
      <div class="flex flex-wrap justify-center gap-2 mt-4">${p.focus.map(f => `<span class="bg-white/80 border border-line rounded-full px-3 py-1 text-xs text-ink">${esc(f)}</span>`).join("")}</div> `;
    document.getElementById("tmCount").textContent = `${cur + 1} / ${N}`;
  };
  const open = i => {
    last = document.activeElement;
    fill(i);
    modal.classList.remove("hidden"); modal.classList.add("flex");
    document.body.style.overflow = "hidden";
    wrap.classList.add("paused");
    document.getElementById("tmClose").focus();
  };
  const close = () => {
    modal.classList.add("hidden"); modal.classList.remove("flex");
    document.body.style.overflow = "";
    wrap.classList.remove("paused");
    if (last && last.focus) last.focus();
  };
  const isOpen = () => modal.classList.contains("flex");

  sec.addEventListener("click", e => {
    const c = e.target.closest(".tm-card");
    if (c) open(+c.dataset.i);
  });
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  document.getElementById("tmClose").onclick = close;
  document.getElementById("tmPrev").onclick = () => fill(cur - 1);
  document.getElementById("tmNext").onclick = () => fill(cur + 1);
  document.addEventListener("keydown", e => {
    if (!isOpen()) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") fill(cur - 1);
    else if (e.key === "ArrowRight") fill(cur + 1);
    else if (e.key === "Tab") {   // jaga fokus tetap di dalam pop up
      const f = [...modal.querySelectorAll("button, a[href]")];
      const first = f[0], end = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && document.activeElement === end) { e.preventDefault(); first.focus(); }
    }
  });
})();
