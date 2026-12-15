/* ============================================================
   Vaso 3D de La Mafia Granizados (three.js)
   Un solo modelo para TODOS los sabores: vaso de plástico
   transparente, granizado por capas con textura de hielo raspado,
   domo o crema, borde escarchado, logo, jeringa de sabor, pitillo,
   paleta, gomitas y bastón. Se usa en vivo (portada y personalizador)
   y como foto para las tarjetas (LM3D.foto).
   ============================================================ */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const H = 3, R_TOP = 1, R_BOT = .72, LLENO = 2.82;
const rAt = y => R_BOT + (R_TOP - R_BOT) * (y / H);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- texturas hechas en canvas ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}
let _hielo, _hieloBump, _escarcha, _logo, _rayas, _sombra;
const texHielo = () => _hielo || (_hielo = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = rnd(200, 255) | 0; g.fillStyle = `rgb(${v},${v},${v})`; const s = rnd(1, 4); g.fillRect(rnd(0, w), rnd(0, h), s, s); }
  for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(rnd(0, w), rnd(0, h), rnd(1, 2.6), 0, 7); g.fill(); }
}));
const texHieloBump = () => _hieloBump || (_hieloBump = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) { const v = rnd(60, 220) | 0; g.fillStyle = `rgb(${v},${v},${v})`; const s = rnd(1, 5); g.fillRect(rnd(0, w), rnd(0, h), s, s); }
}, false));
const texEscarcha = color => canvasTex(256, 32, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.25)'; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 2.5), rnd(1, 2.5)); }
});
const texRayas = () => _rayas || (_rayas = canvasTex(64, 256, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e3122b';
  for (let y = -64; y < h + 64; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 22); g.lineTo(w, y + 36); g.lineTo(0, y + 14); g.fill(); }
}));
const texSombra = () => _sombra || (_sombra = canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}));
function texLogo(url) {
  if (_logo) return _logo;
  _logo = new THREE.TextureLoader().load(url);
  _logo.colorSpace = THREE.SRGBColorSpace; _logo.anisotropy = 8;
  return _logo;
}

/* ---------- materiales ---------- */
const matPlastico = () => new THREE.MeshPhysicalMaterial({
  color: 0xffffff, metalness: 0, roughness: .06, transmission: 1, thickness: .06, ior: 1.42,
  transparent: true, opacity: 1, side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2
});

/* Lathe con colores por altura (capas fundidas como el granizado real) */
function granizado(capas) {
  const pts = [];
  for (let i = 0; i <= 60; i++) { const y = .06 + (LLENO - .06) * i / 60; pts.push(new THREE.Vector2(rAt(y) - .035, y)); }
  const geo = new THREE.LatheGeometry(pts, 72);
  const cols = capas.map(c => new THREE.Color(c));
  const pos = geo.attributes.position, colArr = [];
  const n = cols.length;
  for (let i = 0; i < pos.count; i++) {
    const t = 1 - (pos.getY(i) - .06) / (LLENO - .06); // 0 arriba, 1 abajo (capas van de arriba hacia abajo)
    const x = Math.min(n - 1, Math.max(0, t * n - .5));
    const a = Math.floor(x), b = Math.min(n - 1, a + 1), f = THREE.MathUtils.smoothstep(x - a, .25, .75);
    const c = cols[a].clone().lerp(cols[b], f);
    colArr.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3));
  const map = texHielo().clone(); map.needsUpdate = true; map.repeat.set(4, 3);
  const bump = texHieloBump().clone(); bump.needsUpdate = true; bump.repeat.set(4, 3);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map, bumpMap: bump, bumpScale: 2.2, roughness: .55, metalness: 0, emissive: 0x000000 });
  const mesh = new THREE.Mesh(geo, m);
  // fondo del granizado
  const fondo = new THREE.Mesh(new THREE.CircleGeometry(rAt(.06) - .035, 48), new THREE.MeshStandardMaterial({ color: cols[n - 1], roughness: .6 }));
  fondo.rotation.x = -Math.PI / 2; fondo.position.y = .06;
  const g = new THREE.Group(); g.add(mesh, fondo); return g;
}

