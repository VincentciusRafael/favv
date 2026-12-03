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

function card(p) {
  return `<article class="card">
    <a class="thumb" href="${esc(p.url)}" target="_blank" rel="noopener">
      <img loading="lazy" decoding="async" src="${esc(p.thumbnail_url || shot(p.url))}" alt="Preview ${esc(p.title)}" onerror="this.style.display='none'">
      <span class="tag">${esc(p.category || "Web App")}</span>
    </a>
    <div class="body"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>
    <a class="btn small" href="${esc(p.url)}" target="_blank" rel="noopener">Buka Demo ↗</a></div></article>`;
}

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
