// Bagian Tim: 1 baris meluncur otomatis; kursor di atas kartu -> kartu membesar & slide berhenti.
(() => {
  const TEAM = [
    { name: "Vincent", nick: "Kicentt", role: "Business Process & Enterprise Analyst", photo: "asset/cent.JPG" },
    { name: "Awan", nick: "Awoga", role: "UI/UX & Product Experience Designer", photo: "asset/wan.jpeg" },
    { name: "Putra", nick: "Sensei", role: "Full-Stack Product Architect & Tech Lead", photo: "asset/put.jpeg" },
    { name: "Vereus", nick: "Ko Ver", role: "Venture & Industrial Strategy Lead", photo: "asset/ver.jpeg" },
    { name: "Fikri", nick: "Vi", role: "Product Manager & Growth Lead", photo: "asset/vi.jpeg" },
  ];
  const sec = document.getElementById("tim");
  if (!sec) return;

  document.head.insertAdjacentHTML("beforeend", `<style>
  .tm-wrap{overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
  .tm-track{display:flex;width:max-content;animation:tm 40s linear infinite}
  @media (hover:hover){.tm-wrap:hover .tm-track{animation-play-state:paused}}
  @keyframes tm{to{transform:translateX(-50%)}}
  .tm-card{position:relative;z-index:1;transition:transform .3s ease,border-color .3s,box-shadow .3s}
  @media (hover:hover){.tm-card:hover{z-index:2;border-color:#22d3ee;transform:scale(1.14);box-shadow:0 14px 40px #22d3ee40}}
  @media (prefers-reduced-motion:reduce){.tm-track{animation:none}.tm-wrap{overflow-x:auto}}
  </style>`);

  const avatar = p => `<div class="relative w-20 h-20 text-2xl mb-3 rounded-full bg-gradient-to-br from-c to-c2 flex items-center justify-center font-head font-bold text-slate-900 overflow-hidden mx-auto">${p.name[0]}<img src="${p.photo}" alt="${p.name}" class="absolute inset-0 w-full h-full object-cover" onerror="this.remove()"></div>`;
  const cards = [...TEAM, ...TEAM].map(p => `
    <div class="tm-card box w-56 mr-4 shrink-0 text-center">
      ${avatar(p)}
      <h3 class="font-bold">${p.name} / ${p.nick}</h3>
      <p class="text-mut text-sm mt-1">${p.role}</p>
    </div>`).join("");

  sec.innerHTML = `
    <div class="text-center"><span class="eyebrow">TIM</span><h2 class="h2">Squad di balik FAVV</h2></div>
    <div class="tm-wrap mt-6 py-10"><div class="tm-track">${cards}</div></div>`;
})();