function domo(color) {
  const geo = new THREE.SphereGeometry(rAt(LLENO) - .03, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setY(i, y * .62 + (y > .1 ? rnd(-.025, .025) : 0)); }
  geo.computeVertexNormals();
  const map = texHielo().clone(); map.needsUpdate = true; map.repeat.set(3, 2);
  const bump = texHieloBump().clone(); bump.needsUpdate = true; bump.repeat.set(3, 2);
  const m = new THREE.MeshStandardMaterial({ color, map, bumpMap: bump, bumpScale: 3, roughness: .5 });
  const d = new THREE.Mesh(geo, m); d.position.y = LLENO; return d;
}

function crema() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xfffaf2, roughness: .75, bumpMap: texHieloBump(), bumpScale: .6 });
  const base = new THREE.Mesh(new THREE.SphereGeometry(.98, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), m); base.scale.y = .35; base.position.y = LLENO; g.add(base);
  [[0, .32, 0, .62], [.48, .22, .2, .42], [-.46, .2, .18, .44], [.12, .2, -.5, .44], [-.2, .2, .5, .4], [.05, .75, .05, .38], [.06, 1.05, .02, .2]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), m); s.position.set(x, LLENO + y, z); s.scale.y = .85; g.add(s);
  });
  return g;
}

function borde(color) {
  const t = texEscarcha(color); t.repeat.set(12, 1);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .7, bumpMap: texHieloBump(), bumpScale: 2 });
  const tor = new THREE.Mesh(new THREE.TorusGeometry(R_TOP + .01, .07, 16, 96), m);
  tor.rotation.x = Math.PI / 2; tor.position.y = H + .01; return tor;
}

function gotasChamoy() {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: 0x6a0410, roughness: .2, clearcoat: 1 });
  for (let i = 0; i < 6; i++) {
    const a = rnd(-1.3, 1.3), len = rnd(.35, .9), y = H - len / 2 - .05, r = rAt(y) - .045;
    const d = new THREE.Mesh(new THREE.CapsuleGeometry(.025, len, 6, 12), m);
    d.position.set(Math.sin(a) * r, y, Math.cos(a) * r); g.add(d);
  }
  return g;
}

function logo(url) {
  const y0 = .85, y1 = 1.95, rc = rAt((y0 + y1) / 2) + .012, ancho = (y1 - y0) * 1.0, th = ancho / rc;
  const geo = new THREE.CylinderGeometry(rAt(y1) + .012, rAt(y0) + .012, y1 - y0, 48, 1, true, -th / 2, th);
  const m = new THREE.MeshStandardMaterial({ map: texLogo(url), transparent: true, roughness: .35, alphaTest: .05, side: THREE.FrontSide });
  const mesh = new THREE.Mesh(geo, m); mesh.position.y = (y0 + y1) / 2;
  return mesh;
}

function jeringa(color) {
  const g = new THREE.Group();
  const vidrio = new THREE.MeshPhysicalMaterial({ color: 0xeef6ff, roughness: .05, transmission: 1, thickness: .05, transparent: true, ior: 1.45, clearcoat: 1 });
  const barril = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 1.25, 32, 1, true), vidrio); barril.position.y = .62;
  const liquido = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .9, 32), new THREE.MeshPhysicalMaterial({ color, roughness: .15, clearcoat: 1, transmission: .35, thickness: .2 }));
  liquido.position.y = .45;
  const embolo = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .75, 12), new THREE.MeshStandardMaterial({ color: 0xb9a7ff, roughness: .3, transparent: true, opacity: .85 }));
  embolo.position.y = 1.55;
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .04, 32), new THREE.MeshStandardMaterial({ color: 0xb9a7ff, roughness: .3 })); tapa.position.y = 1.93;
  const caucho = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .08, 24), new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: .6 })); caucho.position.y = .94;
  const aleta = new THREE.Mesh(new THREE.BoxGeometry(.5, .035, .16), new THREE.MeshStandardMaterial({ color: 0xdfe6ff, roughness: .2, transparent: true, opacity: .8 })); aleta.position.y = 1.25;
  const punta = new THREE.Mesh(new THREE.CylinderGeometry(.13, .04, .2, 24), vidrio); punta.position.y = -.1;
  g.add(liquido, barril, caucho, embolo, tapa, aleta, punta);
  return g;
}

