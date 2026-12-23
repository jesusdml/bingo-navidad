// Dibujo del cartón y de los códigos QR, común a todas las páginas.
// El QR lleva siempre a la web pública, para que los móviles lleguen aunque el bingo corra en un portátil sin red.
const BASE = location.protocol === "https:" ? new URL(".", location.href).href : "https://jesusdml.github.io/bingo-navidad/web/";
const enlaceCarton = serie => `${BASE}carton.html${serie ? "#" + Logica.escribeSerie(serie) : ""}`;
const enlaceBonito = serie => `${BASE.replace(/^https:\/\//, "").replace(/web\/$/, "")}carton${serie ? Logica.escribeSerie(serie) : ""}`;

function pintaCarton(carton, salidos = [], fila = -1) {
  return `<div class="carton">` + carton.map((f, i) => f.map(n => !n ? `<span class="hueco"></span>`
    : `<span class="casilla${salidos.includes(n) ? " salio" : ""}${i === fila ? " premio-fila" : ""}">${n}</span>`).join("")).join("") + `</div>`;
}
function pintaQR(texto, titulo) {
  const q = qrcode(0, "M"); q.addData(texto); q.make();
  const n = q.getModuleCount(); let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="${titulo}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="#000" d="${d}"/></svg>`;
}
