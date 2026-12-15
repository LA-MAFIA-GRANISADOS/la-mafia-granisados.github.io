/* Fondo animado: cristales de hielo que caen, destellos y dos reflectores de neón
   que barren la pantalla como en una discoteca. Sigue al dedo/mouse (paralaje)
   y al tocar suelta una explosión de escarcha. */
{
  const cv = document.getElementById('fondo');
  const ctx = cv.getContext('2d');
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');
  let W, H, dpr, cristales = [], brillos = [], ondas = [], raf = 0, px = 0, py = 0, tx = 0, ty = 0;
  const cols = ['#FFFFFF', '#BDEBFF', '#FFB3D6', '#D8C6FF'];
  const az = (a, b) => a + Math.random() * (b - a);

  function nuevo(y) {
    return { x: az(0, W), y: y ?? az(-H, H), z: az(.35, 1.2), s: az(4, 11), r: az(0, 6.3), vr: az(-.6, .6), c: cols[Math.floor(Math.random() * cols.length)], f: az(0, 6.3) };
  }
  function tam() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const n = Math.round(Math.min(60, Math.max(26, W * H / 16000)));
    while (cristales.length < n) cristales.push(nuevo());
    cristales.length = n;
    brillos = Array.from({ length: 14 }, () => ({ x: az(0, W), y: az(0, H), p: az(0, 6.3), v: az(.8, 2) }));
  }

  /* Copo de hielo de 6 puntas */
  function copo(x, y, s, r, c, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.globalAlpha = a;
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, s / 6); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const an = i * Math.PI / 3, cx = Math.cos(an), sy = Math.sin(an);
      ctx.moveTo(0, 0); ctx.lineTo(cx * s, sy * s);
      const m = s * .55, b = s * .28;
      ctx.moveTo(cx * m, sy * m); ctx.lineTo(cx * m + Math.cos(an + .7) * b, sy * m + Math.sin(an + .7) * b);
      ctx.moveTo(cx * m, sy * m); ctx.lineTo(cx * m + Math.cos(an - .7) * b, sy * m + Math.sin(an - .7) * b);
    }
    ctx.stroke(); ctx.restore();
  }

  function reflector(t, x, color, fase) {
    const ang = Math.sin(t * .00035 + fase) * .55;
    ctx.save();
    ctx.translate(x + tx * 20, -40);
    ctx.rotate(ang);
    const largo = H * 1.4, ancho = W * .32;
    const g = ctx.createLinearGradient(0, 0, 0, largo);
    g.addColorStop(0, color.replace('A', '.32')); g.addColorStop(1, color.replace('A', '0'));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(ancho, largo); ctx.lineTo(-ancho, largo); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  let ult = performance.now();
  function cuadro(t) {
    const dt = Math.min((t - ult) / 1000, .05); ult = t;
    tx += (px - tx) * .05; ty += (py - ty) * .05;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    reflector(t, W * .18, 'rgba(255,46,136,A)', 0);
    reflector(t, W * .82, 'rgba(139,92,246,A)', 2.2);
    for (const b of brillos) {
      const a = (Math.sin(t * .002 * b.v + b.p) + 1) / 2;
      if (a < .7) continue;
      const s = (a - .7) * 18;
      ctx.globalAlpha = (a - .7) * 2.4; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.moveTo(b.x, b.y - s); ctx.lineTo(b.x + s * .2, b.y); ctx.lineTo(b.x, b.y + s); ctx.lineTo(b.x - s * .2, b.y); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(b.x - s, b.y); ctx.lineTo(b.x, b.y + s * .2); ctx.lineTo(b.x + s, b.y); ctx.lineTo(b.x, b.y - s * .2); ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const c of cristales) {
      c.y += 22 * c.z * dt; c.r += c.vr * dt;
      const x = c.x + Math.sin(t * .0007 + c.f) * 18 * c.z - tx * 30 * c.z;
      const y = c.y - ty * 20 * c.z;
      if (c.y > H + 20) Object.assign(c, nuevo(-20));
      copo(x, y, c.s * c.z, c.r, c.c, .22 + .35 * (c.z - .35));
    }
    for (let i = ondas.length - 1; i >= 0; i--) {
      const o = ondas[i]; o.r += 260 * dt; o.a -= 1.4 * dt;
      if (o.a <= 0) { ondas.splice(i, 1); continue; }
      ctx.globalAlpha = o.a; ctx.strokeStyle = '#BDEBFF'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.stroke();
      for (let k = 0; k < 8; k++) copo(o.x + Math.cos(k * .785) * o.r, o.y + Math.sin(k * .785) * o.r, 5, o.r / 30, '#fff', o.a);
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(cuadro);
  }
  function quieto() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (const c of cristales) copo(c.x, (c.y % H + H) % H, c.s * c.z, c.r, c.c, .25);
  }
  function iniciar() { cancelAnimationFrame(raf); reducir.matches ? quieto() : (ult = performance.now(), raf = requestAnimationFrame(cuadro)); }

  addEventListener('resize', () => { tam(); if (reducir.matches) quieto(); });
  addEventListener('pointermove', e => { px = e.clientX / W - .5; py = e.clientY / H - .5; }, { passive: true });
  addEventListener('pointerdown', e => { if (!reducir.matches && !e.target.closest('button,a,input,textarea,.sheet')) ondas.push({ x: e.clientX, y: e.clientY, r: 4, a: 1 }); }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma != null) { px = Math.max(-.5, Math.min(.5, e.gamma / 60)); py = Math.max(-.5, Math.min(.5, (e.beta - 45) / 90)); } }, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? cancelAnimationFrame(raf) : iniciar());
  tam(); iniciar();
}