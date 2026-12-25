// Edición del bingo. En automático, del 26 de diciembre al 1 de enero toca Nochevieja.
// Se carga en el <head> para que la página salga ya con sus colores.
const TEMA = (() => {
  let elegida = new URLSearchParams(location.search).get("tema");
  if (!elegida) try { elegida = localStorage.getItem("bingo.tema"); } catch {}
  const h = new Date(), m = h.getMonth(), d = h.getDate();
  const auto = (m === 11 && d >= 26) || (m === 0 && d === 1) ? "nochevieja" : "navidad";
  const id = ["navidad", "nochevieja"].includes(elegida) ? elegida : auto;
  document.documentElement.dataset.tema = id;
  return { id, nv: id === "nochevieja", elegida: ["navidad", "nochevieja"].includes(elegida) ? elegida : "auto" };
})();
// Los textos que cambian llevan su versión de Nochevieja en data-nv
document.addEventListener("DOMContentLoaded", () => {
  if (!TEMA.nv) return;
  document.querySelectorAll("[data-nv]").forEach(e => { e.textContent = e.dataset.nv; });
  document.title = document.title.replace("Navidad", "Nochevieja");
});
