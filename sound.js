// Временные звуки: считаются кодом и отдаются как wav
const SR = 22050;
const SOUND = {
  noise(n, k, seed){ const o = new Float32Array(n), r = rnd(seed); let a = 0, b = 0; for (let i = 0; i < n; i++){ a += k * (r() * 2 - 1 - a); b += k * (a - b); o[i] = b; } return o; },
  waves(n){ const lo = this.noise(n, .09, 11), hi = this.noise(n, .5, 23), o = new Float32Array(n), T = n / SR; for (let i = 0; i < n; i++){ const t = i / SR, a = Math.pow(.5 + .5 * Math.sin(6.2832 * 5 * t / T - 1.6), 2.2), b = Math.pow(.5 + .5 * Math.sin(6.2832 * 7 * t / T + 1), 3); o[i] = lo[i] * (.5 + 1.9 * a + b) + hi[i] * .2 * a * a; } return o; },
  street(n){ const lo = this.noise(n, .02, 7), mid = this.noise(n, .16, 41), o = new Float32Array(n), cars = [3, 9, 14.5, 19, 26, 31, 37, 43]; for (let i = 0; i < n; i++){ const t = i / SR; let c = 0; for (const k of cars) c += Math.exp(-((t - k) ** 2) / 1.6); o[i] = lo[i] * 4 + mid[i] * (.22 + c * 1.2); }
    for (let s = .3; s < n / SR - .3; s += .56){ const a = Math.floor(s * SR), r = rnd(Math.floor(s * 997) + 3); for (let i = 0; i < 1500; i++) o[a + i] += (r() * 2 - 1) * .07 * Math.exp(-i / 330); } return o; },
  guitar(n){
    const o = new Float32Array(n), w = this.waves(n), beat = .5, r = rnd(77);
    const pluck = (f, at, v) => { const P = Math.round(SR / f), b = new Float32Array(P); let last = 0; for (let i = 0; i < P; i++) b[i] = last = last * .55 + (r() * 2 - 1) * .45; const a = Math.floor(at * SR), L = SR * 2.6; for (let i = 0, j = 0; i < L; i++, j = (j + 1) % P){ const x = b[j]; b[j] = (x + b[(j + 1) % P]) * .4985; o[(a + i) % n] += x * v * Math.min(1, (L - i) / 2000); } };
    const ch = [[110, 220, 261.63, 329.63, 440], [146.83, 220, 293.66, 349.23, 440], [98, 196, 246.94, 293.66, 392], [130.81, 196, 261.63, 329.63, 392]];
    for (let bar = 0; bar * beat * 4 < n / SR - .1; bar++){ const c = ch[bar % 4], t = bar * beat * 4; pluck(c[0], t, .95); pluck(c[0], t + beat * 2.5, .6); [2, 3, 4, 3, 2, 3, 1].forEach((k, i) => pluck(c[k], t + beat * (.5 + i * .5), .5 + (i % 3 === 0) * .16)); if (bar % 2) pluck(c[4] * 1.122, t + beat * 3.75, .28); }
    const d = Math.floor(SR * .19); for (let i = d; i < n; i++) o[i] += o[i - d] * .26;
    for (let i = 0; i < n; i++) o[i] = o[i] * (.8 + .2 * Math.sin(i / SR * 6.2832 * 5.5)) + w[i] * .22; return o; },
  glass(n){ const m = this.guitar(n), s = this.street(n), o = new Float32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++){ a += .075 * (m[i] - a); b += .075 * (a - b); o[i] = b * 1.3 + s[i] * .55; } return o; }
};
function wav(kind){
  const n = SR * 48, d = SOUND[kind](n); let m = 0; for (const x of d) m = Math.max(m, Math.abs(x));
  const b = new ArrayBuffer(44 + n * 2), v = new DataView(b), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++){ const f = Math.min(1, i / 1500, (n - i) / 1500); v.setInt16(44 + i * 2, d[i] / m * .8 * f * 32767, true); }
  return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
}
const Player = {
  now: 0, on: false, air: 0, shift: [], auto: true, els: [], timer: 0,
  init(){
    ZINE.tracks.forEach(() => { const a = new Audio(); a.loop = true; a.preload = "auto"; this.els.push(a); });
    const $ = id => document.getElementById(id); this.$ = $;
    $("play").onclick = () => this.on ? this.pause() : this.play();
    $("prev").onclick = () => this.manual(-1); $("next").onclick = () => this.manual(1);
    this.menu();
    $("seek").oninput = e => { const a = this.els[this.now]; if (a.duration){ a.currentTime = e.target.value / 1000 * a.duration; this.shift[this.now] = a.currentTime - this.air; } };
    setInterval(() => this.tick(), 50); this.show();
  },
  // звук идет через Web Audio, чтобы плавный переход работал и на iPhone
  load(i){ const a = this.els[i], t = ZINE.tracks[i]; return a.wait ||= (async () => { let u; if (t.src.startsWith("data:")) try { const [m, d] = t.src.split(","), raw = atob(d), b = new Uint8Array(raw.length); for (let k = 0; k < b.length; k++) b[k] = raw.charCodeAt(k); u = URL.createObjectURL(new Blob([b], { type: m.slice(5).split(";")[0] })); } catch (e) {} else if (t.src) try { const q = await fetch(t.src, { headers: { Range: "bytes=0-1" } }); if (q.status === 206){ a.src = t.src; return; } q.body?.cancel(); // сервер отдает по частям: песня играет, не дожидаясь полной загрузки
      const r = await fetch(t.src); u = r.ok ? URL.createObjectURL(await r.blob()) : ""; } catch (e) {} a.src = u || t.src || wav(t.make); })(); },
  async preload(){ for (let i = 0; i < this.els.length; i++){ await this.load(i); await new Promise(r => setTimeout(r, 30)); } },
  wire(){
    if (this.ctx || this.plain) return;
    // файл, открытый с диска: браузер глушит Web Audio, поэтому громкость ведем у самого аудио
    if (location.protocol === "file:" || self.origin === "null"){ this.plain = true; this.els.forEach(a => { a.volume = 0; }); return; }
    const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C();
    this.main = this.ctx.createGain(); this.main.gain.value = this.master(); this.main.connect(this.ctx.destination);
    this.els.forEach((a, i) => { a.gain = this.ctx.createGain(); a.gain.gain.value = 0; this.ctx.createMediaElementSource(a).connect(a.gain).connect(this.main); if (i !== this.now && a.src) a.play().then(() => { if (i !== this.now) a.pause(); }).catch(() => {}); });
  },
  // где песня была бы сейчас, если бы все это время играла в эфире
  spot(i){ const d = this.els[i].duration; this.shift[i] ??= (ZINE.tracks[i].cue || 0) - this.air; return d ? ((this.shift[i] + this.air) % d + d) % d : 0; },
  // место внутри доли: номер доли, доля пройденного пути до следующей и ее длина
  beat(i, t){ const b = BEATS[ZINE.tracks[i].name]; if (!b || b.length < 9) return null; let lo = 0, hi = b.length - 2; while (lo < hi){ const m = (lo + hi + 1) >> 1; if (b[m] <= t) lo = m; else hi = m - 1; } const s = Math.max(0, Math.min(b.length - 9, lo - 4)); return { t: b[lo], f: (t - b[lo]) / (b[lo + 1] - b[lo]), len: (b[s + 8] - b[s]) / 8 }; },
  // новая песня подхватывает темп и долю той, что сейчас затихает
  tune(i){
    const a = this.els[i]; if (a.level || !a.duration) return; let to = this.spot(i); a.base = 1; a.mate = -1; a.fix = 0; a.born = performance.now();
    const o = this.quick ? -1 : this.els.findIndex((e, k) => k !== i && e.level > .3 && !e.paused), B = o < 0 ? null : this.beat(o, this.els[o].currentTime), A = this.beat(i, to);
    if (A && B){ const r = A.len / B.len; if (r > .9 && r < 1.11){ a.base = r; a.mate = o; to = A.t + B.f * A.len; } }
    if (Math.abs(a.currentTime - to) > .05) a.currentTime = to; a.want = a.playbackRate = a.base;
  },
  // пока новая песня еще беззвучна, точно ставим ее в долю
  locked(a, t){
    if (a.level || !(a.mate >= 0) || t - a.born > 1800) return true; if (t - (a.moved || a.born) < 260) return false;
    const o = this.els[a.mate], A = this.beat(this.now, a.currentTime), B = this.beat(a.mate, o.currentTime); if (!A || !B) return true;
    let e = A.f - B.f; e -= Math.round(e); if (Math.abs(e * A.len) < .035 || a.fix >= 3) return true;
    a.lag = a.fix ? (a.lag || 0) - e * A.len : -e * A.len; a.fix++; a.moved = t; a.currentTime = Math.max(0, a.currentTime - e * A.len + (a.fix > 1 ? a.lag * .5 : a.lag > 0 ? a.lag * .5 : 0)); return false;
  },
  rate(a, r){ a.want = r; if (Math.abs(a.playbackRate - r) > .004) a.playbackRate = r; },
  async play(){ this.on = true; this.wire(); if (this.ctx) this.ctx.resume(); this.show(); const i = this.now, a = this.els[i]; if (!a.src) await this.load(i); if (!this.on || i !== this.now) return; try { if (a.duration) this.tune(i); else a.addEventListener("loadedmetadata", () => this.tune(i), { once: true }); await a.play(); this.began = true; } catch (e) { if (e.name !== "AbortError"){ this.on = false; this.show(); } } },
  pause(){ this.on = false; this.began = true; this.show(); },
  // своя песня: играет только она, по кругу, пока не вернут задумку зина
  pick(i){ this.auto = false; this.quick = true; if (i !== this.now) this.shift[i] = -this.air; this.now = i; this.play(); },
  manual(d){ this.pick((this.now + d + this.els.length) % this.els.length); },
  restore(){ this.auto = true; this.quick = true; const t = this.scored(this.spread || 0); if (t !== this.now) this.go(t); else this.show(); },
  scored(s){ return ZINE.score[Math.min(s, ZINE.score.length - 1)]; },
  open(on){ this.$("menu").hidden = !on; this.$("burger").setAttribute("aria-expanded", on); },
  get opened(){ return !this.$("menu").hidden; },
  // общая громкость: ползунок 0-100, на слух меняется ровно; выбор запоминается в браузере
  loud: 80, master(){ return (this.loud / 100) ** 2 / .64 * .75; },
  setLoud(n, keep){
    this.loud = Math.max(0, Math.min(100, Math.round(n))); for (const id of ["v1", "v2"]){ const e = this.$(id); e.value = this.loud; e.style.setProperty("--v", this.loud + "%"); }
    this.$("w0").style.display = this.loud ? "none" : ""; this.$("w1").style.display = this.loud ? "" : "none"; this.$("w2").style.display = this.loud > 50 ? "" : "none";
    if (this.main) this.main.gain.setTargetAtTime(this.master(), this.ctx.currentTime, .04); if (this.plain) this.els.forEach(a => { a.volume = Math.min(1, (a.v || 0) * this.master()); });
    if (keep) try { localStorage.setItem("zine-loud", this.loud); } catch (e) {}
  },
  pop(on){ this.$("pop").hidden = !on; this.$("loud").setAttribute("aria-expanded", on); if (on) this.open(false); },
  volume(){
    const $ = this.$; let n = null; try { n = localStorage.getItem("zine-loud"); } catch (e) {} this.setLoud(n === null || isNaN(n) ? 80 : +n);
    for (const id of ["v1", "v2"]) $(id).oninput = e => this.setLoud(+e.target.value, true);
    $("loud").onclick = () => this.pop($("pop").hidden);
    addEventListener("pointerdown", e => { if (!$("pop").hidden && !$("vol").contains(e.target)){ this.pop(false); if (e.target.closest("#stage")) e.stopPropagation(); } }, true); // клик мимо закрывает и не листает
    addEventListener("keydown", e => { if (e.key === "Escape" && !$("pop").hidden){ this.pop(false); $("loud").focus(); } });
    addEventListener("pointerup", e => { if (e.target.type === "range") e.target.blur(); }); // после мышки стрелки снова листают зин
    $("vol").addEventListener("wheel", e => { e.stopPropagation(); if (!$("pop").hidden) this.setLoud(this.loud - Math.sign(e.deltaY) * 4, true); }, { passive: true });
  },
  menu(){
    const $ = this.$, list = $("list"); $("mt").textContent = ZINE.songsTitle; $("mp").textContent = ZINE.songsText; $("ml").src = ZINE.pages.find(p => p.kind === "tracks").logo;
    ZINE.tracks.forEach((t, i) => { const li = document.createElement("li"), b = document.createElement("button"), n = document.createElement("b"), w = document.createElement("span"); n.textContent = t.name; w.textContent = t.by; b.append(n, w); b.onclick = () => this.pick(i); li.append(b); list.append(li); });
    this.volume(); $("burger").onclick = () => { this.pop(false); this.open(!this.opened); }; $("back2").onclick = () => this.restore();
    $("menu").addEventListener("wheel", e => e.stopPropagation()); addEventListener("keydown", e => { if (e.key === "Escape" && this.opened){ this.open(false); $("burger").focus(); } });
  },
  page(s){ this.spread = s; clearTimeout(this.timer); this.timer = setTimeout(() => { const t = this.scored(s); if (this.auto && t !== this.now){ this.quick = false; this.go(t); } }, 80); },
  go(i){ this.now = i; if (this.on) this.play(); else this.show(); },
  // старый трек затихает, пока новый набирает громкость; при возврате трек продолжается с того же места
  tick(){
    const t = performance.now(), dt = (t - (this.t || t)) / 1000; this.t = t; const F = this.quick ? 2 : Math.max(ZINE.fade, ...this.els.map((a, i) => (i === this.now || a.level > 0) && ZINE.tracks[i].fade || 0)), gap = !this.quick && F > ZINE.fade ? ZINE.tracks[this.now].gap || .12 : 0; if (this.on && !this.els[this.now].paused) this.air += dt;
    const cur = this.els[this.now], ready = !cur.paused && !cur.seeking && cur.readyState > 2 && this.locked(cur, t), alone = !this.els.some((a, i) => i !== this.now && a.level > 0);
    this.els.forEach((a, i) => {
      const was = a.level || 0, up = this.on && i === this.now; if (up && !ready) return;
      if (up) a.level = Math.min(1, was + dt / (alone && was < .02 || a.solo ? (this.greeted || !this.auto ? 1 : ZINE.intro) : F)); else if (!this.on || ready) a.level = Math.max(0, was - dt / (this.on ? F : .5));
      if (up && !was) a.solo = alone; if (a.level === 1){ a.solo = false; this.greeted = true; }
      if (a.level !== was){ const v = Math.sin(Math.max(0, (a.level - gap) / (1 - gap)) * Math.PI / 2) ** 2 * (ZINE.tracks[i].vol || .76); a.v = v; if (this.plain) a.volume = Math.min(1, v * this.master()); else if (a.gain) a.gain.gain.linearRampToValueAtTime(v, this.ctx.currentTime + .08); }
      if (!up && !a.level && was){ a.pause(); this.shift[i] = this.ended === i ? undefined : a.currentTime - this.air; if (this.ended === i) this.ended = -1; a.playbackRate = 1; }
    });
    // песня подходит к концу: так же плавно заходим на следующую
    if (this.auto && ready && this.on && cur.level === 1 && cur.duration - cur.currentTime < 12){ this.shift[this.now] = undefined; const was = this.now; this.quick = false; this.go((was + 1) % this.els.length); this.shift[was] = undefined; this.ended = was; }
    if (ready && this.on){ // держим доли вместе, пока слышны обе песни, потом мягко возвращаем родной темп
      const lim = cur.level > gap ? .015 : .08, o = this.els[cur.mate]; if (o && o.level > 0){ const A = this.beat(this.now, cur.currentTime), B = this.beat(cur.mate, o.currentTime); if (A && B){ let e = A.f - B.f; e -= Math.round(e); this.rate(cur, Math.max(.87, Math.min(1.12, A.len / B.len * (1 - Math.max(-lim, Math.min(lim, e * .4)))))); } }
      else { cur.mate = -1; if (cur.playbackRate !== 1){ this.rate(cur, cur.want + (1 - cur.want) * Math.min(1, dt / 3)); if (Math.abs(cur.want - 1) < .006) cur.want = cur.playbackRate = 1; } }
    }
    const a = this.els[this.now], p = a.duration ? (a.paused && !a.level ? this.spot(this.now) : a.currentTime) / a.duration : 0, s = this.$("seek"); s.value = p * 1000; s.style.setProperty("--p", p * 100 + "%");
  },
  async show(){
    [...this.$("list").querySelectorAll("button")].forEach((b, i) => b.setAttribute("aria-current", i === this.now)); this.$("burger").classList.toggle("own", !this.auto);
    this.$("back2").disabled = this.auto; this.$("back2").textContent = this.auto ? "Сейчас играет как задумано" : "Вернуть как задумано";
    const t = ZINE.tracks[this.now], $ = this.$; $("name").textContent = t.name; $("by").textContent = t.by; $("play").setAttribute("aria-label", this.on ? "Пауза" : "Играть"); $("pi").setAttribute("d", this.on ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4v16l13-8z");
    if (this.drawn === this.now) return; this.drawn = this.now; const n = this.now, g = $("art").getContext("2d"), im = t.cover && await loadImg(t.cover); if (n !== this.now) return;
    if (im) coverFit(g, im, 0, 0, 312, 312);
  }
};
