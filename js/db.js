const configured = SUPABASE_URL && SUPABASE_ANON_KEY;
const sb = configured ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shot = u => `https://image.thum.io/get/width/700/crop/450/${u}`;

async function getProjects() {
  if (!sb) return SEED_PROJECTS;
  const { data, error } = await sb.from("projects").select("*").order("sort_order").order("id");
  if (error) { console.error(error); return []; }
  return data;
}
function card(p) {
  return `<article class="card">
    <a class="thumb" href="${esc(p.url)}" target="_blank" rel="noopener">
      <img loading="lazy" src="${esc(p.thumbnail_url || shot(p.url))}" alt="Preview ${esc(p.title)}" onerror="this.style.display='none'">
      <span class="tag">${esc(p.category || "Web App")}</span>
    </a>
    <div class="body"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p>
    <a class="btn small" href="${esc(p.url)}" target="_blank" rel="noopener">Buka Demo ↗</a></div></article>`;
}