function pitillo(color) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: .25, clearcoat: 1 });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 2.6, 20), m);
  return p;
}

function paleta(color) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(.3, .62, 8, 24), new THREE.MeshPhysicalMaterial({ color, roughness: .35, clearcoat: .6, bumpMap: texHieloBump(), bumpScale: .4 }));
  cuerpo.scale.z = .38; cuerpo.position.y = .55;
  const palo = new THREE.Mesh(new THREE.BoxGeometry(.13, .7, .04), new THREE.MeshStandardMaterial({ color: 0xe3c79a, roughness: .8 })); palo.position.y = -.1;
  g.add(cuerpo, palo); return g;
}

const COL_GOMITAS = ['#ff2e63', '#ffd23f', '#38bdf8', '#7ee03b', '#ff8a1f', '#c44dff'];
function gomita(color) {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color, roughness: .2, transmission: .55, thickness: .3, clearcoat: 1, ior: 1.4 });
  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), m); cuerpo.scale.y = 1.25;
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 14), m); cabeza.position.y = .2;
  const o1 = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), m); o1.position.set(-.07, .28, 0);
  const o2 = o1.clone(); o2.position.x = .07;
  g.add(cuerpo, cabeza, o1, o2); return g;
}

function baston() {
  const t = texRayas().clone(); t.needsUpdate = true; t.repeat.set(1, 3);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .3 });
  const g = new THREE.Group();
  const recto = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 1.6, 20), m); recto.position.y = .2;
  const curva = new THREE.Mesh(new THREE.TorusGeometry(.26, .08, 16, 32, Math.PI), m); curva.position.set(-.26, 1, 0);
  g.add(recto, curva); return g;
}

function limon() {
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#4d8a12'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
    g.fillStyle = '#e7f9b0'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 14, 0, 7); g.fill();
    for (let i = 0; i < 10; i++) { const a0 = i * Math.PI / 5 + .06, a1 = a0 + Math.PI / 5 - .12; g.fillStyle = '#b6e24a'; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, w / 2 - 22, a0, a1); g.fill(); }
  });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: .45 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .06, 40), [new THREE.MeshStandardMaterial({ color: 0x4d8a12 }), m, m]);
  return s;
}

