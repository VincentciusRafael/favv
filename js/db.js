// Helper bersama untuk semua halaman.
// Urutan muat: supabase-js → config.js → db.js → script halaman.

const configured = SUPABASE_URL && SUPABASE_ANON_KEY;
const sb = configured ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shot = u => `https://image.thum.io/get/width/700/crop/450/${u}`;

async function getProjects() {
  if (!sb) return SEED_PROJECTS;
  const { data, error } = await sb.from("projects").select("*").order("sort_order").order("id");
  if (error) { console.error(error); return []; }
  return data;
}

// Status login: { session, admin, error }. Akun yang bukan admin otomatis di-logout.
async function getAdminStatus() {
  if (!sb) return { session: false, admin: false, error: "" };
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return { session: false, admin: false, error: "" };
  const { data, error } = await sb.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle();
  if (!data) await sb.auth.signOut();
  return { session: true, admin: !!data, error: error ? error.message : "" };
}

// Logout yang pasti selesai: kalau permintaan ke server gagal atau lambat (mis. sinyal HP jelek),
// sesi di browser tetap dihapus supaya tidak "nyangkut" sebagai admin.
async function signOutAll() {
  try { await Promise.race([sb.auth.signOut(), new Promise(r => setTimeout(r, 2000))]); }
  catch (e) { console.error(e); }
  Object.keys(localStorage).filter(k => /^sb-.+-auth-token/.test(k)).forEach(k => localStorage.removeItem(k));
}

// Daftar karya yang sudah dirender, supaya popup bisa mengambil datanya lewat id.
const PROJECT_CACHE = {};

// "Core MVP" disimpan sebagai teks, satu poin per baris (awalan "-", "•", "*" diabaikan).
const mvpItems = t => String(t ?? "").split(/\r?\n/).map(l => l.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);

function card(p) {
  PROJECT_CACHE[p.id] = p;
  return `<article class="card cursor-pointer" data-open="${esc(p.id)}">
    <button type="button" class="thumb w-full" data-open="${esc(p.id)}" aria-label="Lihat detail ${esc(p.title)}">
      <img loading="lazy" decoding="async" src="${esc(p.thumbnail_url || shot(p.url))}" alt="Preview ${esc(p.title)}" onerror="this.style.display='none'">
      <span class="tag">${esc(p.category || "Web App")}</span>
    </button>
    <div class="body"><h3>${esc(p.title)}</h3>
    <p class="line-clamp-3">${esc(p.description)}</p>
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <button type="button" class="more-link" data-open="${esc(p.id)}">Baca selengkapnya →</button>
      <a class="btn small" href="${esc(p.url)}" target="_blank" rel="noopener">Buka Demo ↗</a>
    </div></div></article>`;
}

