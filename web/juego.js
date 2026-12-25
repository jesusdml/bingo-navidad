const $ = id => document.getElementById(id);
const COLORES = ["rojo", "ambar", "verde", "azul", "rosa"];
// En Nochevieja las bolas son uvas: del 1 al 12, doradas (las de la suerte); el resto, de los demás colores
const color = n => `var(--${TEMA.nv ? (n <= 12 ? "moscatel" : ["verde", "rojo", "azul", "rosa"][(n * 3 + Math.floor((n - 1) / 10)) % 4]) : COLORES[(n - 1) % 5]})`;
const euros = c => (c / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
const CIFRAS = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"];
const CLASICOS = [15, 22, 24, 25, 28, 31, 33, 44, 77, 88, 90]; // en "a ratos", estos nunca fallan
const PAUSAS = [0, 12, 9, 7, 5.5, 4.5, 3.5, 2.5, 1.8, 1.2, .6]; // segundos de silencio según velocidad 1..10
const NOMBRES = ["", "abuelo dormido", "siesta", "sobremesa", "tranquila", "paseo", "normal", "alegre", "trineo", "trineo cuesta abajo", "cuñado con prisa"];
const DE_NV = ["bienvenida1", "bienvenida2", "bienvenida3", "lineaok1", "lineaok2", "lineano1", "lineano2", "bingook1", "bingook2", "bingono1", "bingono2", "ultima"];
const frase = k => (TEMA.nv && DE_NV.includes(k) ? "v_" : "f_") + k; // las que tienen versión de Nochevieja
const uno = (base, n) => frase(`${base}${Logica.azar(n) + 1}`);
if (TEMA.nv) NOMBRES.splice(7, 3, "alegre", "cotillón", "matasuegras", "cuñado con prisa");

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const guardar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const cfg = Object.assign({
  voz: "el", humor: "nunca", propositos: "ratos", ritmo: "1", musica: "si", nieve: "no", vel: 6,
  cifras: Array.from({ length: 20 }, (_, i) => 60 + i),
  modoComp: "numeros",
  precio: "1,00", vendidos: "20", pctLinea: "10", pctBingo: "90", conLinea: true,
}, leer("bingo.cfg2", {}));

let p = null;          // partida en curso
let marcha = 0;        // identifica el bucle vivo; cambiarlo lo detiene
let corriendo = false;
let comp = null;       // comprobación abierta

/* ---------- Ajustes ---------- */
function aplicarCfg() {
  Sonido.voz = cfg.voz; Sonido.ritmo = +cfg.ritmo; Sonido.musica = cfg.musica === "si";
  document.querySelectorAll("[data-cfg]").forEach(g => g.querySelectorAll("button").forEach(b => {
    const si = b.value === cfg[g.dataset.cfg]; b.classList.toggle("activo", si); b.setAttribute("aria-pressed", si);
  }));
  $("rejilla").querySelectorAll("button").forEach(b => {
    const si = cfg.cifras.includes(+b.value); b.classList.toggle("activo", si); b.setAttribute("aria-pressed", si);
  });
  $("nieve").replaceChildren(...(cfg.nieve === "si" ? Array.from({ length: 16 }, (_, i) => {
    const f = document.createElement("i"), d = 11 + i * 7 % 9; if (TEMA.nv) { f.className = "papelillo"; f.style.setProperty("--c", color(i + 1)); }
    f.style.cssText += `;left:${i * 6.3 + 1}%;animation-duration:${d}s;animation-delay:-${i * 3.7 % d}s;--x:${(i % 5 - 2) * 3}vw;--g:${TEMA.nv ? (i % 7 - 3) * 200 : 0}deg`;
    return f;
  }) : []));
  $("vel").value = cfg.vel; $("textoVel").textContent = `${NOMBRES[cfg.vel]} (${String(PAUSAS[cfg.vel]).replace(".", ",")} s entre bolas)`;
  guardar("bingo.cfg2", cfg);
}
document.querySelectorAll("[data-cfg]").forEach(g => g.addEventListener("click", e => {
  if (e.target.value) { cfg[g.dataset.cfg] = e.target.value; aplicarCfg(); }
}));
for (let n = 1; n <= 90; n++) {
  const b = Object.assign(document.createElement("button"), { type: "button", value: n, textContent: n, disabled: n < 10 });
  $("rejilla").append(b);
}
$("rejilla").addEventListener("click", e => {
  const n = +e.target.value; if (!n) return;
  cfg.cifras = cfg.cifras.includes(n) ? cfg.cifras.filter(x => x !== n) : [...cfg.cifras, n]; aplicarCfg();
});
$("modelos").addEventListener("click", e => {
  const v = e.target.value; if (!v) return;
  cfg.cifras = Array.from({ length: 81 }, (_, i) => i + 10).filter(n => v === "todos" || (v === "6070" && n >= 60 && n < 80)); aplicarCfg();
});
$("probar").onclick = () => Sonido.decir(["n66", ...(cfg.cifras.includes(66) ? [250, "c66"] : []), 500, "n76", ...(cfg.cifras.includes(76) ? [250, "c76"] : []), ...(TEMA.nv ? (cfg.propositos !== "nunca" ? [350, "p" + Logica.azar(PROPOSITOS.length)] : []) : cfg.humor !== "nunca" ? [350, "h76"] : [])]);
$("vel").oninput = e => { cfg.vel = +e.target.value; aplicarCfg(); };
let seguiaAntes = false;
function abrirAjustes() { seguiaAntes = corriendo; if (p) parar(); $("ajustes").showModal(); }
$("cerrarAj").onclick = () => $("ajustes").close();
$("edicion").querySelectorAll("button").forEach(b => { const si = b.value === TEMA.elegida; b.classList.toggle("activo", si); b.setAttribute("aria-pressed", si); });
$("edicion").addEventListener("click", e => { // cambiar de edición recarga; la partida está guardada
  const v = e.target.value; if (!v || v === TEMA.elegida) return;
  let guardada = true;
  try { v === "auto" ? localStorage.removeItem("bingo.tema") : localStorage.setItem("bingo.tema", v); } catch { guardada = false; }
  location.href = location.pathname + (guardada || v === "auto" ? "" : "?tema=" + v);
});
$("ajustes").addEventListener("close", () => { Sonido.callar(); if (seguiaAntes) arrancar(); });

/* ---------- Inicio ---------- */
function leerFormulario() {
  const precio = Logica.aCentimos($("precio").value), ent = id => /^\d{1,5}$/.test($(id).value.trim()) ? +$(id).value : NaN;
  const d = { precio, vendidos: ent("vendidos"), pctLinea: ent("pctLinea"), pctBingo: ent("pctBingo"), conLinea: $("conLinea").checked };
  let error = "";
  if (precio === null) error = "Escribe el precio del cartón, por ejemplo 0,50.";
  else if (isNaN(d.vendidos)) error = "Escribe cuántos cartones se han vendido, en números.";
  else if (isNaN(d.pctLinea) || isNaN(d.pctBingo)) error = "Los porcentajes van en números enteros.";
  else if (d.pctLinea + d.pctBingo > 100) error = `Línea y bingo suman ${d.pctLinea + d.pctBingo} %. No pueden pasar del 100 % de lo recaudado.`;
  return { d, error };
}
function refrescarReparto() {
  const { d, error } = leerFormulario();
  $("error").textContent = error;
  $("etqLinea").classList.toggle("apagado", !d.conLinea);
  if (error) { $("reparto").innerHTML = ""; return; }
  const r = Logica.premios(d);
  $("reparto").innerHTML = (d.conLinea ? `<span>Línea<b>${euros(r.linea)}</b></span>` : "") + `<span>Bingo<b>${euros(r.bingo)}</b></span><span>Recaudado<b>${euros(r.bote)}</b></span>`
    + (!d.conLinea && d.pctLinea ? `<small>Sin línea, su ${d.pctLinea} % se suma al bingo.</small>` : "") + (r.casa > 0 ? `<small>Quedan ${euros(r.casa)} sin repartir, para la casa.</small>` : "");
}
$("formulario").addEventListener("input", refrescarReparto);
$("formulario").addEventListener("submit", async e => {
  e.preventDefault();
  const { d, error } = leerFormulario(); if (error) return;
  ["precio", "vendidos", "pctLinea", "pctBingo"].forEach(k => cfg[k] = $(k).value); cfg.conLinea = d.conLinea; aplicarCfg();
  p = { ...d, orden: Logica.barajar(), i: 0, dicha: true, lineaCantada: false, fin: false };
  guardarPartida(); mostrarJuego();
  paraCancion(); const m = ++marcha; corriendo = true; pintarPausa();
  Sonido.precargar(["f_comenzamos", "n" + p.orden[0]]);
  await sintonia("entrada"); if (m !== marcha) return;
  const r = Logica.premios(p);
  const intro = [uno("bienvenida", 3), 350];
  if (r.bote) {
    if (p.conLinea && r.linea) intro.push("f_premiolinea", ...Logica.vozDinero(r.linea), 350);
    intro.push("f_premiobingo", ...Logica.vozDinero(r.bingo), 350);
  }
  if (!p.conLinea) intro.push("f_sinlinea", 300);
  intro.push("f_comenzamos", 700);
  if (await Sonido.decir(intro) && m === marcha) arrancar();
});
function mostrarInicio() {
  $("juego").hidden = true; $("inicio").hidden = false;
  ["precio", "vendidos", "pctLinea", "pctBingo"].forEach(k => $(k).value = cfg[k]); $("conLinea").checked = cfg.conLinea;
  const g = leer("bingo.partida", null); $("continuar").hidden = !g;
  if (g) $("continuar").textContent = `Continuar la partida a medias (${g.i} bolas)`;
  refrescarReparto();
}
$("continuar").onclick = () => { p = leer("bingo.partida", null); if (p) { mostrarJuego(); parar(); } };
const guardarPartida = () => guardar("bingo.partida", p && !p.fin ? p : null);

/* ---------- Tablero ---------- */
for (let f = 0; f < 9; f++) {
  const g = document.createElement("div"); g.className = "guirnalda";
  g.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0Q50 34 100 0" fill="none" stroke="var(--hilo)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`;
  for (let c = 0; c < 10; c++) {
    const n = f * 10 + c + 1, x = (c + .5) / 10, b = document.createElement("div");
    b.className = "foco"; b.id = "foco" + n; b.textContent = n;
    b.style.cssText = `--c:${color(n)};--y:${(4 * x * (1 - x) * 1.3).toFixed(2)}vh`;
    g.append(b);
  }
  $("tablero").append(g);
}
function mostrarJuego() { $("inicio").hidden = true; $("juego").hidden = false; document.activeElement?.blur(); pintar(); despierta(); }
function pintar(balanceo) {
  const salidos = p.orden.slice(0, p.i), n = salidos.at(-1), r = Logica.premios(p);
  for (let k = 1; k <= 90; k++) $("foco" + k).className = "foco" + (salidos.includes(k) ? " si" : "") + (k === n ? " ult" : "");
  $("numero").textContent = n ?? "¡Ya!"; $("numero").classList.toggle("texto", !n);
  $("bola").style.setProperty("--c", n ? color(n) : "var(--rojo)");
  $("cifras").textContent = n && cfg.cifras.includes(n) ? [...String(n)].map(x => CIFRAS[x]).join(", ") : "";
  $("ultimas").innerHTML = salidos.slice(-6, -1).reverse().map(k => `<span class="mini" style="--c:${color(k)}">${k}</span>`).join("");
  $("cuenta").textContent = p.i;
  if (TEMA.nv) pintaUvas(salidos, n);
  $("pLinea").textContent = p.conLinea ? euros(r.linea) : "No hay"; $("pBingo").textContent = euros(r.bingo);
  $("cajaLinea").className = "premio" + (p.lineaCantada ? " cantada" : "");
  $("quitarLinea").hidden = p.lineaCantada || p.fin; $("quitarLinea").textContent = p.conLinea ? "Quitar" : "Poner";
  $("quitarLinea").setAttribute("aria-label", p.conLinea ? "Quitar la línea de esta partida" : "Poner línea en esta partida");
  $("btnLinea").disabled = !p.conLinea || p.lineaCantada;
  if (balanceo) { const c = $("colgante"); c.classList.remove("vaiven"); void c.offsetWidth; c.classList.add("vaiven"); }
}
$("quitarLinea").onclick = e => { e.target.blur(); p.conLinea = !p.conLinea; guardarPartida(); pintar(); avisar(p.conLinea ? "Vuelve a haber línea." : "Sin línea: su premio pasa al bingo."); };
let tAviso;
function avisar(t) { $("aviso").textContent = t; $("aviso").classList.add("ver"); clearTimeout(tAviso); tAviso = setTimeout(() => $("aviso").classList.remove("ver"), 3200); }
let avisadoSonido = false;
Sonido.alFallar = () => { if (!avisadoSonido) { avisadoSonido = true; avisar("No se puede reproducir la voz. Revisa el sonido del equipo."); } };

/* ---------- Bucle ---------- */
function pintarPausa() { $("btnPausa").lastElementChild.textContent = corriendo ? "Pausa" : "Seguir"; }
function parar() { marcha++; corriendo = false; Sonido.callar(); Musica.para(); pintarPausa(); }
const locucion = (n, chiste) => ["n" + n, ...(cfg.cifras.includes(n) ? [250, "c" + n] : []), ...(chiste ? [350, chiste] : [])];
const textoChiste = c => !c ? "" : c[0] === "p" ? PROPOSITOS[+c.slice(1)] ?? "" : CHISTES[+c.slice(1)] ?? "";
// Clip que acompaña a la bola, o nada. Los propósitos salen barajados, sin repetir hasta que se acaban
function eligeChiste(n) {
  if (!TEMA.nv) return tocaChiste(n) ? "h" + n : "";
  if (cfg.propositos === "nunca" || (cfg.propositos === "ratos" && (p.i < 2 || Logica.azar(100) >= 28))) return "";
  if (!p.propositos?.length) p.propositos = Logica.barajar().filter(x => x <= PROPOSITOS.length).map(x => x - 1);
  return "p" + p.propositos.pop();
}
// Sintonías: villancico sintetizado en Navidad, tecno-pop en Nochevieja
const sintonia = cual => TEMA.nv ? Musica.pon(cual) : Sonido.tocar(...{ entrada: [Sonido.CASCABEL, .19], linea: [Sonido.CORTO, .16], bingo: [Sonido.FELIZ, .24] }[cual]);
function tocaChiste(n) { return cfg.humor === "siempre" || (cfg.humor === "ratos" && (CLASICOS.includes(n) || Logica.azar(100) < 40)); }

async function arrancar(antes = []) {
  if (!p || p.fin) return;
  Musica.para(); const m = ++marcha; corriendo = true; pintarPausa();
  if (antes.length) { await Sonido.decir([...antes, 500]); if (m !== marcha) return; }
  while (m === marcha) {
    // Si nos cortaron a mitad de una bola, se vuelve a cantar esa antes de sacar otra
    if (p.dicha) {
      if (p.i >= 90) { corriendo = false; pintarPausa(); await Sonido.decir([frase("ultima")]); return; }
      p.i++; p.dicha = false; p.chiste = eligeChiste(p.orden[p.i - 1]); guardarPartida();
      $("chiste").textContent = ""; pintar(true);
      if (TEMA.nv && p.orden[p.i - 1] <= 12) { Musica.pon("campanada-bola"); await new Promise(r => setTimeout(r, Sonido.musica ? 1100 : 0)); } else await Sonido.bolita();
      if (TEMA.nv && p.orden[p.i - 1] <= 12 && p.orden.slice(0, p.i).filter(x => x <= 12).length === 12) confeti(document.body);
      if (m !== marcha) return;
    }
    const n = p.orden[p.i - 1];
    if (p.i < 90) Sonido.precargar(["n" + p.orden[p.i], "c" + p.orden[p.i], ...(TEMA.nv ? [] : ["h" + p.orden[p.i]])].filter(k => k[0] !== "c" || p.orden[p.i] > 9));
    if (p.chiste === true) p.chiste = "h" + n; // partidas guardadas con la versión anterior
    $("chiste").textContent = textoChiste(p.chiste);
    if (!await Sonido.decir(locucion(n, p.chiste)) || m !== marcha) return;
    p.dicha = true; guardarPartida();
    const t0 = performance.now();
    while (performance.now() - t0 < PAUSAS[cfg.vel] * 1000) { await new Promise(r => setTimeout(r, 80)); if (m !== marcha) return; }
  }
}

/* ---------- Comprobar línea y bingo ---------- */
const salidos = () => p.orden.slice(0, p.i);
function cantan(tipo) {
  if (!p || p.fin) return;
  if (tipo === "linea" && !p.conLinea) return avisar("En esta partida no hay línea. ¡Vamos a bingo!");
  if (tipo === "linea" && p.lineaCantada) return avisar("La línea ya está cantada. ¡Vamos a bingo!");
  const min = tipo === "linea" ? 5 : 15;
  if (p.i < min) return avisar(`Imposible: solo han salido ${p.i} bolas y hacen falta ${min}.`);
  parar();
  comp = { tipo, min, nums: [], buenos: [] };
  $("comprobar").showModal(); prepararCarton();
  Sonido.decir([tipo === "linea" ? "f_hanlinea" : "f_hanbingo"]);
}
function prepararCarton() {
  comp.nums = []; $("meter").hidden = false; $("veredicto").hidden = true; $("entrada").value = "";
  $("tituloComp").textContent = comp.tipo === "linea" ? "Han cantado línea, comprobamos" : "Han cantado bingo, comprobamos";
  comp.carton = null; $("serie").value = "";
  $("btnFalsa").hidden = comp.buenos.length > 0;
  pintarComp();
}
const ficha = n => { const ok = salidos().includes(n); return `<button type="button" class="ficha ${ok ? "bien" : "mal"}" value="${n}" title="${ok ? "Ha salido" : "No ha salido"}. Pulsa para quitarlo">${n}</button>`; };
const porSerie = () => cfg.modoComp === "serie";
function pintarComp(aviso) {
  const { nums, min, tipo } = comp, s = porSerie();
  $("modoComp").querySelectorAll("button").forEach(b => { const si = b.value === cfg.modoComp; b.classList.toggle("activo", si); b.setAttribute("aria-pressed", si); });
  $("porSerie").hidden = !s; $("porNumeros").hidden = $("teclado").hidden = s;
  $("ayudaComp").textContent = s ? "Teclea las seis cifras del número de serie. Con la tecla S cambias a meter los números."
    : `Teclea los ${min} números del cartón, todos con dos cifras y seguidos: 01, 20, 89… Con la tecla S cambias al número de serie.`;
  if (s) {
    $("vistaCarton").innerHTML = comp.carton ? pintaCarton(comp.carton, salidos()) : "";
    $("avisoComp").textContent = aviso ?? ""; $("btnComprobar").disabled = !comp.carton;
    if (comp.carton) $("btnComprobar").focus(); else $("serie").focus();
    return;
  }
  $("fichas").innerHTML = nums.map(ficha).join("") + `<span class="ficha"></span>`.repeat(min - nums.length);
  $("avisoComp").textContent = aviso ?? Logica.aviso(tipo, nums);
  $("btnComprobar").disabled = nums.length < min;
  $("entrada").disabled = nums.length >= min;
  $("teclado").querySelectorAll("button").forEach(b => b.classList.toggle("meter", nums.includes(+b.value)));
  if (nums.length >= min) $("btnComprobar").focus(); else if ($("comprobar").open) $("entrada").focus();
}
function meter(n) {
  $("entrada").value = "";
  if (!(n >= 1 && n <= 90)) return pintarComp("Solo valen números del 1 al 90.");
  if (comp.nums.includes(n)) return pintarComp(`El ${n} ya está metido.`);
  if (comp.nums.length >= comp.min) return pintarComp(`Ya hay ${comp.min} números. Quita uno pulsándolo si te has equivocado.`);
  comp.nums.push(n); pintarComp();
}
function cambiarModo(m) { cfg.modoComp = m; guardar("bingo.cfg2", cfg); pintarComp(); }
$("modoComp").addEventListener("click", e => { if (e.target.value) cambiarModo(e.target.value); });
$("comprobar").addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "s" && !e.ctrlKey && !e.metaKey && !e.altKey && !$("meter").hidden) { e.preventDefault(); cambiarModo(porSerie() ? "numeros" : "serie"); }
});
function leerSerie(completa) {
  const v = $("serie").value = $("serie").value.replace(/\D/g, "").slice(0, 6), n = Logica.serie(v);
  comp.serie = n; comp.carton = n && (completa || v.length === 6) ? Logica.carton(n) : null;
  pintarComp(v.length === 6 && !n ? "Ese número de serie no existe." : completa && !n ? "Escribe el número de serie del cartón." : undefined);
}
$("serie").addEventListener("input", () => leerSerie(false));
$("serie").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); leerSerie(true); } });
for (let n = 1; n <= 90; n++) $("teclado").append(Object.assign(document.createElement("button"), { type: "button", value: n, textContent: n, tabIndex: -1 }));
$("teclado").addEventListener("click", e => { const n = +e.target.value; if (n) comp.nums.includes(n) ? quitar(n) : meter(n); });
const quitar = n => { comp.nums = comp.nums.filter(x => x !== n); pintarComp(); };
$("fichas").addEventListener("click", e => { if (+e.target.value) quitar(+e.target.value); });
$("entrada").addEventListener("input", e => {
  const crudo = e.target.value, v = crudo.replace(/\D/g, ""); e.target.value = v;
  if (v.length >= 2) meter(+v); else if (v && /\D$/.test(crudo)) meter(+v);
});
$("entrada").addEventListener("keydown", e => {
  if (e.key === "Enter") { e.preventDefault(); if (e.target.value) meter(+e.target.value); }
  else if (e.key === "Backspace" && !e.target.value && comp.nums.length) { e.preventDefault(); quitar(comp.nums.at(-1)); }
});
// Con el cartón completo el foco está en Comprobar: Retroceso sigue sirviendo para corregir
$("btnComprobar").addEventListener("keydown", e => { if (e.key !== "Backspace") return;
  e.preventDefault();
  if (porSerie()) { $("serie").value = $("serie").value.slice(0, -1); leerSerie(false); } else quitar(comp.nums.at(-1));
});

function totalPremio() {
  const r = Logica.premios(p);
  return comp.tipo === "linea" ? r.linea : r.bingo + (p.conLinea && !p.lineaCantada ? r.linea : 0);
}
$("btnComprobar").onclick = () => {
  const linea = comp.tipo === "linea", s = porSerie(), sal = salidos();
  const fila = s && linea ? Logica.mejorFila(comp.carton, sal) : null;
  const nums = !s ? comp.nums : linea ? fila.nums : comp.carton.flat().filter(Boolean), r = Logica.comprobar(nums, sal);
  const clave = [...nums].sort((a, b) => a - b).join();
  if (comp.buenos.includes(clave)) return pintarComp("Ese cartón ya lo has comprobado.");
  $("meter").hidden = true; $("veredicto").hidden = false; $("fichasV").innerHTML = s ? pintaCarton(comp.carton, sal, fila && r.ok ? fila.fila : -1) : nums.map(ficha).join("").replaceAll("<button type=\"button\"", "<span").replaceAll("</button>", "</span>");
  const que = linea ? "línea" : "bingo";
  let txt, voz;
  if (r.ok) {
    comp.buenos.push(clave); $("tituloComp").textContent = linea ? "¡Línea correcta!" : "¡Bingo correcto!";
    txt = r.retraso > 0 ? `Lo tenía desde la bola ${r.bola}. ¡Se ha dormido ${r.retraso === 1 ? "una bola" : r.retraso + " bolas"}!` : "Cantado en su bola, ni un suspiro de retraso.";
    voz = [uno(linea ? "lineaok" : "bingook", 2)];
    const premio = totalPremio(), k = comp.buenos.length, cada = Math.floor(premio / k);
    if (premio) voz.push(300, ...(k > 1 ? ["f_acada"] : [linea ? "f_premiolinea" : "f_premiobingo"]), ...Logica.vozDinero(cada));
    if (!linea) confeti();
  } else {
    $("tituloComp").textContent = linea ? "La línea no es correcta" : "El bingo no es correcto";
    txt = r.faltan.length === 1 ? `El ${r.faltan[0]} no ha salido.` : `No han salido: ${r.faltan.slice(0, -1).join(", ")} y ${r.faltan.at(-1)}.`;
    voz = [uno(linea ? "lineano" : "bingono", 2)];
  }
  if (s && fila && !r.ok) txt = `En su mejor fila ${r.faltan.length === 1 ? `falta el ${r.faltan[0]}` : `faltan el ${r.faltan.slice(0, -1).join(", el ")} y el ${r.faltan.at(-1)}`}.`;
  if (s) txt = `Cartón ${Logica.escribeSerie(comp.serie)}. ${txt}`;
  $("textoV").textContent = txt;
  const k = comp.buenos.length, total = totalPremio(), cada = Math.floor(total / (k || 1)), resto = total - cada * k;
  $("premioV").textContent = !k ? "" : (k === 1 ? `Premio de ${que}: ${euros(total)}` : `${k} ganadores a repartir ${euros(total)}: ${euros(cada)} para cada uno${resto ? resto === 1 ? ", y sobra 1 céntimo" : `, y sobran ${resto} céntimos` : ""}`)
    + (!linea && p.conLinea && !p.lineaCantada ? "\nNadie cantó la línea, así que su premio va incluido." : "");
  $("btnSeguir").textContent = !k ? "Seguir la partida" : linea ? "Seguir para bingo" : "Terminar y preparar otra";
  $("btnSeguir").focus();
  const m = marcha;
  (r.ok ? sintonia(linea ? "linea" : "bingo") : Promise.resolve()).then(() => { if (comp && m === marcha && !$("veredicto").hidden) Sonido.decir(voz); });
};
$("btnOtro").onclick = () => { Sonido.callar(); Musica.para(); prepararCarton(); };
$("btnFalsa").onclick = () => cerrarComp(["f_seguimos"]);
$("btnSeguir").onclick = () => {
  if (!comp.buenos.length) return cerrarComp();
  if (comp.tipo === "linea") { p.lineaCantada = true; guardarPartida(); pintar(); return cerrarComp(["f_parabingo"]); }
  $("comprobar").close(); comp = null; acabar();
};
function cerrarComp(voz = []) { Musica.para(); $("comprobar").close(); comp = null; arrancar(voz); }
$("comprobar").addEventListener("cancel", e => { // Esc
  e.preventDefault();
  if (comp.buenos.length) avisar("Ya hay un cartón premiado: usa el botón para seguir."); else if ($("meter").hidden) cerrarComp(); else cerrarComp(["f_seguimos"]);
});

/* ---------- Cartones ---------- */
$("verCartones").onclick = () => {
  $("qr").innerHTML = pintaQR(enlaceCarton(), "Código para abrir un cartón en el móvil");
  $("enlaceCarton").textContent = enlaceBonito(); $("cartones").showModal();
};
$("cerrarCart").onclick = () => $("cartones").close();

/* ---------- Fin de partida, teclas y varios ---------- */
function acabar() { parar(); p = null; guardar("bingo.partida", null); mostrarInicio(); }
let seguiaT = false;
$("siTerminar").onclick = () => { seguiaT = false; $("confirmar").close(); acabar(); };
$("noTerminar").onclick = () => $("confirmar").close();
$("confirmar").addEventListener("close", () => { if (seguiaT) arrancar(); });

const acciones = {
  linea: () => cantan("linea"), bingo: () => cantan("bingo"), ajustes: abrirAjustes,
  pausa: () => corriendo ? parar() : arrancar(),
  repetir: async () => {
    if (!p.i) return;
    const sigue = corriendo; parar(); const m = marcha, n = p.orden[p.i - 1];
    if (await Sonido.decir(["n" + n, ...(n > 9 ? [250, "c" + n] : [])]) && m === marcha) { p.dicha = true; if (sigue) { await new Promise(r => setTimeout(r, 900)); if (m === marcha) arrancar(); } }
  },
  siguiente: () => { p.dicha = true; arrancar(); },
  terminar: () => { seguiaT = corriendo; parar(); $("confirmar").showModal(); },
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-accion]"); if (!b) return;
  b.blur(); acciones[b.dataset.accion]();
});
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || $("juego").hidden || document.querySelector("dialog[open]")) return;
  const a = { l: "linea", b: "bingo", " ": "pausa", r: "repetir", n: "siguiente", a: "ajustes" }[e.key.toLowerCase()];
  if (a) { e.preventDefault(); acciones[a](); }
  else if (e.key === "+" || e.key === "-") { cfg.vel = Math.min(10, Math.max(1, cfg.vel + (e.key === "+" ? 1 : -1))); aplicarCfg(); }
});
function confeti(donde = $("comprobar")) {
  $("confeti").replaceChildren(...Array.from({ length: 50 }, (_, i) => {
    const f = document.createElement("i");
    f.style.cssText = `left:${i * 2}%;--c:${color(i + 1)};--x:${(i * 7 % 11 - 5) * 2}vw;--g:${(i % 7 - 3) * 240}deg;animation-delay:${i * 13 % 17 / 12}s`;
    return f;
  }));
  donde.append($("confeti")); // dentro del diálogo para que se vea por encima
  setTimeout(() => $("confeti").replaceChildren(), 6000);
}
async function despierta() { try { await navigator.wakeLock?.request("screen"); } catch {} } // que no se apague la pantalla
document.addEventListener("visibilitychange", () => { if (!document.hidden && p) despierta(); });

/* ---------- Edición Nochevieja ---------- */
const UVAS = n => Array.from({ length: 12 }, (_, i) => `<i class="uva${i < n ? " comida" : ""}"></i>`).join("");
function pintaUvas(salidos, n) { // cada número del 1 al 12 es una uva
  const q = salidos.filter(x => x <= 12).length;
  $("uvas").innerHTML = UVAS(q); $("etqUvas").textContent = q === 12 ? "¡Las doce uvas de la suerte!" : `Uvas de la suerte: ${q} de 12`;
  if (n <= 12) $("cifras").textContent = q === 12 ? "¡La última uva!" : "¡Uva de la suerte!";
}
function paraCancion() { if ($("cancion").classList.contains("activo")) Musica.para(); }
$("cancion").onclick = async () => {
  const b = $("cancion");
  if (b.classList.contains("activo")) return Musica.para();
  Sonido.callar(); b.classList.add("activo"); b.textContent = "Parar la canción";
  await Musica.pon("cancion", true); b.classList.remove("activo"); b.textContent = "Canción de Nochevieja";
};
let ensayo = 0;
const aguja = (id, g) => $(id).setAttribute("transform", `rotate(${g})`);
async function ensaya() {
  const e = ++ensayo, sigo = () => e === ensayo, espera = ms => new Promise(r => setTimeout(r, ms));
  Musica.para(); $("enOtra").hidden = true; $("enCerrar").textContent = "Parar"; $("racimo").innerHTML = UVAS(0); aguja("enH", -.5); aguja("enM", -6);
  $("enTexto").textContent = "Uvas preparadas. Ahora vienen los cuartos.";
  await Sonido.decir(["v_cuartos", 300]); if (!sigo()) return;
  $("enTexto").textContent = "Son los cuartos. ¡No comas todavía!"; aguja("enM", 0); aguja("enH", 0);
  if (Sonido.musica) await Musica.pon("cuartos"); else await espera(4000); if (!sigo()) return;
  $("enTexto").textContent = "¡Ahora sí!"; await Sonido.decir(["v_ahorasi", 250]); if (!sigo()) return;
  for (let i = 1; i <= 12; i++) { // una cada tres segundos, como las de verdad
    Musica.pon("campanada"); $("racimo").innerHTML = UVAS(i); $("enTexto").textContent = i === 12 ? "¡La última!" : `Uva ${i}`;
    const s = document.querySelector(".esfera"); s.classList.remove("toque"); void s.offsetWidth; s.classList.add("toque");
    await espera(3000); if (!sigo()) return;
  }
  $("enTexto").textContent = "¡Feliz año nuevo!"; confeti($("ensayo")); Musica.pon("bingo");
  $("enOtra").hidden = false; $("enCerrar").textContent = "Cerrar"; $("enOtra").focus();
  await espera(2500); if (sigo()) await Sonido.decir(["v_felizano"]);
}
$("verUvas").onclick = () => { $("ensayo").showModal(); ensaya(); };
$("enOtra").onclick = ensaya; $("enCerrar").onclick = () => $("ensayo").close();
$("ensayo").addEventListener("close", () => { ensayo++; Sonido.callar(); Musica.para(); });
if (TEMA.nv) {
  for (let i = 0; i < 12; i++) $("marcas").insertAdjacentHTML("beforeend", `<path d="M0 -51v${i % 3 ? 6 : 10}" transform="rotate(${i * 30})"/>`);
  const reloj = () => { // el reloj de la torre va en hora
    const h = new Date(), min = h.getMinutes();
    $("agujaM").setAttribute("transform", `rotate(${min * 6} 800 93)`); $("agujaH").setAttribute("transform", `rotate(${(h.getHours() % 12 + min / 60) * 30} 800 93)`);
    const d = Math.round((new Date(h.getFullYear(), 11, 31) - new Date(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5);
    $("cuentaAtras").textContent = d === 0 ? "¡Esta noche, uvas!" : d === 1 ? "Mañana, uvas." : d <= 31 ? `Faltan ${d} días para las uvas.` : h.getMonth() === 0 ? "¡Feliz año nuevo!" : "";
  };
  reloj(); setInterval(reloj, 15000);
}

aplicarCfg(); mostrarInicio();
