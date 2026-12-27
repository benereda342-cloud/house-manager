(() => {
const URL_ = "https://eeztdepqhiveaxcsmank.supabase.co";
const KEY = "sb_publishable_WR8AyLcWNuHpu8yK7241XQ_o2cQSs7-";
const A = {
  ar: { login:"تسجيل الدخول", signup:"إنشاء حساب", first:"الاسم الشخصي", last:"الاسم العائلي", user:"اسم المستخدم", email:"البريد الإلكتروني", pass:"كلمة المرور (6 أحرف على الأقل)", note:"صاحب التطبيق يمكنه رؤية سجلاتك وتعديلها.", wait:"حسابك ينتظر موافقة صاحب التطبيق", refresh:"تحديث", out:"تسجيل الخروج", users:"المستخدمون", approve:"قبول", remove:"إزالة", fill:"املأ كل الخانات", err:"فشلت العملية: ", off:"يلزم الإنترنت للإضافة أو التعديل", by:"صاحب السجل" },
  fr: { login:"Se connecter", signup:"Créer un compte", first:"Prénom", last:"Nom", user:"Nom d’utilisateur", email:"E-mail", pass:"Mot de passe (6 caractères min.)", note:"Le propriétaire de l’application peut voir et modifier vos fiches.", wait:"Votre compte attend l’approbation du propriétaire", refresh:"Actualiser", out:"Se déconnecter", users:"Utilisateurs", approve:"Approuver", remove:"Retirer", fill:"Remplissez tous les champs", err:"Échec : ", off:"Internet requis pour ajouter ou modifier", by:"Fiche de" }
};
const t = k => A[lang][k];
let sb, me = null, owners = {}, names = {};

const gate = document.createElement("div");
gate.style.cssText = "position:fixed;inset:0;z-index:2000;background:white;color:black;overflow:auto;padding:20px";
document.body.appendChild(gate);
const cacheKey = () => "houses_" + me.id;
const setHouses = list => { houses = list; if (me) localStorage.setItem(cacheKey(), JSON.stringify(list)); draw(); };

function screen(mode) {
  gate.style.display = "block";
  gate.replaceChildren();
  el("h2", document.title, gate);
  el("button", lang === "ar" ? "Français" : "العربية", gate).onclick = () => { $("lang").click(); screen(mode); };
  if (mode === "wait") {
    el("p", t("wait"), gate);
    el("button", t("refresh"), gate).onclick = () => location.reload();
    el("button", t("out"), gate).onclick = logout;
    return;
  }
  const inputs = {};
  (mode === "signup" ? ["first","last","user","email","pass"] : ["email","pass"]).forEach(f => {
    const input = el("input", "", el("label", t(f), gate));
    input.type = f === "pass" ? "password" : f === "email" ? "email" : "text";
    inputs[f] = input;
  });
  if (mode === "signup") el("p", t("note"), gate);
  el("button", t(mode), gate).onclick = async () => {
    const v = {};
    for (const f in inputs) v[f] = f === "pass" ? inputs[f].value : inputs[f].value.trim();
    if (Object.values(v).some(x => !x)) return alert(t("fill"));
    const { error } = mode === "signup"
      ? await sb.auth.signUp({ email:v.email, password:v.pass, options:{ data:{ username:v.user, first_name:v.first, last_name:v.last } } })
      : await sb.auth.signInWithPassword({ email:v.email, password:v.pass });
    if (error) return alert(t("err") + error.message);
    start();
  };
  const other = mode === "signup" ? "login" : "signup";
  el("button", t(other), gate).onclick = () => screen(other);
}

async function logout() {
  if (me) localStorage.removeItem(cacheKey());
  localStorage.removeItem("me");
  if (sb) await sb.auth.signOut();
  location.reload();
}

async function load() {
  const { data, error } = await sb.from("houses").select("*");
  if (error) return alert(t("err") + error.message);
  owners = {};
  data.forEach(r => owners[r.id] = r.user_id);
  if (me.is_admin) {
    const p = await sb.from("profiles").select("id,username");
    (p.data || []).forEach(u => names[u.id] = u.username);
  }
  setHouses(data.map(r => r.data).filter(h => typeof h.lat === "number" && typeof h.lng === "number"));
}

async function start() {
  const { data:{ session } } = await sb.auth.getSession();
  if (!session) return screen("login");
  const { data, error } = await sb.from("profiles").select("*").eq("id", session.user.id).single();
  if (error) return offline();
  me = data;
  if (!me.approved) { localStorage.removeItem(cacheKey()); localStorage.removeItem("me"); return screen("wait"); }
  localStorage.setItem("me", JSON.stringify(me));
  gate.style.display = "none";
  load();
}

function offline() {
  me = JSON.parse(localStorage.getItem("me") || "null");
  if (!me) return screen("login");
  gate.style.display = "none";
  setHouses(JSON.parse(localStorage.getItem(cacheKey()) || "[]"));
}

store = list => {
  if (!navigator.onLine || !sb || !me) { alert(t("off")); return false; }
  const old = new Map(houses.map(h => [h.id, JSON.stringify(h)]));
  const changed = list.filter(h => old.get(h.id) !== JSON.stringify(h));
  const removed = [...old.keys()].filter(id => !list.some(h => h.id === id));
  setHouses(list);
  (async () => {
    let error;
    if (changed.length) ({ error } = await sb.from("houses").upsert(changed.map(h => ({ id:h.id, data:h }))));
    if (!error && removed.length) ({ error } = await sb.from("houses").delete().in("id", removed));
    if (error) alert(t("err") + error.message);
    load();
  })();
  return true;
};

const oldDetails = details;
details = h => {
  oldDetails(h);
  if (me && me.is_admin) el("p", t("by") + ": " + (names[owners[h.id]] || me.username), dlg);
};

async function users() {
  const { data, error } = await sb.from("profiles").select("*").order("created_at");
  if (error) return alert(t("err") + error.message);
  dlg.replaceChildren();
  data.filter(u => u.id !== me.id).forEach(u => {
    el("p", (u.approved ? "✅ " : "⏳ ") + u.username + " - " + u.first_name + " " + u.last_name, dlg);
    el("button", t(u.approved ? "remove" : "approve"), dlg).onclick = async () => {
      const r = await sb.from("profiles").update({ approved:!u.approved }).eq("id", u.id);
      if (r.error) alert(t("err") + r.error.message);
      users();
    };
  });
  el("button", T[lang].back, dlg).onclick = () => dlg.close();
}

$("settings").onclick = () => {
  settings();
  if (!me) return;
  el("p", me.username, dlg);
  if (me.is_admin && sb) el("button", t("users"), dlg).onclick = users;
  el("button", t("out"), dlg).onclick = logout;
};

const script = document.createElement("script");
script.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js";
script.onload = () => { sb = supabase.createClient(URL_, KEY); start(); };
script.onerror = offline;
document.head.appendChild(script);
})();
(() => {
const url = "https://eeztdepqhiveaxcsmank.supabase.co/rest/v1/config";
const apikey = "sb_publishable_WR8AyLcWNuHpu8yK7241XQ_o2cQSs7-";
const timer = setInterval(async () => {
  const me = JSON.parse(localStorage.getItem("me") || "null");
  const s = JSON.parse(localStorage.getItem("sb-eeztdepqhiveaxcsmank-auth-token") || "null");
  if (!me || !s || !navigator.onLine) return;
  const headers = { apikey, Authorization: "Bearer " + s.access_token };
  const mine = localStorage.getItem("esriKey");
  if (me.is_admin) {
    if (!mine) return;
    const r = await fetch(url, { method:"POST", headers:{ ...headers, "Content-Type":"application/json", Prefer:"resolution=merge-duplicates" }, body:JSON.stringify({ name:"esri", value:mine }) });
    if (r.ok) clearInterval(timer);
  } else {
    const r = await fetch(url + "?name=eq.esri&select=value", { headers });
    if (!r.ok) return;
    const rows = await r.json();
    if (!rows.length) return;
    clearInterval(timer);
    if (rows[0].value !== mine) { localStorage.setItem("esriKey", rows[0].value); location.reload(); }
  }
}, 3000);
})();
(() => {
const me = () => JSON.parse(localStorage.getItem("me") || "null");
const oldStore = store;
store = list => {
  const u = me();
  if (u) list.forEach(h => { if (!h.by && !houses.some(x => x.id === h.id)) h.by = u.username; });
  return oldStore(list);
};
const oldDetails = details;
details = h => {
  oldDetails(h);
  const u = me();
  if (h.by && u && !u.is_admin) el("p", (lang === "ar" ? "أضافه: " : "Ajouté par : ") + h.by, dlg);
};
})();
