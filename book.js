{
const FOV = .3, W = 3, H = 4, SEG = 36, N = ZINE.pages.length / 2, stage = document.getElementById("stage"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const $ = id => document.getElementById(id);
let at = 0, side = 0, dirty = true;            // at - сколько листов перевернуто, side - какая страница видна на телефоне
const narrow = () => innerWidth / innerHeight < .8;
Player.init();
let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { $("load").textContent = "Для книжки нужен браузер с поддержкой WebGL"; }
if (renderer) start();
async function start(){
  try { await Promise.race([Promise.all([...['400 40px Manrope', '500 40px Manrope', '400 40px Oranienbaum', '400 40px "Great Vibes"'].map(f => document.fonts.load(f, "МоAa2"))]), new Promise(r => setTimeout(r, 4000))]); } catch (e) {}
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.outputEncoding = THREE.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; stage.append(renderer.domElement);
  const scene = new THREE.Scene(); renderer.setClearColor(0, 0); const cam = new THREE.PerspectiveCamera(FOV * 180 / Math.PI, 1, 3, 60), book = new THREE.Group(); scene.add(book);
  scene.add(new THREE.AmbientLight(0xffffff, .6)); const sun = new THREE.DirectionalLight(0xffffff, .46); sun.position.set(-3.5, 5, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 20 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 5; scene.add(sun);
  const leaves = [], edge = new THREE.MeshLambertMaterial({ color: 0xefefef });
  // загрузка: сначала готовим первые листы и открываем зин, остальные страницы дорисовываем в фоне
  const FIRST = Math.min(4, N), show = v => { $("fill").style.width = Math.max(4, v * 100) + "%"; $("left").textContent = Math.round(100 - v * 100); };
  for (let i = 0; i < N; i++){
    const mats = [0, 1].map(() => new THREE.MeshLambertMaterial({ color: 0xffffff }));
    const hard = i === 0 || i === N - 1, T = .0146, geo = new THREE.BoxGeometry(W, H, T, SEG, 1, 1), mesh = new THREE.Mesh(geo, [edge, edge, edge, edge, mats[0], mats[1]]); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; book.add(mesh);
    leaves.push({ mesh, mats, base: geo.attributes.position.array.slice(), p: 0, to: 0, from: 0, t0: 0, dur: 0, hard, last: -1 });
  }
  const files = from => ZINE.pages.slice(...from).flatMap(p => JSON.stringify(p).match(/(?:photos|items)\/[^"]+|logo[^"/]*\.png|data:image[^"]+/g) || []);
  async function paint(i){ const L = leaves[i]; L.ready = true; for (const k of [0, 1]){ const t = new THREE.CanvasTexture(await drawPage(i * 2 + k)); t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); L.mats[k].map = t; L.mats[k].needsUpdate = true; dirty = true; } }
  { const need = files([0, FIRST * 2]), sum = need.length + FIRST; let done = 0; const step = () => show(++done / sum); need.forEach(f => loadImg(f).then(step)); for (let i = 0; i < FIRST; i++){ await paint(i); step(); await new Promise(r => setTimeout(r)); } }
  async function rest(){
    Player.load(0); files([FIRST * 2]).forEach(f => loadImg(f));
    for (;;){ let i = -1; leaves.forEach((L, k) => { if (!L.ready && (i < 0 || Math.abs(k - at) < Math.abs(i - at))) i = k; }); if (i < 0) break; if (Math.abs(i - at) > 1 && (drag || leaves.some(L => L.dur))){ await new Promise(r => setTimeout(r, 120)); continue; } await paint(i); await new Promise(r => setTimeout(r, 40)); }
    Player.preload();
  }
  const GAP = .015, px = new Float32Array(SEG + 1), pz = new Float32Array(SEG + 1), pa = new Float32Array(SEG + 1);
  function bend(L, i){
    const p = L.p, s1 = Math.sin(Math.PI * p), k = L.block ? .1 : L.hard ? .12 : .85, off = ((N - 1) / 2 - i) * GAP, x0 = L.block ? -off * Math.sin(Math.PI * p) : 0, fall = off > 0 ? Math.max(0, 2 * p - 1) : Math.min(1, 2 * p), z0 = (N - 1) / 2 * GAP + off * (L.block ? Math.cos(Math.PI * p) : 1 - 2 * fall), // страницы держат толщину стопки и в повороте не слипаются
        swell = L.block ? (L.block === 2 ? 0 : (1 - leaves[N - 1].p) * p) : leaves[0].p * (1 - p) + (1 - leaves[N - 1].p) * p, ds = W / SEG * (1 + (L.hard ? 0 : .0075 * swell)); let x = 0, z = 0;
    for (let j = 0; j <= SEG; j++){ const s = j / SEG, rest = L.hard ? 0 : swell * (.34 * Math.exp(-s * 9) - .042 * (1 - Math.exp(-s * 9))), dir = Math.cos(Math.PI * p); let a = Math.PI * p + k * s1 * (.55 - s) * 1.5 + rest * dir; a = Math.max(-.045, Math.min(Math.PI + .045, a)); px[j] = x; pz[j] = z; pa[j] = a; x += Math.cos(a) * ds; z += Math.sin(a) * ds; }
    const o = L.mesh.geometry.attributes.position, b = L.base; for (let v = 0; v < o.count; v++){ const j = Math.round((b[v * 3] / W + .5) * SEG), t = b[v * 3 + 2]; o.array[v * 3] = x0 + px[j] - Math.sin(pa[j]) * t; o.array[v * 3 + 1] = b[v * 3 + 1]; o.array[v * 3 + 2] = z0 + Math.max(0, pz[j]) + Math.cos(pa[j]) * t; }
    o.needsUpdate = true; L.mesh.geometry.computeVertexNormals();
  }
  const view = { x: W / 2, d: 14, rx: -.42, rz: .05 }, tilt = { x: 0, y: 0 };
  function goal(){
    const n = narrow(), closed = at === 0 || at === N, asp = innerWidth / innerHeight, bottom = innerWidth <= 700 ? 100 : 0, tan = Math.tan(FOV / 2), w = (n || closed ? W * 1.16 : W * 2.16), h = H * 1.16 * innerHeight / (innerHeight - bottom - (innerWidth > 700 ? 135 : 0));
    return { x: at === 0 ? W / 2 : at === N ? -W / 2 : n ? (side ? W / 2 : -W / 2) : 0, d: Math.max(h / 2 / tan, w / 2 / tan / asp) + .5, rx: closed ? -.42 : -.2, rz: closed ? .06 : 0 };
  }
  function size(){ renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); Object.assign(view, goal()); dirty = true; }
  function label(){ $("where").textContent = at === 0 ? "Обложка" : at === N ? "Конец" : `${at} из ${N - 1}`; $("back").disabled = at === 0; peeked = false; $("fwd").setAttribute("aria-label", at === N ? "Вернуться к обложке" : "Вперед по страницам"); Player.page(at); dirty = true; }
  function send(i, to, ms){ const L = leaves[i]; L.from = L.p; L.to = to; L.t0 = performance.now(); L.dur = calm ? 1 : ms * Math.max(.35, Math.abs(to - L.p)); dirty = true; }
  function first(){ if (!Player.began && !Player.on) Player.play(); } // если браузер не дал звук с первого раза, пробуем при следующем нажатии
  const turning = () => leaves.some(L => L.block); let queued = null;
  function next(){ first(); if (turning()){ queued = next; return; } if (at >= N) return toCover(); if (narrow() && at > 0 && !side){ side = 1; dirty = true; return; } send(at, 1, 1150); at++; side = narrow() && at === 1 ? 1 : 0; label(); }
  function prev(){ first(); if (turning()){ queued = prev; return; } if (at <= 0) return; if (narrow() && at < N && side){ side = 0; dirty = true; return; } at--; send(at, 0, 1150); side = 1; label(); }
  function toCover(){ if (turning()) return; const all = at === N; for (let i = 0; i < N; i++) if (leaves[i].p || leaves[i].to){ leaves[i].block = all ? 2 : 1; send(i, 0, 1500); } at = 0; side = 0; label(); }
  // обложка: на экране ли курсор над ней, и легкое приоткрывание при наведении
  function onCover(e){ const v = [[0, -1], [0, 1], [W, -1], [W, 1]].map(c => book.localToWorld(new THREE.Vector3(c[0], c[1] * H / 2, .2)).project(cam)), X = v.map(q => (q.x + 1) / 2 * innerWidth), Y = v.map(q => (1 - q.y) / 2 * innerHeight); return e.clientX > Math.min(...X) && e.clientX < Math.max(...X) && e.clientY > Math.min(...Y) && e.clientY < Math.max(...Y); }
  let peeked = false; function peek(on){ if (at !== 0 || on === peeked || turning() || leaves[0].dur && leaves[0].from > .1) return; peeked = on; send(0, on ? .07 : 0, 1100); }
  $("fwd").onclick = next; $("back").onclick = prev;
  addEventListener("keydown", e => { if (e.target.type === "range") return; if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.repeat) return; if (e.code === "Home"){ e.preventDefault(); return toCover(); } const space = e.code === "Space"; if (space && e.target.tagName === "BUTTON") return;
    if (["ArrowRight", "ArrowDown", "PageDown", "KeyD", "KeyS"].includes(e.code) || space && !e.shiftKey){ e.preventDefault(); next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "KeyA", "KeyW", "Backspace"].includes(e.code) || space){ e.preventDefault(); prev(); } });
  let wheel = 0; addEventListener("wheel", e => { if (at === 0) return; const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, t = performance.now(); if (Math.abs(d) < 12 || t - wheel < 700){ if (Math.abs(d) >= 12 && t - wheel < 700 && t - wheel > 400) wheel = t - 400; return; } wheel = t; d > 0 ? next() : prev(); }, { passive: true });
  // перетаскивание страницы
  let drag = null; const leafPx = () => innerHeight / (2 * Math.tan(FOV / 2) * view.d) * W;
  stage.onpointerdown = e => { if (turning()) return; if (Player.opened) return Player.open(false); if (at === 0 && !onCover(e)) return; stage.setPointerCapture(e.pointerId); drag = { x: e.clientX, i: -1, moved: false }; };
  stage.onpointermove = e => {
    if (e.pointerType === "mouse" && !calm){ tilt.x = e.clientX / innerWidth - .5; tilt.y = e.clientY / innerHeight - .5; dirty = true; }
    if (!drag && at === 0 && e.pointerType === "mouse"){ const o = onCover(e); peek(o); stage.style.cursor = o ? "pointer" : "default"; } else stage.style.cursor = "pointer";
    if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 8) drag.moved = true; if (!drag.moved || narrow()) return;
    if (drag.i < 0){ const i = dx < 0 ? at : at - 1; if (i < 0 || i >= N) return; first(); drag.i = i; drag.start = dx < 0 ? 0 : 1; }
    const L = leaves[drag.i]; L.dur = 0; L.p = L.to = Math.max(0, Math.min(1, drag.start - dx / (leafPx() * 1.7))); dirty = true;
  };
  stage.onpointerup = stage.onpointercancel = e => {
    if (!drag) return; const d = drag, dx = e.clientX - d.x; drag = null;
    if (d.i >= 0){ const fwd = d.start ? leaves[d.i].p > .75 : leaves[d.i].p > .25; send(d.i, fwd ? 1 : 0, 900); at = fwd ? d.i + 1 : d.i; label(); }
    else if (e.type === "pointercancel") return; else if (d.moved) dx < 0 ? next() : prev(); else if (at === 0) next(); else if (at === N) toCover(); else e.clientX > innerWidth / 2 ? next() : prev();
  };
  // клавиши работают сразу, без первого клика
  stage.tabIndex = -1; stage.style.outline = "none"; const grab = () => { if (!document.hasFocus() || document.activeElement === document.body){ window.focus(); stage.focus({ preventScroll: true }); } };
  grab(); let tries = 0; const hold = setInterval(() => { if (document.hasFocus() || ++tries > 20) clearInterval(hold); else grab(); }, 200);
  document.documentElement.addEventListener("mouseenter", grab); addEventListener("pageshow", grab); document.addEventListener("visibilitychange", grab); document.addEventListener("pointerenter", grab); stage.addEventListener("pointerenter", grab);
  addEventListener("resize", size); size(); label(); show(1); setTimeout(() => $("load").classList.add("done"), 350); setTimeout(() => $("load").remove(), 1200); rest();
  // рукописная подсказка про снег: появляется один раз и уходит, если снег уже включили
  { const h = $("hint"), b = $("flake"), off = () => h.classList.remove("on"); setTimeout(() => { if (Snow.on) return; const r = b.getBoundingClientRect(); h.style.left = r.left + r.width / 2 - 7 + "px"; h.classList.add("on"); setTimeout(off, 9000); }, 2600); b.addEventListener("click", off); addEventListener("resize", off); }
  let cx = 0, cy = 0;
  function frame(now){
    requestAnimationFrame(frame); if (!dirty) return; let busy = !!drag;
    leaves.forEach((L, i) => { if (L.dur){ const t = Math.min(1, (now - L.t0) / L.dur); L.p = L.from + (L.to - L.from) * (t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); if (t >= 1){ L.p = L.to; L.dur = 0; L.block = 0; } busy = true; }  });
    if (queued && !turning()){ const f = queued; queued = null; f(); }
    leaves.forEach((L, i) => { const key = L.p + leaves[0].p * 10 + leaves[N - 1].p * 100; if (key !== L.last){ bend(L, i); L.last = key; } });
    const G = goal(), e = calm ? 1 : .07; for (const k in G){ if (Math.abs(G[k] - view[k]) > .0005) busy = true; view[k] += (G[k] - view[k]) * e; } if (Math.abs(tilt.x - cx) + Math.abs(tilt.y - cy) > .001) busy = true; cx += (tilt.x - cx) * .06; cy += (tilt.y - cy) * .06;
    book.rotation.set(view.rx + cy * .16, cx * .24, view.rz); book.position.x = -view.x; cam.position.set(0, innerWidth <= 700 ? -.55 : -56 / innerHeight * 2 * Math.tan(FOV / 2) * view.d, view.d); renderer.render(scene, cam); dirty = busy;
  }
  requestAnimationFrame(frame); window.zine = { next, prev, leaves, redraw(){ dirty = true; } };
}
}
