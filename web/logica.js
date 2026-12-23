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
