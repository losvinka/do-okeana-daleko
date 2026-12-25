// Рисунки-заглушки и верстка страниц на canvas
const PW = 1050, PH = 1400;
function rnd(seed){ let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function sheet(w, h){ const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function grad(g, x0, y0, x1, y1, ...cs){ const l = g.createLinearGradient(x0, y0, x1, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; }
function box(g, c, x, y, w, h){ g.fillStyle = c; g.fillRect(x, y, w, h); }
function oval(g, c, x, y, a, b, r = 0){ g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }

function houses(g, w, base, r, color, side, lit, min, max){
  let x = -40;
  while (x < w){
    const bw = 130 + r() * 170, bh = min + r() * (max - min);
    box(g, color, x, base - bh, bw, bh);
    box(g, side, x + bw * .8, base - bh, bw * .2, bh);
    for (let yy = base - bh + 24; yy < base - 30; yy += 34) for (let xx = x + 14; xx < x + bw * .8 - 18; xx += 28)
      box(g, r() < .13 ? lit : "rgba(30,40,52,.32)", xx, yy, 14, 18);
    box(g, "#eef1f2", x, base - bh - 6, bw, 8);
    x += bw + 10 + r() * 60;
  }
}
function tree(g, x, y, len, a, d){
  if (!d) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
  g.lineWidth = d * 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
  tree(g, x2, y2, len * .74, a - .42, d - 1); tree(g, x2, y2, len * .76, a + .36, d - 1);
}
function snow(g, w, h, r, n){ for (let i = 0; i < n; i++){ const s = 1.5 + r() * 5; oval(g, `rgba(255,255,255,${.4 + r() * .5})`, r() * w, r() * h, s, s); } }
function walker(g, x, y, s, coat, hat){
  g.save(); g.translate(x, y); g.scale(s, s);
  box(g, "#15181d", -22, -80, 17, 80); box(g, "#1b1f25", 6, -84, 17, 80);
  g.fillStyle = coat; g.beginPath(); g.moveTo(-26, -212); g.quadraticCurveTo(0, -232, 26, -212); g.quadraticCurveTo(48, -170, 40, -62); g.lineTo(-40, -62); g.quadraticCurveTo(-48, -170, -26, -212); g.fill();
  g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.moveTo(12, -218); g.quadraticCurveTo(48, -190, 40, -62); g.lineTo(14, -62); g.fill();
  oval(g, "#c39a80", 0, -240, 19, 23); g.fillStyle = hat; g.beginPath(); g.arc(0, -245, 23, 3.0, 6.4); g.fill(); g.fillRect(-23, -247, 46, 9);
  g.restore();
}
function board(g, x, y, len, wd, rot, c, stripe, kind){
  g.save(); g.translate(x, y); g.rotate(rot);
  const p = new Path2D(`M0 ${-len/2}C${wd*.62} ${-len*.3} ${wd*.6} ${len*.25} ${wd*.24} ${len/2}Q0 ${len*.52} ${-wd*.24} ${len/2}C${-wd*.6} ${len*.25} ${-wd*.62} ${-len*.3} 0 ${-len/2}Z`);
  g.save(); g.translate(34, 14); g.fillStyle = "rgba(70,25,5,.3)"; g.fill(p); g.restore();
  g.fillStyle = c; g.fill(p); g.save(); g.clip(p);
  if (kind === 0){ box(g, stripe, -wd, -len * .22, wd * 2, len * .07); box(g, stripe, -wd, -len * .12, wd * 2, len * .025); }
  if (kind === 1){ box(g, stripe, -wd, len * .12, wd * 2, len); }
  if (kind === 2){ oval(g, stripe, 0, -len * .16, wd * .3, wd * .3); }
  box(g, "rgba(0,0,0,.13)", wd * .2, -len, wd, len * 2); box(g, "rgba(90,50,20,.55)", -2, -len, 4, len * 2);
  g.restore(); g.restore();
}
function frond(g, x, y, len, a, c, dark){
  g.save(); g.translate(x, y); g.rotate(a);
  for (let i = 1; i <= 22; i++){ const t = i / 22, px = len * t, py = -len * .26 * t * (1 - t) * 3 + len * .22 * t * t, l = len * .36 * Math.sin(Math.PI * (t * .86 + .1));
    for (const s of [-1, 1]){ g.fillStyle = s < 0 ? c : dark; g.save(); g.translate(px, py); g.rotate(s * (1.02 - t * .5) + t * .35); g.beginPath(); g.moveTo(0, -len*.012); g.quadraticCurveTo(l * .5, -len * .034, l, 0); g.quadraticCurveTo(l * .5, len * .022, 0, len*.012); g.fill(); g.restore(); } }
  g.strokeStyle = dark; g.lineWidth = len * .014; g.beginPath(); g.moveTo(0, 0); for (let t = 0; t <= 1.001; t += .05) g.lineTo(len * t, -len * .26 * t * (1 - t) * 3 + len * .22 * t * t); g.stroke();
  g.restore();
}
function palm(g, x, y, len, c, dark){ [-2.95, -2.45, -.2, -.72, -2.0, -1.15, -1.58].forEach((a, i) => { g.save(); if (Math.cos(a) < 0){ g.translate(x, y); g.scale(-1, 1); frond(g, 0, 0, len * (.84 + (i % 3) * .09), Math.PI - a, c, dark); } else frond(g, x, y, len * (.84 + (i % 3) * .09), a, c, dark); g.restore(); }); }
function lamp(g, x, y, s, glow){
  const l = g.createRadialGradient(x, y, 0, x, y, s * 5); l.addColorStop(0, glow); l.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = l; g.fillRect(x - s * 5, y - s * 5, s * 10, s * 10);
  box(g, "#2a1710", x - 2, -10, 4, y - s * .5 + 10); g.fillStyle = "#e7b35a"; g.beginPath(); g.moveTo(x - s * .3, y - s * .7); g.lineTo(x + s * .3, y - s * .7); g.lineTo(x + s, y + s * .25); g.lineTo(x - s, y + s * .25); g.fill();
  g.fillStyle = "rgba(120,60,10,.3)"; g.beginPath(); g.moveTo(x + s * .1, y - s * .7); g.lineTo(x + s * .3, y - s * .7); g.lineTo(x + s, y + s * .25); g.lineTo(x + s * .35, y + s * .25); g.fill(); oval(g, "#fff3cf", x, y + s * .25, s * .92, s * .13);
}
function cityView(g, w, h, seed, base){
  const r = rnd(seed); box(g, grad(g, 0, 0, 0, base, "#7d8893", "#c3cad0"), 0, 0, w, h);
  houses(g, w, base - h * .03, r, "#aab3bb", "#9ea8b1", "#f0d79a", h * .28, h * .5);
  houses(g, w, base, r, "#8a95a0", "#78838f", "#ffd888", h * .16, h * .36);
  box(g, grad(g, 0, base - 10, 0, h, "#e6eaec", "#b3bdc6"), 0, base - 10, w, h); return r;
}
const ART = {
  front(g, w, h){ const c = sheet(Math.round(h * 1.5), h); ART.evening(c.getContext("2d"), c.width, h); g.drawImage(c, -(c.width * .715 - w / 2), 0); },
  street(g, w, h){
    const r = cityView(g, w, h, 1234, h * .66); g.strokeStyle = "#343c45"; [[.07, .84, .15], [.36, .74, .09], [.64, .76, .1], [.94, .87, .16]].forEach(t => tree(g, w * t[0], h * t[1], h * t[2], -1.55, 8));
    [[.44, .72, .5], [.56, .73, .52], [.3, .8, .8], [.71, .81, .85], [.15, .9, 1.2], [.42, .92, 1.3], [.59, .95, 1.4], [.83, .94, 1.35]].forEach((p, i) => walker(g, w * p[0], h * p[1], p[2], ["#39424d", "#2a3038", "#20262d"][i % 3], i === 5 ? "#b5402c" : "#3b444e")); snow(g, w, h, r, 340);
  },
  rack(g, w, h){
    box(g, grad(g, 0, 0, w, h, "#f5bd6a", "#de7a36"), 0, 0, w, h); g.fillStyle = "rgba(255,238,180,.38)"; for (const d of [.05, .22, .5]){ g.beginPath(); g.moveTo(w * d, 0); g.lineTo(w * (d + .11), 0); g.lineTo(w * (d + .33), h * .82); g.lineTo(w * (d + .22), h * .82); g.fill(); }
    box(g, grad(g, 0, h * .82, 0, h, "#8f4a22", "#6b3216"), 0, h * .82, w, h); box(g, "#fbe3bd", 0, h * .805, w, h * .018);
    const c = [["#fff4dc", "#1f8792", 0], ["#e8583a", "#ffe9c4", 1], ["#f7d358", "#1f5d69", 2], ["#1f8792", "#fff0cf", 0], ["#fff4dc", "#d8432b", 1], ["#f2935a", "#fff0cf", 2], ["#24606b", "#f7d358", 0], ["#fbe7c0", "#e8583a", 2]];
    c.forEach((b, i) => board(g, w * (.07 + i * .123), h * (.49 + (i % 3) * .015), h * (.76 + (i * 5 % 4) * .03), w * .118, (i % 3 - 1) * .035, ...b));
  },
  bar(g, w, h){
    box(g, "#c4632f", 0, 0, w, h); box(g, "#1f7e89", w * .3, h * .1, w * .42, h * .5);
    for (let y = 0; y < 2; y++){ box(g, "#f0c98a", w * .33, h * (.27 + y * .17), w * .36, h * .015); for (let i = 0; i < 9; i++){ const x = w * (.35 + i * .038); if ((i + y) % 4 === 3){ box(g, "#3d7a4a", x, h * (.21 + y * .17), 36, h * .06); } else { box(g, i % 2 ? "#fff6e6" : "#f7d358", x, h * (.235 + y * .17), 40, h * .035); } } }
    board(g, w * .16, h * .4, h * .66, w * .1, .06, "#f7d358", "#fff4dc", 0); board(g, w * .87, h * .4, h * .68, w * .1, -.05, "#fff4dc", "#1f8792", 1); [.3, .43, .57, .7].forEach(x => lamp(g, w * x, h * .13, 66, "rgba(255,205,110,.5)"));
    box(g, "#d9dcdc", w * .56, h * .5, w * .13, h * .16); box(g, "#8d9393", w * .575, h * .585, w * .1, h * .03); box(g, "#33373a", w * .56, h * .5, w * .13, h * .022);
    g.save(); g.translate(w * .46, h * .78); g.scale(1.45, 1.45); g.fillStyle = "#fff6e6"; g.beginPath(); g.moveTo(-56, 20); g.quadraticCurveTo(-64, -150, 0, -156); g.quadraticCurveTo(64, -150, 56, 20); g.fill(); box(g, "#e2632b", -34, -104, 68, 130); box(g, "#a66b48", -13, -180, 26, 34); oval(g, "#b97c56", 0, -206, 30, 36); g.fillStyle = "#2c1710"; g.beginPath(); g.arc(0, -212, 33, 2.9, 6.5); g.fill(); g.restore();
    box(g, "#f0b86f", 0, h * .655, w, h * .035); box(g, grad(g, 0, h * .69, 0, h, "#7e3a1b", "#4a1f0e"), 0, h * .69, w, h); for (let i = 1; i < 16; i++) box(g, "rgba(30,8,0,.28)", w * i / 16, h * .69, 5, h);
    [[.26, 1.75], [.76, 1.7]].forEach((p, i) => walker(g, w * p[0], h * 1.06, p[1], i ? "#2a3038" : "#39424d", i ? "#7b2f2a" : "#20262e"));
  },
  evening(g, w, h){
    const r = cityView(g, w, h, 505, h * .7); g.globalCompositeOperation = "multiply"; box(g, "#44587c", 0, 0, w, h); g.globalCompositeOperation = "source-over"; const X = w * .55, Y = h * .4, W = w * .33, H = h * .32;
    const gl = g.createRadialGradient(X + W / 2, Y + H, 0, X + W / 2, Y + H, w * .4); gl.addColorStop(0, "rgba(255,170,70,.6)"); gl.addColorStop(1, "rgba(255,170,70,0)"); g.fillStyle = gl; g.fillRect(0, 0, w, h);
    box(g, "#28344a", X - 60, Y - h * .3, W + 120, H + h * .3 + 20); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) box(g, (i * 7 + j * 3) % 8 ? "#1c2537" : "#ffcf74", X - 20 + i * 86, Y - h * .27 + j * h * .055, 40, h * .034);
    g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); box(g, "#f2a24b", X, Y, W, H); board(g, X + W * .18, Y + H * .56, H * .95, W * .13, .05, "#fff4dc", "#d8432b", 0); board(g, X + W * .33, Y + H * .58, H * .9, W * .13, -.04, "#1f8792", "#fff0cf", 1); box(g, "#235437", X + W * .765, Y + H * .5, 14, H); palm(g, X + W * .77, Y + H * .5, H * .5, "#3d7a4a", "#235437"); g.restore();
    g.strokeStyle = "#16100e"; g.lineWidth = 16; g.strokeRect(X, Y, W, H); box(g, "#16100e", X + W * .5, Y, 12, H); g.fillStyle = "rgba(255,190,100,.5)"; g.beginPath(); g.moveTo(X, Y + H + 14); g.lineTo(X + W, Y + H + 14); g.lineTo(X + W * 1.15, h); g.lineTo(X - W * .35, h); g.fill();
    walker(g, w * .2, h * .9, 1.15, "#161c28", "#0f141d"); walker(g, w * .33, h * .85, .95, "#1b2331", "#4a2424"); walker(g, w * .53, h * .92, 1.2, "#121722", "#1d2636"); snow(g, w, h, r, 340);
  },
  poster(g, w, h){
    box(g, grad(g, 0, 0, w, h, "#e98a47", "#c9622f"), 0, 0, w, h); const x = w * .17, y = h * .13, W = w * .66, H = h * .6; box(g, "rgba(70,25,5,.35)", x + 26, y + 30, W, H); box(g, "#fff6e6", x, y, W, H); g.save(); g.beginPath(); g.rect(x + 34, y + 34, W - 68, H - 68); g.clip();
    box(g, grad(g, 0, y, 0, y + H, "#f7d9a0", "#f0925a"), x, y, W, H); oval(g, "#e2532b", x + W * .67, y + H * .3, W * .14, W * .14); ["#5fb3b5", "#2f929b", "#1a6b78"].forEach((c, i) => { const b = y + H * (.52 + i * .15); g.fillStyle = c; g.beginPath(); g.moveTo(x, y + H); g.lineTo(x, b); for (let k = 0; k <= 40; k++) g.lineTo(x + W * k / 40, b + Math.sin(k / 40 * 9 + i * 2) * H * .035); g.lineTo(x + W, y + H); g.fill(); }); g.restore();
    box(g, "#7e3a1b", 0, h * .87, w, h); box(g, "#f0b86f", 0, h * .85, w, h * .025);
  },
  door(g, w, h){
    box(g, "#a94d24", 0, 0, w, h); box(g, "#3a1c10", w * .16, h * .07, w * .68, h * .93); g.save(); g.beginPath(); g.rect(w * .23, h * .12, w * .54, h * .74); g.clip(); g.translate(w * .23, h * .12); const r = cityView(g, w * .54, h * .74, 777, h * .56); walker(g, w * .3, h * .72, 1.5, "#2b323b", "#7b2f2a"); snow(g, w * .54, h * .74, r, 130); g.fillStyle = "rgba(255,255,255,.15)"; g.beginPath(); g.moveTo(w * .1, 0); g.lineTo(w * .3, 0); g.lineTo(w * .05, h * .74); g.lineTo(-w * .15, h * .74); g.fill(); g.restore();
    box(g, "#f0c36a", w * .73, h * .42, w * .028, h * .2); lamp(g, w * .08, h * .22, 60, "rgba(255,205,110,.55)"); box(g, "#5a2811", 0, h * .95, w, h * .05); box(g, "#235437", w * .915, h * .66, 16, h * .3); palm(g, w * .92, h * .67, w * .3, "#3f8a55", "#24603d");
  },
  lounge(g, w, h){
    box(g, grad(g, 0, 0, w, h, "#7c3419", "#b9592c"), 0, 0, w, h); g.save(); g.beginPath(); g.rect(w * .5, h * .06, w * .42, h * .36); g.clip(); g.translate(w * .5, h * .06); const r = cityView(g, w * .42, h * .36, 321, h * .3); g.globalCompositeOperation = "multiply"; box(g, "#5a6c8e", 0, 0, w, h); g.globalCompositeOperation = "source-over"; snow(g, w * .42, h * .36, r, 70); g.restore();
    g.strokeStyle = "#2b140b"; g.lineWidth = 18; g.strokeRect(w * .5, h * .06, w * .42, h * .36); lamp(g, w * .3, h * .17, 92, "rgba(255,205,110,.6)"); box(g, "#4b200f", 0, h * .7, w, h);
    oval(g, "#e9dcc4", w * .5, h * .88, w * .56, h * .11); oval(g, "#e40520", w * .5, h * .88, w * .47, h * .088); oval(g, "#e9dcc4", w * .5, h * .88, w * .38, h * .068);
    board(g, w * .1, h * .4, h * .66, w * .19, -.03, "#fff4dc", "#1f8792", 1); box(g, "#235437", w * .885, h * .44, 14, h * .3); palm(g, w * .89, h * .45, w * .34, "#3d7a4a", "#1f4c33"); box(g, "#1f8792", w * .82, h * .72, w * .14, h * .1);
    // кресло
    g.fillStyle = "#1d1512"; round(g, w * .2, h * .44, w * .4, h * .3, 60); g.fill(); g.fillStyle = "#2e211b"; round(g, w * .25, h * .6, w * .31, h * .13, 30); g.fill(); g.fillStyle = "#120c0a"; round(g, w * .16, h * .57, w * .1, h * .2, 34); g.fill(); round(g, w * .54, h * .57, w * .1, h * .2, 34); g.fill(); box(g, "#c98647", w * .2, h * .77, 16, h * .05); box(g, "#c98647", w * .585, h * .77, 16, h * .05);
    // проигрыватель и чашка на столике
    box(g, "#d79a55", w * .47, h * .8, w * .46, h * .024); box(g, "#8f5426", w * .51, h * .82, 18, h * .13); box(g, "#8f5426", w * .87, h * .82, 18, h * .13); box(g, "#a4602c", w * .52, h * .76, w * .27, h * .04); box(g, "#6b3516", w * .52, h * .79, w * .27, h * .01); oval(g, "#111", w * .635, h * .755, w * .105, h * .014); oval(g, "#e40520", w * .635, h * .754, w * .032, h * .005); g.strokeStyle = "#d9dcdc"; g.lineWidth = 7; g.beginPath(); g.moveTo(w * .765, h * .735); g.lineTo(w * .765, h * .752); g.lineTo(w * .7, h * .757); g.stroke();
    g.strokeStyle = "#fff6e6"; g.lineWidth = 8; g.beginPath(); g.arc(w * .905, h * .782, 13, 0, 7); g.stroke(); g.fillStyle = "#fff6e6"; round(g, w * .835, h * .765, w * .065, h * .035, 12); g.fill();
  },
  lamps(g, w, h){ box(g, grad(g, 0, 0, 0, h, "#6f2f17", "#c8652f"), 0, 0, w, h); for (let i = 0; i < 9; i++) box(g, "rgba(40,10,0,.16)", w * i / 9, 0, 6, h); [[.24, .34, 120], [.7, .24, 95], [.56, .58, 165]].forEach(l => lamp(g, w * l[0], h * l[1], l[2], "rgba(255,205,110,.6)")); box(g, "#f0b86f", 0, h * .86, w, h * .025); box(g, "#4a1f0e", 0, h * .885, w, h); [.2, .32, .8].forEach((x, i) => { box(g, i % 2 ? "#f7d358" : "#fff6e6", w * x, h * .8, 90, h * .06); }); },
  facade(g, w, h){ box(g, "#97a2ac", 0, 0, w, h); const r = rnd(64); for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++){ const X = w * x / 5, Y = h * y / 8, hot = x === 3 && y === 4; box(g, "#7f8b96", X, Y, 5, h / 8); box(g, "#7f8b96", X, Y, w / 5, 5); box(g, hot ? "#f6a043" : r() < .12 ? "#d9c9a0" : "#4d5964", X + w * .045, Y + h * .028, w * .11, h * .066); if (hot) board(g, X + w * .1, Y + h * .061, h * .062, w * .035, .1, "#fff4dc", "#d8432b", 0); box(g, "#dfe5e9", X + w * .095, Y + h * .028, 6, h * .066); box(g, "#f4f6f7", X + w * .038, Y + h * .094, w * .124, 9); } snow(g, w, h, r, 170); },
  detail(g, w, h){ box(g, "#e58a45", 0, 0, w, h); board(g, w * .3, h * .62, h * 1.5, w * .74, .16, "#fff4dc", "#d8432b", 0); board(g, w * .98, h * .35, h * 1.5, w * .7, .16, "#1f8792", "#f7d358", 1); },
  tree(g, w, h){ const r = rnd(18); box(g, grad(g, 0, 0, 0, h, "#8e99a4", "#d3d9dd"), 0, 0, w, h); houses(g, w, h * .84, r, "#b4bcc4", "#a7b0b9", "#f0d79a", h * .1, h * .22); box(g, "#e6eaec", 0, h * .83, w, h); g.strokeStyle = "#2c343c"; tree(g, w * .5, h * .93, h * .19, -1.53, 9); snow(g, w, h, r, 150); },
  city(g, w, h){
    const r = cityView(g, w, h, 71, h * .68);
    g.fillStyle = "#96a1ac"; g.beginPath(); g.moveTo(w * .42, h * .68); g.lineTo(w * .56, h * .68); g.lineTo(w * 1.0, h); g.lineTo(w * .1, h); g.fill();
    g.strokeStyle = "#343c45"; tree(g, w * .11, h * .86, h * .125, -1.5, 8); tree(g, w * .91, h * .8, h * .09, -1.63, 7);
    walker(g, w * .47, h * .76, .55, "#39424d", "#20262e"); walker(g, w * .57, h * .82, .8, "#2a3038", "#7b2f2a"); walker(g, w * .37, h * .93, 1.25, "#20262d", "#444d57"); snow(g, w, h, r, 190);
  },
  boards(g, w, h){
    box(g, grad(g, 0, 0, w, h * .8, "#f2b25c", "#df7f38"), 0, 0, w, h);
    g.fillStyle = "rgba(255,238,180,.42)"; for (const d of [0, .3]){ g.beginPath(); g.moveTo(w * (.12 + d), 0); g.lineTo(w * (.36 + d), 0); g.lineTo(w * (.78 + d), h * .8); g.lineTo(w * (.54 + d), h * .8); g.fill(); }
    box(g, grad(g, 0, h * .8, 0, h, "#8f4a22", "#6b3216"), 0, h * .8, w, h); box(g, "#fbe3bd", 0, h * .785, w, h * .018);
    g.strokeStyle = "rgba(50,20,5,.4)"; g.lineWidth = 3; for (let i = -6; i < 14; i++){ g.beginPath(); g.moveTo(w * i / 8, h * .803); g.lineTo(w * (.5 + (i / 8 - .5) * 1.8), h); g.stroke(); }
    board(g, w * .17, h * .47, h * .8, w * .26, .05, "#fff4dc", "#d8432b", 0); board(g, w * .42, h * .5, h * .74, w * .25, -.03, "#1f8792", "#fff0cf", 1);
    board(g, w * .67, h * .45, h * .84, w * .25, .035, "#f7d358", "#1f5d69", 2); board(g, w * .9, h * .52, h * .7, w * .24, .07, "#e8583a", "#ffe9c4", 0);
  },
  window(g, w, h){
    box(g, "#b65527", 0, 0, w, h); const X = w * .13, Y = h * .1, W = w * .7, H = h * .6;
    g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.translate(X, Y); const r = cityView(g, W, H, 912, H * .82);
    g.strokeStyle = "#3c4650"; tree(g, W * .33, H * .96, H * .16, -1.55, 8); walker(g, W * .63, H * .97, .95, "#2b323b", "#5d2b28"); walker(g, W * .7, H * .93, .8, "#3d4853", "#20262e"); walker(g, W * .15, H * .99, 1.05, "#232931", "#4b555f"); snow(g, W, H, r, 200);
    g.fillStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(W * .05, 0); g.lineTo(W * .2, 0); g.lineTo(W * .02, H); g.lineTo(-W * .13, H); g.fill(); g.restore();
    g.strokeStyle = "#3a1c10"; g.lineWidth = 26; g.strokeRect(X, Y, W, H); box(g, "#3a1c10", X + W * .27, Y, 18, H); box(g, "#3a1c10", X + W * .76, Y, 18, H);
    box(g, "#e9b06a", 0, h * .72, w, h * .035); box(g, grad(g, 0, h * .75, 0, h, "#7e3a1b", "#4a1f0e"), 0, h * .755, w, h);
    lamp(g, w * .3, h * .2, 78, "rgba(255,205,110,.55)"); lamp(g, w * .72, h * .15, 78, "rgba(255,205,110,.55)");
    board(g, w * .925, h * .5, h * .86, w * .1, .05, "#fbe7c0", "#1f8792", 1);
    palm(g, w * .075, h * .5, h * .33, "#3d7a4a", "#235437"); box(g, "#235437", w * .071, h * .5, w * .008, h * .35); g.fillStyle = "#f0c98a"; g.beginPath(); g.moveTo(w * .03, h * .8); g.lineTo(w * .12, h * .8); g.lineTo(w * .108, h); g.lineTo(w * .042, h); g.fill();
    const cx = w * .37, cy = h * .72; oval(g, "rgba(60,20,5,.35)", cx + 14, cy + 6, 86, 12); g.strokeStyle = "#fff6e6"; g.lineWidth = 12; g.beginPath(); g.arc(cx + 60, cy - 52, 22, 0, 7); g.stroke();
    g.fillStyle = "#fff6e6"; g.beginPath(); g.moveTo(cx - 58, cy - 92); g.lineTo(cx + 58, cy - 92); g.quadraticCurveTo(cx + 54, cy + 2, cx + 26, cy + 2); g.lineTo(cx - 26, cy + 2); g.quadraticCurveTo(cx - 54, cy + 2, cx - 58, cy - 92); g.fill(); oval(g, "#6b3516", cx, cy - 92, 56, 10);
  },
  crowd(g, w, h){
    box(g, grad(g, 0, 0, 0, h, "#59636e", "#a5afb8"), 0, 0, w, h);
    for (let i = 0; i < 6; i++){ const t = i / 6, y = h * (.05 + t * .2); g.strokeStyle = `rgba(232,240,245,${.9 - t * .5})`; g.lineWidth = 16 * (1 - t) + 3; g.beginPath(); g.moveTo(w * (.1 + t * .34), y); g.lineTo(w * (.9 - t * .34), y); g.stroke(); }
    g.fillStyle = "#74808b"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .4, h * .3); g.lineTo(w * .4, h * .56); g.lineTo(0, h); g.fill(); g.fillStyle = "#65707b"; g.beginPath(); g.moveTo(w, 0); g.lineTo(w * .6, h * .3); g.lineTo(w * .6, h * .56); g.lineTo(w, h); g.fill();
    box(g, "#d5dce1", w * .4, h * .3, w * .2, h * .26);
    const coats = ["#6d7883", "#59636e", "#454f59", "#363f48", "#272e36", "#1a1f25"], r = rnd(33);
    for (let row = 0; row < 6; row++){ const s = .5 + row * .42, n = 6 - Math.floor(row * .6), y = h * (.6 + row * .1); for (let i = 0; i < n; i++) walker(g, w * (i + .5 + (r() - .5) * .5) / n, y, s, coats[row], row === 4 && i === 1 ? "#b5402c" : coats[Math.min(5, row + 1)]); }
  },
  palm(g, w, h){
    box(g, grad(g, 0, 0, w, h, "#f7c98d", "#ea8f5a"), 0, 0, w, h); g.fillStyle = "rgba(255,244,205,.5)"; g.beginPath(); g.moveTo(w * .35, 0); g.lineTo(w, 0); g.lineTo(w, h * .52); g.lineTo(0, h * .92); g.lineTo(0, h * .38); g.fill();
    g.save(); g.globalAlpha = .28; palm(g, w * .64, h * .52, w * .52, "#a3481f", "#a3481f"); g.restore();
    box(g, "#28563a", w * .485, h * .46, w * .028, h * .4); palm(g, w * .5, h * .47, w * .56, "#3f8a55", "#24603d");
    g.fillStyle = "#1f8792"; g.beginPath(); g.moveTo(w * .33, h * .8); g.lineTo(w * .67, h * .8); g.lineTo(w * .61, h * 1.02); g.lineTo(w * .39, h * 1.02); g.fill(); g.fillStyle = "#186b75"; g.beginPath(); g.moveTo(w * .57, h * .8); g.lineTo(w * .67, h * .8); g.lineTo(w * .61, h * 1.02); g.lineTo(w * .55, h * 1.02); g.fill(); box(g, "#fff0cf", w * .315, h * .785, w * .37, h * .03);
  },
  cup(g, w, h){
    box(g, "#c98647", 0, 0, w, h); for (let i = 0; i < 6; i++){ box(g, i % 2 ? "#c17c3e" : "#d08e50", w * i / 6, 0, w / 6, h); box(g, "rgba(70,30,8,.5)", w * i / 6, 0, 3, h); }
    g.fillStyle = "rgba(255,238,190,.38)"; g.beginPath(); g.moveTo(0, h * .1); g.lineTo(w, h * .46); g.lineTo(w, h * .9); g.lineTo(0, h * .54); g.fill();
    g.save(); g.translate(w * .8, h * .1); g.rotate(.2); box(g, "rgba(60,25,5,.3)", -w * .28, -h * .08, w * .7, h * .29); box(g, "#d9dcdc", -w * .3, -h * .1, w * .7, h * .29); for (let a = 0; a < 5; a++) for (let b = 0; b < 9; b++) box(g, "#33373a", -w * .27 + b * w * .068, -h * .085 + a * h * .035, w * .056, h * .027); g.restore();
    const x = w * .47, y = h * .6, R = w * .33; oval(g, "rgba(60,22,5,.35)", x + 34, y + 40, R, R); oval(g, "#1f8792", x, y, R, R); oval(g, "#2a9aa5", x, y, R * .86, R * .86);
    g.strokeStyle = "#f5e6cd"; g.lineWidth = 40; g.beginPath(); g.moveTo(x + R * .5, y - R * .3); g.lineTo(x + R * .98, y - R * .62); g.stroke(); oval(g, "rgba(10,50,55,.45)", x + 14, y + 18, R * .67, R * .67); oval(g, "#fff6e6", x, y, R * .66, R * .66); oval(g, "#7a3d18", x, y, R * .58, R * .58); oval(g, "#a9642f", x, y, R * .52, R * .52);
    g.strokeStyle = "#fdebcb"; g.lineWidth = 20; g.lineCap = "round"; for (let i = -1; i < 2; i++){ g.beginPath(); for (let k = 0; k <= 30; k++){ const px = x - R * .36 + k / 30 * R * .72, py = y + i * R * .22 + Math.sin(k / 30 * 12.5) * R * .06; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  },
  person(g, w, h){
    box(g, grad(g, 0, 0, w, h, "#8e3f1c", "#d57836"), 0, 0, w, h); g.save(); g.beginPath(); g.rect(w * .44, h * .12, w * .48, h * .46); g.clip(); g.translate(w * .44, h * .12); const r = cityView(g, w * .48, h * .46, 455, h * .38); snow(g, w * .5, h * .5, r, 60); g.restore();
    g.strokeStyle = "#35170b"; g.lineWidth = 20; g.strokeRect(w * .44, h * .12, w * .48, h * .46); board(g, w * .15, h * .42, h * .7, w * .18, .03, "#f7d358", "#fff4dc", 0); lamp(g, w * .36, h * .2, 82, "rgba(255,205,110,.6)");
    g.fillStyle = "#23120c"; g.beginPath(); g.moveTo(w * .27, h); g.bezierCurveTo(w * .26, h * .66, w * .33, h * .56, w * .43, h * .55); g.bezierCurveTo(w * .54, h * .56, w * .58, h * .64, w * .63, h * .755); g.lineTo(w * .74, h * .77); g.lineTo(w * .72, h * .81); g.lineTo(w * .57, h * .81); g.lineTo(w * .57, h); g.fill();
    box(g, "#23120c", w * .415, h * .5, w * .07, h * .08); oval(g, "#23120c", w * .462, h * .45, w * .085, h * .073, .1); oval(g, "#23120c", w * .385, h * .43, w * .05, h * .037);
    box(g, "#f0b86f", w * .1, h * .805, w * .9, h * .03); box(g, "#5a2811", w * .1, h * .835, w * .9, h * .165); g.fillStyle = "#d9dcdc"; g.beginPath(); g.moveTo(w * .8, h * .8); g.lineTo(w * .9, h * .64); g.lineTo(w * .918, h * .64); g.lineTo(w * .82, h * .805); g.lineTo(w * .62, h * .805); g.lineTo(w * .62, h * .795); g.fill();
  },
  cover(g, w, h){
    const sea = h * .6, r = rnd(58); box(g, grad(g, 0, 0, 0, sea, "#a9b4bc", "#e9d9c6"), 0, 0, w, h); oval(g, "#f0622c", w * .68, sea - h * .1, w * .2, w * .2);
    houses(g, w, sea, r, "#7f8b97", "#6c7884", "#ffd888", h * .08, h * .27); box(g, grad(g, 0, sea, 0, h, "#2b8f99", "#0d4554"), 0, sea, w, h);
    for (let i = 0; i < 9; i++){ const y = sea + 14 + i * i * h * .0058 + i * 10, A = 4 + i * 4.500, L = 70 + i * 34; g.strokeStyle = i % 3 ? "rgba(255,255,255,.55)" : "rgba(240,98,44,.9)"; g.lineWidth = 3 + i * 1.500; g.beginPath(); for (let x = -10; x <= w + 10; x += 8){ const yy = y + Math.abs(Math.sin(x / L + i * 1.300)) * -A; x < 0 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.stroke(); }
  }
};
// принт: ряды одинаковых волн с загнутым гребнем, линия толще к верхушке
function print(g, rows = 18, color = RED){
  box(g, color, 0, 0, PW, PH); g.fillStyle = "#fff";
  const P = 150, seg = [[-.02, -.17, -.15, -.1, -.13, .1, .04, .115], [.04, .115, .27, .14, .43, -.27, .8, -.29], [.8, -.29, .93, -.295, 1.0, -.25, 1.0, -.16]], top = [], low = [];
  seg.forEach((q, n) => { for (let k = n ? 1 : 0; k <= 20; k++){ const t = k / 20, u = 1 - t, at = j => u*u*u*q[j] + 3*u*u*t*q[j+2] + 3*u*t*t*q[j+4] + t*t*t*q[j+6], d = j => 3*u*u*(q[j+2]-q[j]) + 6*u*t*(q[j+4]-q[j+2]) + 3*t*t*(q[j+6]-q[j+4]), x = at(0), y = at(1), dx = d(0), dy = d(1), l = Math.hypot(dx, dy) || 1, s = (n + t) / 3, w = n === 0 ? .022 + .012 * t : n === 1 ? .034 + .03 * t * t : .064 * Math.sqrt(1 - t * t) + .004; top.push([x + dy / l * w, y - dx / l * w]); low.push([x - dy / l * w, y + dx / l * w]); } });
  const one = new Path2D(); [...top, ...low.reverse()].forEach(([x, y], k) => k ? one.lineTo(x * P, y * P) : one.moveTo(x * P, y * P)); one.closePath();
  for (let r = -1; r < rows; r++) for (let c = -2; c < 9; c++){ g.save(); g.translate(c * P + (r * 27) % P, r * 84 + 40); g.fill(one); g.restore(); }
}
function grain(g, w, h){ const c = sheet(256, 256), q = c.getContext("2d"), d = q.createImageData(256, 256), r = rnd(5); for (let i = 0; i < d.data.length; i += 4){ d.data[i] = d.data[i+1] = d.data[i+2] = r() * 255; d.data[i+3] = 17; } q.putImageData(d, 0, 0); g.fillStyle = g.createPattern(c, "repeat"); g.fillRect(0, 0, w, h); }
const IMGS = new Map(); function loadImg(src){ if (!IMGS.has(src)) IMGS.set(src, fetchImg(src)); return IMGS.get(src); }
function fetchImg(src){ return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }
function coverFit(g, im, x, y, w, h, at = .5, ax = .5){ const k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; g.drawImage(im, (im.width - sw) * ax, (im.height - sh) * at, sw, sh, x, y, w, h); }
function cut(im, c){ if (!im || !c) return im; const s = sheet(Math.round(im.width * c[2]), Math.round(im.height * c[3])); s.getContext("2d").drawImage(im, -im.width * c[0], -im.height * c[1]); return s; }
// снимок целиком, без обрезки: вписывается в прямоугольник, возвращает свое место
async function whole(g, src, x, y, w, h, fill){ const im = await loadImg(src); if (!im) return null; g.imageSmoothingQuality = "high"; const k = Math.min(w / im.width, h / im.height); let W = im.width * k, H = im.height * k; if (fill && W / w > .984 && H / h > .984){ W = w; H = h; } const X = x + (w - W) / 2, Y = y + (h - H) / 2; g.drawImage(im, X, Y, W, H); return [X, Y, W, H]; }
// слово KISS, нарисованное контурами
const KISS = new Path2D("M0 0H22V38L36 0H59L42 47L61 100H37L24 62L22 67V100H0ZM67 0H89V100H67Z"), KS = "M52 34V22Q52 0 30 0H22Q0 0 0 22V32Q0 44 10 51L29 63Q32 65 32 69V79Q32 84 26 84Q20 84 20 79V64H0V78Q0 100 22 100H30Q52 100 52 78V66Q52 54 42 47L23 35Q20 33 20 29V21Q20 16 26 16Q32 16 32 21V34Z";
KISS.addPath(new Path2D(KS), new DOMMatrix([1, 0, 0, 1, 95, 0])); KISS.addPath(new Path2D(KS), new DOMMatrix([1, 0, 0, 1, 153, 0]));
async function picture(p, w, h){
  const c = sheet(w, h), g = c.getContext("2d"), im = p.photo ? cut(await loadImg(p.photo), p.crop) : null;
  if (im) coverFit(g, im, 0, 0, w, h, p.y, p.x); else { ART[p.art](g, w, h); grain(g, w, h); } c.real = !!im; return c;
}
function wrap(g, text, x, y, width, lh){ let line = ""; for (const wd of text.replace(/(^| )([А-Яа-я]{1,2}) (?=\S)/g, "$1$2\u00a0").replace(/(\u00a0)([А-Яа-я]{1,2}) (?=\S)/g, "$1$2\u00a0").split(" ")){ if (g.measureText(line + wd).width > width){ g.fillText(line.trim(), x, y); y += lh; line = ""; } line += wd + " "; } g.fillText(line.trim(), x, y); return y; }
// Шрифты в духе сайта Surf Coffee: узкая контрастная антиква и спокойный гротеск
const SCRIPT = '400 {}px "Great Vibes",cursive', TALL = '400 {}px Oranienbaum,Georgia,serif', BODY = 'Manrope,Arial,sans-serif', PAPER = "#ffffff", RED = "#e40520", INK = "#000";
function narrowText(g, t, x, y, size, font, k, align = "left"){ g.save(); g.translate(x, y); g.scale(k, 1); g.font = font.replace("{}", size); g.textAlign = align; g.fillText(t, 0, 0); const w = g.measureText(t).width * k; g.restore(); return w; }
function round(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function sans(g, size, weight = 400){ g.font = `${weight} ${size}px ${BODY}`; if ("letterSpacing" in g) g.letterSpacing = -size * .035 + "px"; }
// логотип черным внизу страницы по центру
async function stamp(g, src, h){ const logo = await loadImg(src); if (!logo) return; const w = h * logo.width / logo.height, q = sheet(Math.round(w * 2), h * 2), k = q.getContext("2d"); k.imageSmoothingQuality = g.imageSmoothingQuality = "high"; k.drawImage(logo, 0, 0, q.width, q.height); k.globalCompositeOperation = "source-in"; k.fillStyle = INK; k.fillRect(0, 0, q.width, q.height); g.drawImage(q, (PW - w) / 2, PH - 64 - h, w, h); }
async function drawPage(i){
  const p = ZINE.pages[i], c = sheet(PW, PH), g = c.getContext("2d"), M = 64;
  box(g, PAPER, 0, 0, PW, PH); g.textBaseline = "alphabetic";
  if (p.kind === "plain") box(g, p.color, 0, 0, PW, PH);
  else if (p.kind === "waves") print(g);
  else if (p.kind === "word"){
    box(g, p.color, 0, 0, PW, PH); g.fillStyle = p.ink; g.strokeStyle = p.ink; g.lineWidth = 2; g.strokeRect(M, M, PW - M * 2, PH - M * 2);
    p.words.forEach((t, k) => { const T = t.toUpperCase(); g.font = TALL.replace("{}", 100); const s = Math.min(330, 100 * (PW - M * 2 - 110) / (g.measureText(T).width * .72)); narrowText(g, T, PW / 2, PH * .48 + k * 300, s, TALL, .72, "center"); });
    sans(g, 34); g.textAlign = "center"; g.fillText(p.note, PW / 2, PH - 112); g.textAlign = "left";
  }
  else if (p.kind === "story"){
    const F = p.half, X = p.side ? F : 0, C = PW - F, out = 84, L = p.side ? F + 52 : out, w = C - out - 52, im = await loadImg(p.photo);
    box(g, "#f5f3ef", 0, 0, PW, PH); grain(g, PW, PH); g.imageSmoothingQuality = "high"; g.drawImage(im, p.side ? -F : C, 0, F * 2, PH);
    g.fillStyle = INK; sans(g, 24); g.textAlign = p.side ? "right" : "left"; g.fillText(p.head, p.side ? PW - out : out, 78); g.textAlign = "left"; if ("letterSpacing" in g) g.letterSpacing = "0px";
    const body = y0 => { g.fillStyle = INK; sans(g, 33); let yy = y0; for (const t of p.text.split("\n")) yy = wrap(g, t, L, yy, w, 46) + 66; if ("letterSpacing" in g) g.letterSpacing = "0px"; return yy; };
    g.fillStyle = RED;
    if (!p.side){ narrowText(g, p.script, L + 4, 270, 170, SCRIPT, 1); g.font = TALL.replace("{}", 92); narrowText(g, p.plain, L, 408, 92, TALL, Math.min(.84, w / g.measureText(p.plain).width)); body(540); }
    else { body(200); g.fillStyle = RED; narrowText(g, p.plain, L, 1150, 92, TALL, .84); narrowText(g, p.script, PW - out, 1285, 156, SCRIPT, 1, "right"); }
  }
  else if (p.kind === "grid"){
    g.strokeStyle = INK; g.lineWidth = 2; const one = p.cells.length === 1, cap = 54, w = (PW - M * 2) / (one ? 1 : 2), h = one ? (w - 24) / 1.488 + 24 + cap : (PH - 74) / 2, y0 = one ? (PH - h) / 2 + 40 : 37;
    if (p.title){ g.fillStyle = INK; narrowText(g, p.title.toUpperCase(), PW / 2, y0 - 70, 170, TALL, .82, "center"); }
    for (let k = 0; k < p.cells.length; k++){ const x = M + (k % 2) * w, y = y0 + (k >> 1) * h; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x, y + h - cap); g.lineTo(x + w, y + h - cap); g.stroke(); await whole(g, p.cells[k][0], x + 12, y + 12, w - 24, h - cap - 24); g.fillStyle = INK; sans(g, 28); g.fillText(p.cells[k][1], x + 16, y + h - 18); }
  }
  else if (p.kind === "cover"){
    const B = 116, q = await picture(p, PW, PH - B), mid = PW / 2, logo = p.logo && await loadImg(p.logo); g.drawImage(q, 0, B); g.fillStyle = grad(g, 0, PH * .4, 0, PH, "rgba(0,0,0,0)", `rgba(0,0,0,${.45 * (p.shade ?? 1)})`, `rgba(0,0,0,${.6 * (p.shade ?? 1)})`); g.fillRect(0, B, PW, PH); box(g, RED, 0, 0, PW, B); g.fillStyle = "#fff";
    if (p.kiss){ const k = .54; g.save(); g.translate(mid - 205 * k / 2, (B - 100 * k) / 2); g.scale(k, k); g.fill(KISS); g.restore(); }
    if (logo){ const h = logo.width > logo.height * 3 ? 34 : 76, w = h * logo.width / logo.height; g.imageSmoothingQuality = "high"; g.drawImage(logo, mid - w / 2, (B - h) / 2, w, h); }
    narrowText(g, p.bar[0], 44, 75, 50, TALL, .84); narrowText(g, p.bar[1], PW - 44, 75, 50, TALL, .84, "right");
    ZINE.title.forEach((t, k) => narrowText(g, t.toUpperCase(), mid, PH * .775 + k * 172, 212, TALL, .8, "center"));
    sans(g, 32); g.textAlign = "center"; g.fillText(p.note, mid, PH - 56); g.textAlign = "left";
  }
  else if (p.kind === "back"){ print(g, 13, p.color); g.fillStyle = "#fff"; sans(g, 36); g.fillText("Фотография в городе", M, PH - 124); g.fillText(ZINE.credit, M, PH - 74); const im = await loadImg(p.logo); if (im){ const w = 270, h = w * im.height / im.width; g.imageSmoothingQuality = "high"; g.drawImage(im, M, PH - 186 - h, w, h); } }
  else if (p.kind === "text"){ g.fillStyle = INK; ZINE.title.forEach((t, k) => narrowText(g, t.toUpperCase(), PW / 2, 210 + k * 118, 138, TALL, .82, "center")); box(g, INK, M, 400, PW - M * 2, 2); sans(g, 46); let y = 490; for (const t of ZINE.text.split("\n")) y = wrap(g, t, M, y, PW - M * 2, 63) + 105;
    await stamp(g, p.logo, 84);
  }
  else if (p.kind === "tracks"){
    g.fillStyle = INK; narrowText(g, ZINE.songsTitle.toUpperCase(), PW / 2, 210, 138, TALL, .82, "center"); sans(g, 38); let y = wrap(g, ZINE.songsText, M, 310, PW - M * 2, 52) + 60;
    const songs = ZINE.tracks.filter(t => t.src), lh = Math.min(128, (PH - 330 - y) / (songs.length || 1)); g.strokeStyle = INK; g.lineWidth = 2;
    for (const t of songs){ g.strokeRect(M, y, PW - M * 2, lh); g.fillStyle = INK; const max = PW - M * 2 - 330; g.font = TALL.replace("{}", 60); const fs = Math.min(60, 60 * max / (g.measureText(t.name).width * .84)); narrowText(g, t.name, M + 28, y + lh / 2 + fs * .32, fs, TALL, .84); sans(g, 32); g.textAlign = "right"; g.fillText(t.by, PW - M - 28, y + lh / 2 + 11); g.textAlign = "left"; y += lh; }
    await stamp(g, p.logo, 210);
  }
  else if (p.shots){
    if (p.bg) box(g, p.bg, 0, 0, PW, PH); g.imageSmoothingQuality = "high";
    for (const [src, x, y, h, turn = 0] of p.shots){ const im = await loadImg(src); if (!im) continue; const w = h * im.width / im.height, put = (v, size, all) => v === "c" ? (all - size) / 2 : v === "right" ? all - size : v < 0 ? all + v - size : v; g.save(); g.translate(put(x, w, PW) + w / 2, put(y, h, PH) + h / 2); g.rotate(turn * Math.PI / 180); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
    if (p.label){ const L = i % 2 === 1; g.fillStyle = p.bg ? "#fff" : INK; sans(g, 28); g.textAlign = L ? "left" : "right"; g.fillText(p.label, L ? 64 : PW - 64, PH - 34); g.textAlign = "left"; }
  }
  else { box(g, "#070504", 0, 0, PW, PH); await whole(g, p.photo, 0, 0, PW, PH, true); }
  if (Math.min(innerWidth, innerHeight) < 600){ const s = sheet(PW * .7, PH * .7); s.getContext("2d").drawImage(c, 0, 0, s.width, s.height); return s; }
  return c;
}
