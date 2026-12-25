// Снег за книжкой. По умолчанию выключен, включается кнопкой со снежинкой
const Snow = {
  on: false, run: false, bits: [],
  init(){ this.c = document.getElementById("snow"); this.g = this.c.getContext("2d"); this.b = document.getElementById("flake"); this.b.onclick = () => this.set(!this.on); addEventListener("resize", () => this.size()); this.size(); },
  size(){ const k = Math.min(devicePixelRatio, 2); this.k = k; this.c.width = innerWidth * k; this.c.height = innerHeight * k; const n = Math.round(Math.min(320, innerWidth * innerHeight / 4200)); this.bits = Array.from({ length: n }, () => { const z = Math.random() ** 1.7; return { x: Math.random(), y: Math.random(), z, r: .7 + z * 3.1, v: 16 + z * 46, w: Math.random() * 6.28, s: .3 + Math.random() * .7 }; }); },
  set(on){ this.on = on; this.b.setAttribute("aria-pressed", on); this.c.classList.toggle("on", on); clearTimeout(this.off); if (on){ this.age = 0; const q = this.bits.map(p => [.65 * Math.random() + .35 * p.y, p]).sort((a, b) => a[0] - b[0]); q.forEach(([, p], i) => { p.at = 5 * (i / q.length) ** .75; }); } // первые снежинки сверху, полный снег секунд через шесть
    if (on && !this.run){ this.run = true; this.t = performance.now(); requestAnimationFrame(t => this.loop(t)); } if (!on) this.off = setTimeout(() => { this.run = false; }, 1300); },
  loop(t){ if (!this.run) return; this.draw(Math.min(.05, (t - this.t) / 1000)); this.t = t; requestAnimationFrame(t => this.loop(t)); },
  // z - близость: ближние снежинки крупнее, быстрее и чуть размыты
  draw(dt){ this.age += dt; const { g, k } = this, W = this.c.width, H = this.c.height; g.clearRect(0, 0, W, H); g.fillStyle = "#fff"; for (const p of this.bits){ p.w += dt * p.s; p.y += p.v * dt * k / H; p.x += (Math.sin(p.w) * 11 + 5) * (.4 + p.z) * dt * k / W; if (p.y > 1.02){ p.y = -.02; p.x = Math.random(); } if (p.x > 1.02) p.x = -.02; if (p.x < -.02) p.x = 1.02; const a = Math.max(0, Math.min(1, (this.age - (p.at || 0)) / 1.3)); if (!a) continue; g.globalAlpha = a * (.28 + .6 * (1 - Math.abs(p.z - .45))); g.beginPath(); g.arc(p.x * W, p.y * H, p.r * k, 0, 6.3); g.fill(); } g.globalAlpha = 1; }
};
Snow.init();
