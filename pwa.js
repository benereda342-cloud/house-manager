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
