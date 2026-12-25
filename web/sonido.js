// Voz (clips ya grabados) y musiquilla (sintetizada). Todo local, sin internet.
const Sonido = {
  voz: "el", ritmo: 1, musica: true, turno: 0, actual: null, cache: new Map(), fallos: 0, alFallar: () => {},

  clip(k) {
    const id = `${this.voz}/${k}`;
    if (!this.cache.has(id)) {
      const a = new Audio(`audio/${id}.mp3`);
      a.preload = "auto";
      this.cache.set(id, a);
      if (this.cache.size > 60) this.cache.delete(this.cache.keys().next().value);
    }
    return this.cache.get(id);
  },
  precargar(lista) { lista.forEach(k => this.clip(k)); },

  callar() {
    this.turno++;
    if (this.actual) { this.actual.pause(); this.actual.dispatchEvent(new Event("cortado")); this.actual = null; }
  },

  // Dice la lista en orden. Un número en la lista es un silencio en ms. Devuelve false si lo han cortado.
  async decir(lista) {
    this.callar();
    const t = this.turno;
    for (const k of lista) {
      if (typeof k === "number") await new Promise(r => setTimeout(r, k));
      else await this.uno(this.clip(k));
      if (t !== this.turno) return false;
    }
    return true;
  },
  // Un único reproductor para todo: los móviles solo dejan sonar solo al que ya se ha tocado con el dedo
  rep: new Audio(),
  desbloquear() {
    if (this.actual) return;
    const r = this.rep, u = `audio/${this.voz}/mcon.mp3`;
    r.muted = true; r.src = u;
    r.play().then(() => { if (r.src.endsWith(u)) r.pause(); r.muted = false; }).catch(() => {});
  },
  uno(clip) {
    const a = this.rep;
    return new Promise(r => {
      const evs = ["ended", "error", "cortado"];
      let seguro;
      const fin = () => { clearTimeout(seguro); evs.forEach(e => a.removeEventListener(e, fin)); r(); };
      const falla = () => { this.alFallar(); seguro = setTimeout(fin, 700); };
      evs.forEach(e => a.addEventListener(e, fin));
      this.actual = a;
      a.muted = false; a.src = clip.src; a.playbackRate = this.ritmo; a.preservesPitch = true;
      seguro = setTimeout(fin, 20000); // nunca dejar la partida colgada por un audio
      a.play().catch(e => { if (e.name !== "AbortError") { clearTimeout(seguro); falla(); } });
    });
  },

  // Cajita de música
  ctx: null,
  nota(f, cuando, dura, vol = .12) {
    const c = this.ctx, g = c.createGain();
    g.gain.setValueAtTime(0, cuando);
    g.gain.linearRampToValueAtTime(vol, cuando + .01);
    g.gain.exponentialRampToValueAtTime(.0008, cuando + dura);
    g.connect(c.destination);
    [[1, 1], [4, .18]].forEach(([m, v]) => {
      const o = c.createOscillator(), h = c.createGain();
      o.frequency.value = f * m; h.gain.value = v; o.connect(h).connect(g); o.start(cuando); o.stop(cuando + dura);
    });
  },
  // Melodía: pares [semitonos desde do5, pulsos]
  tocar(mel, pulso = .2) {
    if (!this.musica) return Promise.resolve();
    try {
      this.ctx ??= new AudioContext(); this.ctx.resume();
      let t = this.ctx.currentTime + .05; const t0 = t;
      mel.forEach(([s, p]) => { if (s !== null) this.nota(523.25 * 2 ** (s / 12), t, Math.max(.5, p * pulso * 1.6)); t += p * pulso; });
      return new Promise(r => setTimeout(r, (t - t0) * 1000 + 150));
    } catch { return Promise.resolve(); }
  },
  CASCABEL: [[4, 1], [4, 1], [4, 2], [4, 1], [4, 1], [4, 2], [4, 1], [7, 1], [0, 1.5], [2, .5], [4, 3]],
  CORTO: [[4, 1], [7, 1], [12, 2]],
  FELIZ: [[-5, 1], [0, 1], [0, .5], [2, .5], [0, .5], [-1, .5], [-3, 1], [-3, 1], [-3, 1], [2, 1], [2, .5], [4, .5], [2, .5], [0, .5], [-1, 1], [-5, 1], [-5, 1], [4, 1], [4, .5], [5, .5], [4, .5], [2, .5], [0, 1], [-3, 1], [-5, .5], [-5, .5], [-3, 1], [2, 1], [-1, 1], [0, 2]],
  bolita() { return this.tocar([[7, .6], [12, .6]], .13); },
};
/* Música ya grabada (edición Nochevieja), en su propio reproductor para que no la corte la voz */
const Musica = {
  rep: new Audio(), fin: null,
  // Devuelve una promesa que acaba con la música, o cuando algo la para
  pon(nombre, siempre) {
    this.para();
    if (!Sonido.musica && !siempre) return Promise.resolve();
    const a = this.rep;
    return new Promise(r => {
      const seguro = setTimeout(() => this.para(), 100000);
      this.fin = () => { clearTimeout(seguro); a.onended = a.onerror = null; this.fin = null; r(); };
      a.onended = a.onerror = () => this.fin?.();
      a.muted = false; a.src = `musica/${nombre}.mp3`; a.currentTime = 0;
      a.play().catch(e => { if (e.name !== "AbortError") this.fin?.(); });
    });
  },
  para() { this.rep.pause(); this.fin?.(); },
  desbloquear() { const a = this.rep; if (this.fin) return; a.muted = true; a.src = "musica/campanada.mp3"; a.play().then(() => { if (!this.fin) a.pause(); a.muted = false; }).catch(() => {}); },
};
addEventListener("click", () => { Sonido.desbloquear(); if (TEMA.nv) Musica.desbloquear(); }, { capture: true, once: true });
