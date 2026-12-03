// Panel admin: login, tambah / ubah / hapus karya.
const $ = id => document.getElementById(id);
const toast = (m, ok = true) => { const t = $("msg"); t.textContent = m; t.className = ok ? "ok" : "err"; };
const CAT_NEW = "__new__";
const PAGE_SIZE = 10;
let projectList = [];
let page = 1;

/* ---------- Login ---------- */
function showApp(on, msg) {
  $("login").hidden = on;
  $("panel").hidden = !on;
  if (msg) toast(msg, false);
}

async function checkAdmin() {
  if (!sb) return showApp(false, "Supabase belum dikonfigurasi (js/config.js).");
  const { session, admin, error } = await getAdminStatus();
  if (!session) return showApp(false);
  if (!admin) return showApp(false, error ? "Gagal cek admin: " + error : "Akun ini bukan admin.");
  showApp(true);
  load();
}

$("loginForm").onsubmit = async e => {
  e.preventDefault();
  const { error } = await sb.auth.signInWithPassword({ email: $("email").value, password: $("password").value });
  if (error) return toast("Login gagal: " + error.message, false);
  checkAdmin();
};
$("logout").onclick = async () => { await sb.auth.signOut(); location.href = "index.html"; };

/* ---------- Kategori (dropdown + opsi kategori baru) ---------- */
function fillCategories(selected) {
  const cats = [...new Set(projectList.map(p => (p.category || "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  if (selected && !cats.includes(selected)) cats.push(selected);
  $("category").innerHTML = `<option value="">Pilih kategori…</option>` +
    cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("") +
    `<option value="${CAT_NEW}">+ Kategori baru…</option>`;
  $("category").value = selected || "";
  toggleNewCat();
}
function toggleNewCat() {
  const isNew = $("category").value === CAT_NEW;
  $("categoryNew").hidden = !isNew;
  if (!isNew) $("categoryNew").value = "";
}
function getCategory() {
  const v = $("category").value;
  return (v === CAT_NEW ? $("categoryNew").value : v).trim();
}
$("category").onchange = toggleNewCat;

/* ---------- Daftar karya + pagination ---------- */
async function load() {
  projectList = await getProjects();
  fillCategories(getCategory());
  renderRows();
}

function renderRows() {
  const pages = Math.max(1, Math.ceil(projectList.length / PAGE_SIZE));
  page = Math.min(Math.max(page, 1), pages);      // kalau halaman terakhir habis (mis. setelah hapus), mundur satu
  const from = (page - 1) * PAGE_SIZE;
  const items = projectList.slice(from, from + PAGE_SIZE);

  $("rows").innerHTML = items.length ? items.map(p => `<tr>
    <td><b>${esc(p.title)}</b><br><small>${esc(p.url)}</small></td>
    <td>${esc(p.category)}</td>
    <td class="whitespace-nowrap"><button class="chip" data-act="edit" data-id="${p.id}">Edit</button>
        <button class="chip del" data-act="del" data-id="${p.id}">Hapus</button></td></tr>`).join("")
    : `<tr><td class="text-mut">Belum ada karya.</td></tr>`;

  $("total").textContent = `${projectList.length} karya`;
  $("pageInfo").textContent = items.length ? `Menampilkan ${from + 1}–${from + items.length} dari ${projectList.length}` : "";
  renderPager(pages);
}

// Contoh: 1 … 4 [5] 6 … 12  (halaman pertama, terakhir, dan tetangga halaman aktif)
function pageItems(pages) {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const nums = [...set].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
  return nums.flatMap((n, i) => (i && n - nums[i - 1] > 1 ? ["…", n] : [n]));
}

function renderPager(pages) {
  if (pages <= 1) { $("pager").innerHTML = ""; return; }
  const nav = (label, to, aria) => `<button class="chip" data-page="${to}" aria-label="${aria}" ${to < 1 || to > pages ? "disabled" : ""}>${label}</button>`;
  $("pager").innerHTML = nav("‹", page - 1, "Halaman sebelumnya") +
    pageItems(pages).map(n => n === "…"
      ? `<span class="px-1.5 py-1.5 text-mut select-none">…</span>`
      : `<button class="chip ${n === page ? "on" : ""}" data-page="${n}" ${n === page ? 'aria-current="page"' : ""}>${n}</button>`).join("") +
    nav("›", page + 1, "Halaman berikutnya");
}

$("pager").onclick = e => {
  const btn = e.target.closest("button[data-page]");
  if (!btn || btn.disabled) return;
  page = Number(btn.dataset.page);
  renderRows();
};

function edit(p) {
  $("pid").value = p.id;
  $("title").value = p.title;
  fillCategories((p.category || "").trim());
  $("url").value = p.url;
  $("description").value = p.description || "";
  $("thumb").value = p.thumbnail_url || "";
  $("sort").value = p.sort_order ?? 0;
  scrollTo({ top: 0, behavior: "smooth" });
}

async function remove(id) {
  if (!confirm("Hapus karya ini?")) return;
  const { error } = await sb.from("projects").delete().eq("id", id);
  if (error) return toast(error.message, false);
  toast("Terhapus");
  load();
}

$("rows").onclick = e => {
  const btn = e.target.closest("button[data-act]");
  if (!btn) return;
  const id = Number(btn.dataset.id);
  if (btn.dataset.act === "edit") edit(projectList.find(p => p.id === id));
  else remove(id);
};

/* ---------- Simpan (tambah / ubah) ---------- */
$("projForm").onsubmit = async e => {
  e.preventDefault();
  const row = {
    title: $("title").value,
    category: getCategory() || null,
    url: $("url").value,
    description: $("description").value,
    thumbnail_url: $("thumb").value || null,
    sort_order: Number($("sort").value) || 0
  };
  const id = $("pid").value;
  const { error } = id ? await sb.from("projects").update(row).eq("id", id) : await sb.from("projects").insert(row);
  if (error) return toast(error.message, false);
  toast("Tersimpan");
  e.target.reset();
  load();
};

checkAdmin();
