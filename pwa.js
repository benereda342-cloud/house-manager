const link = document.createElement("link");
link.rel = "manifest";
link.href = "manifest.json";
document.head.appendChild(link);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
const appName = "Registre.Area.Mrc";
document.title = appName;
document.querySelector("header strong").textContent = appName;
T.ar.about = appName + ": البيانات محفوظة في هذا الهاتف";
T.fr.about = appName + " : données enregistrées sur ce téléphone";
const fixStyle = document.createElement("style");
fixStyle.textContent = "body{position:fixed;inset:0;height:auto} #map{min-height:0} header,nav{flex-shrink:0}";
document.head.appendChild(fixStyle);
const fixSize = () => setTimeout(() => map.invalidateSize(), 300);
document.getElementById("lang").addEventListener("click", fixSize);
window.addEventListener("resize", fixSize);
fixSize();
const colors = { occupied:"#16a34a", vacant:"#f97316", building:"#2563eb", closed:"#dc2626", unknown:"#6b7280" };
draw = () => {
  markers.clearLayers();
  houses.forEach(h => L.circleMarker([h.lat, h.lng], { radius:10, color:"white", fillColor:colors[h.status] || colors.unknown, fillOpacity:1, bubblingMouseEvents:false })
    .on("click", () => details(h)).addTo(markers));
};
const legend = L.control({ position:"topright" });
const box = L.DomUtil.create("div");
box.style.cssText = "background:white;color:black;padding:6px 8px;border-radius:8px;font-size:13px";
legend.onAdd = () => box;
legend.addTo(map);
const fill = () => {
  box.dir = document.documentElement.dir;
  box.innerHTML = Object.keys(colors).map(s => `<div><span style="color:${colors[s]}">●</span> ${T[lang][s]}</div>`).join("");
};
document.getElementById("lang").addEventListener("click", fill);
fill();
draw();
(() => {
const oldSettings = settings;
const exportExcel = () => {
  const cols = [...fields, "by", "lat", "lng", "created", "updated"];
  const head = [...fields.map(f => T[lang][f]), lang === "ar" ? "أضافه" : "Ajouté par", "Latitude", "Longitude", T[lang].created, T[lang].updated];
  const cell = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const value = (h, c) => {
    if (c === "status") return T[lang][h.status];
    if (c === "lat" || c === "lng") return h[c];
    const v = String(h[c] ?? "");
    return (c === "phone" && v) || /^[=+\-@]/.test(v) ? "\t" + v : v;
  };
  const rows = [head, ...houses.map(h => cols.map(c => value(h, c)))];
  const csv = "\ufeff" + rows.map(r => r.map(cell).join(";")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type:"text/csv;charset=utf-8" }));
  a.download = "registre-" + new Date().toISOString().slice(0, 10) + ".csv";
  a.click();
};
settings = () => {
  oldSettings();
  el("button", lang === "ar" ? "تصدير إلى Excel" : "Exporter vers Excel", dlg).onclick = exportExcel;
};
})();
(() => {
const css = document.createElement("style");
css.textContent = `
body.dark { background:#111827; }
body.dark header { background:#030712; }
body.dark nav { background:#111827; }
body.dark .leaflet-tile-pane { filter:brightness(.6) contrast(1.1); }
body.dark dialog { background:#1f2937; color:#f3f4f6; }
body.dark input, body.dark select, body.dark textarea { background:#111827; color:#f3f4f6; }
body.dark .leaflet-top.leaflet-right .leaflet-control { background:#1f2937 !important; color:#f3f4f6 !important; }
body.sharp .leaflet-tile-pane { filter:brightness(1.1) contrast(1.3) saturate(1.2); }
`;
document.head.appendChild(css);
const modes = ["light","dark","sharp"];
const icons = { light:"☀️", dark:"🌙", sharp:"🔆" };
let mode = localStorage.getItem("theme");
if (!modes.includes(mode)) mode = "light";
const btn = document.createElement("button");
document.querySelector("header").insertBefore(btn, document.getElementById("lang"));
const apply = () => {
  document.body.classList.remove("dark","sharp");
  if (mode !== "light") document.body.classList.add(mode);
  btn.textContent = icons[mode];
};
btn.onclick = () => {
  mode = modes[(modes.indexOf(mode) + 1) % modes.length];
  localStorage.setItem("theme", mode);
  apply();
};
apply();
})();
(() => {
const css = document.createElement("style");
css.textContent = `
header, body.dark header { background:#7f1d1d; border-bottom:4px solid #d4af37; }
nav button, dialog button { background:#14532d; border:2px solid #d4af37; }
header button { color:#7f1d1d; }
`;
document.head.appendChild(css);
const logo = document.createElement("img");
logo.src = "icon.svg";
logo.alt = "";
logo.style.cssText = "width:36px;height:36px;border-radius:8px";
document.querySelector("header").prepend(logo);
})();
(() => {
const css = document.createElement("style");
css.textContent = `
header, body.dark header { border-bottom-color:#c1121c; }
nav button, dialog button { border-color:#c1121c; }
`;
document.head.appendChild(css);
})();