/* ---------- el vaso completo ---------- */
export function construir(o) {
  const g = new THREE.Group();
  const capas = o.capas && o.capas.length ? o.capas : ['#FFB31A', '#FF6A00'];
  const tops = new Set(o.tops || []);
  const cremoso = o.crema || tops.has('crema');

  // sombra
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: texSombra(), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = .002; g.add(sombra);

  g.add(granizado(capas));
  if ((o.picante || 0) >= 2 || tops.has('chamoy')) g.add(gotasChamoy());
  // vaso transparente
  const pts = []; for (let i = 0; i <= 30; i++) { const y = H * i / 30; pts.push(new THREE.Vector2(rAt(y), y)); }
  const vaso = new THREE.Mesh(new THREE.LatheGeometry(pts, 72), matPlastico()); vaso.renderOrder = 2; g.add(vaso);
  const base = new THREE.Mesh(new THREE.CircleGeometry(R_BOT, 48), matPlastico()); base.rotation.x = -Math.PI / 2; base.position.y = .003; g.add(base);
  g.add(logo(o.logo || 'assets/logo.png'));
  // borde: Tajín si pica, escarcha rosada si no
  g.add(borde((o.picante || 0) >= 1 || tops.has('tajin') ? '#d1341f' : (o.borde || '#ff4fa3')));
  // arriba
  if (cremoso) g.add(crema()); else g.add(domo(capas[0]));
  const yTope = LLENO + (cremoso ? 1.1 : .55);

  // jeringa de sabor (siempre)
  const j = jeringa(o.jarabe || ((o.picante || 0) >= 1 ? '#a3121f' : capas[capas.length - 1]));
  j.position.set(.38, yTope - .25, .15); j.rotation.set(.12, 0, -.32); g.add(j);
  // pitillo
  const p = pitillo(o.pitillo || '#ff2e88'); p.position.set(-.18, LLENO + 1.05, -.25); p.rotation.set(-.1, 0, .16); g.add(p);
  // paleta
  if (o.paleta || tops.has('paleta')) { const pa = paleta(o.paleta || '#FFD23F'); pa.position.set(-.5, yTope - .05, .1); pa.rotation.set(.1, .3, .35); g.add(pa); }
  if (o.baston) { const b = baston(); b.position.set(.05, yTope + .1, -.35); b.rotation.set(-.15, .4, -.12); g.add(b); }
  // gomitas: en todos los vasos, más si las pidieron
  const nG = tops.has('gomitas') ? 9 : 5;
  for (let i = 0; i < nG; i++) {
    const gm = gomita(COL_GOMITAS[i % COL_GOMITAS.length]);
    const a = i / nG * Math.PI * 2 + .4, rr = cremoso ? .55 : .62;
    gm.position.set(Math.sin(a) * rr, (cremoso ? LLENO + .38 : LLENO + .28) + Math.cos(i) * .05, Math.cos(a) * rr);
    gm.rotation.set(rnd(-.5, .5), a, rnd(-.6, .6)); g.add(gm);
  }
  if (o.licor) { const l = limon(); l.position.set(.95, H + .25, .1); l.rotation.set(Math.PI / 2, 0, .3); l.rotation.order = 'YXZ'; g.add(l); }
  if (tops.has('leche')) {
    const m = new THREE.MeshPhysicalMaterial({ color: 0xfff3d6, roughness: .2, clearcoat: 1 });
    for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.5 - i * .1, .03, 8, 40), m); t.rotation.x = Math.PI / 2; t.position.y = yTope - .05 - i * .05; g.add(t); }
  }
  g.position.y = -1.9;
  return g;
}

/* ---------- escena y renderizador ---------- */
function escena(renderer) {
  const s = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  s.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); s.add(key);
  const neonA = new THREE.PointLight(0xff2e88, 10, 12); neonA.position.set(-3, 2, 2); s.add(neonA);
  const neonB = new THREE.PointLight(0x38bdf8, 14, 12); neonB.position.set(3, 1, -2); s.add(neonB);
  s.add(new THREE.AmbientLight(0xffffff, .35));
  return s;
}
function nuevoRenderer(canvas, w, h, dpr) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!canvas.__foto });
  r.setPixelRatio(dpr); r.setSize(w, h, false);
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}
const camara = (w, h) => { const a = w / h, t = Math.tan(13 * Math.PI / 180), d = Math.max(5.7 / 2 / t, 3.6 / 2 / (t * a)); const c = new THREE.PerspectiveCamera(26, a, .1, 100); c.position.set(0, 1.4, d); c.lookAt(0, .6, 0); return c; };

/* Foto de un vaso (para tarjetas e iconos): un solo renderizador oculto, en cola */
let fotoR, fotoS, fotoC, cola = Promise.resolve();
const cache = new Map();
export function foto(o, w = 300, h = 450) {
  const key = 'lm3d:v1:' + JSON.stringify(o) + w + 'x' + h;
  if (cache.has(key)) return cache.get(key);
  try { const g = localStorage.getItem(key); if (g) { const pr = Promise.resolve(g); cache.set(key, pr); return pr; } } catch (e) { }
  const pr = cola = cola.then(() => new Promise(res => {
    if (!fotoR) { const cv = document.createElement('canvas'); cv.__foto = true; fotoR = nuevoRenderer(cv, w, h, 1); fotoS = escena(fotoR); }
    fotoR.setSize(w, h, false); fotoC = camara(w, h);
    const v = construir(o); v.rotation.y = -.35; v.scale.setScalar(o.escala || 1); fotoS.add(v);
    const listo = () => { fotoR.render(fotoS, fotoC); const url = fotoR.domElement.toDataURL('image/webp', .9); fotoS.remove(v); limpiar(v); try { localStorage.setItem(key, url); } catch (e) { } res(url); };
    // esperar a que cargue el logo
    const t = texLogo(o.logo || 'assets/logo.png');
    if (t.image && t.image.complete) requestAnimationFrame(listo); else t.onUpdate = null, setTimeout(listo, 400);
  }));
  cache.set(key, pr);
  return pr;
}
function limpiar(obj) { obj.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => m.dispose()); }); }

