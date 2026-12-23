// Reglas del bingo, sin nada de pantalla ni sonido.
const Logica = {
  // Barajado Fisher-Yates con el generador criptográfico del navegador, sin sesgo de módulo
  azar(max) {
    const lim = Math.floor(0x100000000 / max) * max, b = new Uint32Array(1);
    do crypto.getRandomValues(b); while (b[0] >= lim);
    return b[0] % max;
  },
  barajar() {
    const v = Array.from({ length: 90 }, (_, i) => i + 1);
    for (let i = 89; i > 0; i--) { const j = Logica.azar(i + 1); [v[i], v[j]] = [v[j], v[i]]; }
    return v;
  },
  // "1,50" o "1.50" -> 150 céntimos; null si no es un importe
  aCentimos(t) {
    const m = String(t).trim().replace(/\s|€/g, "").match(/^(\d{1,5})(?:[.,](\d{1,2}))?$/);
    return m ? +m[1] * 100 + +(m[2] || "0").padEnd(2, "0") : null;
  },
  // Todo en céntimos enteros. Sin línea, su parte se suma al bingo.
  premios({ precio, vendidos, pctLinea, pctBingo, conLinea }) {
    const bote = precio * vendidos;
    const total = Math.round(bote * (pctLinea + pctBingo) / 100);
    const linea = conLinea ? Math.round(bote * pctLinea / 100) : 0;
    return { bote, linea, bingo: total - linea, casa: bote - total };
  },
  decena: n => Math.min(8, Math.floor(n / 10)), // columna del cartón: 1-9, 10-19 ... 80-90
  // Avisos de números imposibles en un cartón español
  aviso(tipo, nums) {
    const c = Array(9).fill(0); nums.forEach(n => c[Logica.decena(n)]++);
    const max = tipo === "linea" ? 1 : 3, i = c.findIndex(x => x > max);
    if (i < 0) return "";
    const r = i ? `${i * 10} al ${i === 8 ? 90 : i * 10 + 9}` : "1 al 9";
    return tipo === "linea"
      ? `Ojo: una línea no puede llevar dos números del ${r}. Repasa lo que has metido.`
      : `Ojo: un cartón no puede llevar más de tres números del ${r}. Repasa lo que has metido.`;
  },
  comprobar(nums, salidos) {
    const faltan = nums.filter(n => !salidos.includes(n));
    const bola = faltan.length ? 0 : Math.max(...nums.map(n => salidos.indexOf(n))) + 1;
    return { ok: !faltan.length, faltan, bola, retraso: salidos.length - bola };
  },
  /* Cartones a partir del número de serie (1 a 999999). Es una fórmula: la misma serie da siempre el mismo
     cartón en cualquier aparato, sin guardar nada. NO TOCAR: cambiaría los cartones ya repartidos.
     Van de seis en seis (1-6, 7-12...): entre los seis llevan los 90 números, sin repetir ninguno.
     Cada cartón son 3 filas de 9 casillas; 0 es hueco. */
  primeraDeSeis: serie => serie - (serie - 1) % 6,
  carton: serie => Logica.seis(Logica.primeraDeSeis(serie))[(serie - 1) % 6],
  seis(primera) {
    let s = Math.imul(primera ^ 0x9E3779B9, 0x85EBCA6B) >>> 0;
    const azar = max => { // mulberry32
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * max);
    };
    const mezcla = v => { for (let i = v.length - 1; i > 0; i--) { const j = azar(i + 1); [v[i], v[j]] = [v[j], v[i]]; } return v; };
    const COL = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    const numeros = COL.map(c => { const de = c ? c * 10 : 1, a = c === 8 ? 90 : c * 10 + 9; return mezcla(Array.from({ length: a - de + 1 }, (_, i) => de + i)); });
    // Cada cartón lleva uno de cada columna; los 36 restantes se reparten a seis por cartón, sin pasar de tres por columna
    let cuantos;
    do {
      const sobra = mezcla(COL.flatMap(c => Array(numeros[c].length - 6).fill(c)));
      cuantos = [0, 1, 2, 3, 4, 5].map(k => { const v = Array(9).fill(1); sobra.slice(k * 6, k * 6 + 6).forEach(c => v[c]++); return v; });
    } while (cuantos.some(v => v.some(x => x > 3)));
    return cuantos.map(v => {
      let en; // en qué filas cae cada columna, hasta que salgan cinco números por fila
      do en = v.map(k => mezcla([0, 1, 2]).slice(0, k).sort());
      while ([0, 1, 2].some(f => en.filter(x => x.includes(f)).length !== 5));
      const carton = [0, 1, 2].map(() => Array(9).fill(0));
      en.forEach((filas, c) => numeros[c].splice(0, filas.length).sort((a, b) => a - b).forEach((n, i) => carton[filas[i]][c] = n));
      return carton;
    });
  },
  serie: t => /^\d{1,6}$/.test(String(t).trim()) && +t > 0 ? +t : null,
  escribeSerie: n => String(n).padStart(6, "0"),
  // La mejor fila para línea: la que se completó antes o, si no hay, la que menos números le faltan
  mejorFila(carton, salidos) {
    return carton.map((f, i) => { const nums = f.filter(Boolean); return { fila: i, nums, r: Logica.comprobar(nums, salidos) }; })
      .sort((a, b) => a.r.faltan.length - b.r.faltan.length || a.r.bola - b.r.bola)[0];
  },
  // Importe -> lista de clips de voz
  vozDinero(cent) {
    const hasta999 = n => {
      if (n === 100) return ["m100"];
      const r = [], h = Math.floor(n / 100), d = n % 100;
      if (h) r.push("mc" + h);
      if (d) r.push((d > 90 || (d % 10 === 1 && d !== 11)) ? "m" + d : "n" + d);
      return r;
    };
    const e = Math.floor(cent / 100), c = cent % 100, k = Math.floor(e / 1000), r = [];
    if (k) { if (k > 1) r.push(...hasta999(k)); r.push("mmil"); }
    r.push(...hasta999(e % 1000));
    if (!e && !c) r.push("m0");
    if (e || !c) r.push(e === 1 ? "meuro" : "meuros");
    if (c) { if (e) r.push("mcon"); r.push(...hasta999(c), c === 1 ? "mcent1" : "mcent"); }
    return r;
  },
};
if (typeof module !== "undefined") module.exports = Logica;
