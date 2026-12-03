// Login admin dari halaman utama: tombol bulat kanan bawah + modal
(() => {
  const $ = id => document.getElementById(id);
  const fab = $("fab"), label = $("fabLabel"), icon = $("fabIcon"), modal = $("authModal"), msg = $("authMsg"), out = $("fabOut");
  let isAdmin = false, adminErr = "";
  const say = (t, ok) => { msg.textContent = t; msg.className = "text-sm mt-3 " + (ok ? "text-green-400" : "text-red-400"); };
  const open = () => { modal.classList.remove("hidden"); modal.classList.add("flex"); $("aEmail").focus(); };
  const close = () => { modal.classList.add("hidden"); modal.classList.remove("flex"); msg.textContent = ""; };

  async function refresh() {
    const s = await getAdminStatus();
    isAdmin = s.admin;
    adminErr = s.error;
    if (s.error) console.error(s.error);
    label.textContent = isAdmin ? "Kelola Karya" : "Admin Login";
    icon.textContent = isAdmin ? "⚙" : "🔒";
    out.classList.toggle("hidden", !isAdmin);
  }

  fab.onclick = () => isAdmin ? (location.href = "admin.html") : open();
  out.onclick = async () => { await sb.auth.signOut(); refresh(); };
  $("authClose").onclick = close;
  modal.onclick = e => { if (e.target === modal) close(); };
  document.addEventListener("keydown", e => e.key === "Escape" && close());

  $("authForm").onsubmit = async e => {
    e.preventDefault();
    if (!sb) return say("Supabase belum dikonfigurasi (js/config.js).", false);
    const { error } = await sb.auth.signInWithPassword({ email: $("aEmail").value, password: $("aPass").value });
    if (error) return say("Login gagal: " + error.message, false);
    await refresh();
    if (!isAdmin) return say(adminErr ? "Gagal cek admin: " + adminErr : "Login benar, tapi email ini belum ada di tabel admins (lihat bagian bawah supabase.sql).", false);
    say("Berhasil masuk!", true); setTimeout(close, 700); e.target.reset();
  };
  refresh();
})();
