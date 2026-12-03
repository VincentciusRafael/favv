const $ = id => document.getElementById(id);
const toast = (m, ok = true) => { const t = $("msg"); t.textContent = m; t.className = ok ? "ok" : "err"; };

async function checkAdmin() {
  if (!sb) return showApp(false, "Supabase belum dikonfigurasi (js/config.js).");
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return showApp(false);
  const { data } = await sb.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle();
  if (!data) { await sb.auth.signOut(); return showApp(false, "Akun ini bukan admin."); }
  showApp(true); load();
}
function showApp(on, msg) {
  $("login").hidden = on; $("panel").hidden = !on;
  if (msg) toast(msg, false);
}
$("loginForm").onsubmit = async e => {
  e.preventDefault();
  const { error } = await sb.auth.signInWithPassword({ email: $("email").value, password: $("password").value });
  if (error) return toast("Login gagal: " + error.message, false);
  checkAdmin();
};
$("logout").onclick = async () => { await sb.auth.signOut(); showApp(false); };

async function load() {
  const list = await getProjects();
  $("rows").innerHTML = list.map(p => `<tr><td><b>${esc(p.title)}</b><br><small>${esc(p.url)}</small></td><td>${esc(p.category)}</td>
    <td><button class="chip" onclick='edit(${JSON.stringify(p).replace(/'/g, "&#39;")})'>Edit</button>
    <button class="chip del" onclick="del(${p.id})">Hapus</button></td></tr>`).join("");
}
window.edit = p => {
  $("pid").value = p.id; $("title").value = p.title; $("category").value = p.category || "";
  $("url").value = p.url; $("description").value = p.description || ""; $("thumb").value = p.thumbnail_url || "";
  $("sort").value = p.sort_order ?? 0; scrollTo({ top: 0, behavior: "smooth" });
};
window.del = async id => {
  if (!confirm("Hapus karya ini?")) return;
  const { error } = await sb.from("projects").delete().eq("id", id);
  error ? toast(error.message, false) : (toast("Terhapus"), load());
};
$("projForm").onsubmit = async e => {
  e.preventDefault();
  const row = { title: $("title").value, category: $("category").value, url: $("url").value,
    description: $("description").value, thumbnail_url: $("thumb").value || null, sort_order: +$("sort").value || 0 };
  const id = $("pid").value;
  const { error } = id ? await sb.from("projects").update(row).eq("id", id) : await sb.from("projects").insert(row);
  if (error) return toast(error.message, false);
  toast("Tersimpan"); e.target.reset(); $("pid").value = ""; load();
};
checkAdmin();