/* ---------- Popup detail karya ---------- */
(() => {
  const css = document.createElement("style");
  css.textContent = `
  .more-link{color:#2F6A97;font-weight:600;font-size:.875rem;background:none;border:0;padding:.25rem 0;cursor:pointer}
  .more-link:hover{text-decoration:underline}
  .pm-back{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:1rem;
    background:rgba(27,53,80,.55);backdrop-filter:blur(4px);opacity:0;transition:opacity .2s}
  .pm-back.show{opacity:1}
  .pm-box{position:relative;background:#fff;border-radius:1.5rem;width:100%;max-width:40rem;max-height:calc(100dvh - 2rem);
    overflow-y:auto;overscroll-behavior:contain;box-shadow:0 24px 60px -16px rgba(27,53,80,.5);
    transform:translateY(12px) scale(.98);transition:transform .2s}
  .pm-back.show .pm-box{transform:none}
  .pm-img{position:relative;aspect-ratio:16/8;background:linear-gradient(to bottom right,rgba(166,200,226,.5),rgba(244,186,170,.4));overflow:hidden}
  .pm-img img{width:100%;height:100%;object-fit:cover}
  .pm-x{position:absolute;top:.75rem;right:.75rem;z-index:2;width:2.25rem;height:2.25rem;border-radius:9999px;border:0;cursor:pointer;
    background:rgba(255,255,255,.95);color:#1B3550;font-size:1rem;box-shadow:0 1px 4px rgba(0,0,0,.2)}
  .pm-x:hover{background:#fff;color:#2F6A97}
  .pm-body{padding:1.5rem}
  .pm-cat{display:inline-block;background:rgba(166,200,226,.4);color:#2F6A97;border-radius:9999px;padding:.125rem .75rem;font-size:.75rem;font-weight:600}
  .pm-body h3{font-family:'Space Grotesk',sans-serif;font-size:1.5rem;line-height:1.2;font-weight:700;color:#1B3550;margin:.5rem 0 1rem}
  .pm-body h4{font-size:.75rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#2F6A97;margin:1.25rem 0 .5rem}
  .pm-desc p{color:#475467;font-size:.9375rem;line-height:1.7}
  .pm-desc p+p{margin-top:.75rem}
  .pm-mvp{list-style:none;padding:0;margin:0;display:grid;gap:.5rem}
  .pm-mvp li{display:flex;gap:.625rem;align-items:flex-start;color:#1B3550;font-size:.9375rem;line-height:1.5;
    background:#F4F0E2;border-radius:.75rem;padding:.625rem .75rem}
  .pm-mvp li::before{content:"✓";flex:none;width:1.375rem;height:1.375rem;border-radius:9999px;background:#619DC6;color:#fff;
    font-size:.75rem;font-weight:700;display:flex;align-items:center;justify-content:center;margin-top:.0625rem}
  .pm-foot{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:1.5rem}
  body.pm-lock{overflow:hidden}
  @media (max-width:639px){.pm-back{align-items:flex-end;padding:0}.pm-box{border-radius:1.5rem 1.5rem 0 0;max-height:92dvh}}
  @media (prefers-reduced-motion:reduce){.pm-back,.pm-box{transition:none}}`;
  document.head.appendChild(css);

  let back = null, lastFocus = null;

  function close() {
    if (!back) return;
    const el = back; back = null;
    el.classList.remove("show");
    document.body.classList.remove("pm-lock");
    setTimeout(() => el.remove(), 200);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function open(p) {
    if (back) close();
    lastFocus = document.activeElement;
    const paras = String(p.description ?? "").split(/\n\s*\n|\r?\n/).map(t => t.trim()).filter(Boolean);
    const mvp = mvpItems(p.core_mvp);
    back = document.createElement("div");
    back.className = "pm-back";
    back.innerHTML = `<div class="pm-box" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
      <button type="button" class="pm-x" aria-label="Tutup">✕</button>
      <div class="pm-img"><img src="${esc(p.thumbnail_url || shot(p.url))}" alt="Preview ${esc(p.title)}" onerror="this.parentNode.style.display='none'"></div>
      <div class="pm-body">
        <span class="pm-cat">${esc(p.category || "Web App")}</span>
        <h3 id="pmTitle">${esc(p.title)}</h3>
        <h4>Deskripsi</h4>
        <div class="pm-desc">${paras.length ? paras.map(t => `<p>${esc(t)}</p>`).join("") : "<p>Belum ada deskripsi.</p>"}</div>
        ${mvp.length ? `<h4>Core MVP</h4><ul class="pm-mvp">${mvp.map(t => `<li><span>${esc(t)}</span></li>`).join("")}</ul>` : ""}
        <div class="pm-foot">
          <a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">Buka Demo ↗</a>
          <button type="button" class="btn ghost" data-pm-close>Tutup</button>
        </div>
      </div></div>`;
    document.body.appendChild(back);
    document.body.classList.add("pm-lock");
    requestAnimationFrame(() => back && back.classList.add("show"));
    back.querySelector(".pm-x").focus();
  }

  document.addEventListener("click", e => {
    if (back && (e.target === back || e.target.closest(".pm-x, [data-pm-close]"))) return close();
    if (e.target.closest("a")) return;                       // "Buka Demo" tetap membuka web
    const t = e.target.closest("[data-open]");
    const p = t && PROJECT_CACHE[t.dataset.open];
    if (p) open(p);
  });
  document.addEventListener("keydown", e => {
    if (!back) return;
    if (e.key === "Escape") return close();
    if (e.key === "Tab") {                                   // fokus tetap di dalam popup
      const f = [...back.querySelectorAll("a[href],button")];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();

// Tombol filter kategori ("Semua" + kategori unik). onPick(namaKategori) dipanggil saat tombol diklik.
function renderFilters(el, list, onPick) {
  const cats = ["Semua", ...new Set(list.map(p => p.category).filter(Boolean))];
  el.innerHTML = cats.map((c, i) => `<button class="chip ${i ? "" : "on"}">${esc(c)}</button>`).join("");
  el.onclick = e => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    el.querySelectorAll(".chip").forEach(b => b.classList.remove("on"));
    btn.classList.add("on");
    onPick(btn.textContent);
  };
}

// Semua elemen [data-wa] jadi link WhatsApp.
function setupWhatsApp() {
  const href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent("Halo FAVV, saya tertarik dengan layanan konsultan IT.")}`;
  document.querySelectorAll("[data-wa]").forEach(a => a.href = href);
}