/* Vaso en vivo: gira solo, se arrastra para girarlo, se inclina con el mouse */
export function vivo(contenedor, o, opts = {}) {
  const cv = document.createElement('canvas'); cv.className = 'vaso3d-canvas'; contenedor.appendChild(cv);
  const w = () => contenedor.clientWidth || 300, h = () => contenedor.clientHeight || 400;
  const r = nuevoRenderer(cv, w(), h(), Math.min(devicePixelRatio || 1, 2));
  const s = escena(r); let c = camara(w(), h());
  let v = construir(o); s.add(v);
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rotY = -.35, vel = reducir ? 0 : .006, arr = null, ux = 0, tiltX = 0, tiltY = 0, tx = 0, ty = 0, t0 = performance.now(), conEntrada = !!opts.entrada && !matchMedia('(prefers-reduced-motion: reduce)').matches, vivo = true, visible = true;
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', e => { arr = e.pointerId; ux = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (arr !== e.pointerId) return; const dx = e.clientX - ux; ux = e.clientX; vel = dx * .0035; rotY += dx * .012; });
  const soltar = () => { arr = null; }; cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
  const onMove = e => { if (e.pointerType !== 'mouse') return; tx = (e.clientY / innerHeight - .5) * .25; ty = (e.clientX / innerWidth - .5) * .5; };
  addEventListener('pointermove', onMove, { passive: true });
  const io = new IntersectionObserver(([en]) => visible = en.isIntersecting); io.observe(cv);
  const ro = new ResizeObserver(() => { r.setSize(w(), h(), false); c = camara(w(), h()); }); ro.observe(contenedor);
  (function loop() {
    if (!vivo) return;
    requestAnimationFrame(loop);
    if (!visible) return;
    if (arr == null) { vel += ((reducir ? 0 : .006) - vel) * .03; rotY += vel; }
    tiltX += (tx - tiltX) * .06; tiltY += (ty - tiltY) * .06;
    const entrada = conEntrada ? Math.min(1, (performance.now() - t0) / 1100) : 1;
    const e = 1 - Math.pow(1 - entrada, 3);
    v.rotation.set(tiltX, rotY + ty * .6 + (1 - e) * -4, 0);
    v.position.y = -1.9 + (reducir ? 0 : Math.sin(performance.now() / 900) * .06) - (1 - e) * 1.5;
    v.scale.setScalar((.6 + .4 * e) * (o.escala || 1));
    r.render(s, c);
  })();
  return {
    actualizar(n) { s.remove(v); limpiar(v); o = { ...o, ...n }; v = construir(o); s.add(v); },
    girar() { vel = .25; },
    reiniciar() { t0 = performance.now(); },
    destruir() { vivo = false; io.disconnect(); ro.disconnect(); removeEventListener('pointermove', onMove); s.remove(v); limpiar(v); r.dispose(); cv.remove(); }
  };
}

/* Parámetros del vaso a partir de un producto de data.js */
export function deProducto(p, extra = {}) {
  return {
    capas: (p.capas || []).map(c => c[1]).length ? p.capas.map(c => c[1]) : p.colores,
    crema: !!p.crema, paleta: p.paleta || null, picante: p.picante || 0, licor: !!p.conLicor,
    baston: p.cat === 'navidad', pitillo: p.pitillo, borde: p.borde, ...extra
  };
}

window.LM3D = { construir, foto, vivo, deProducto, listo: true };
window.dispatchEvent(new Event('lm3d-listo'));
