/* =====================================================================
   PORTADA ANIMADA (intro) con sonido
   - Primero sale "la puerta": el logo en la sombra y "Toca para entrar".
   - Al tocar suena la música (hecha aquí mismo con Web Audio, sin archivos)
     y corre la animación: el logo se arma en pedazos de hielo, glitch de neón,
     el nombre cae letra por letra, salen los vasos y se entra al menú.
   - Sale una vez por sesión. Se puede repetir con el botón "Ver intro".
   ===================================================================== */
{
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ses = { get: k => { try { return sessionStorage.getItem('lm_' + k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem('lm_' + k, v); } catch { } } };
  const hashOk = () => { const h = (location.hash || '#menu').slice(1); return h === 'menu' || /^mesa-\d+$/.test(h); };

  /* ---------------- Música y efectos (sintetizados) ---------------- */
  let ac, master;
  function audio() {
    if (ac) return ac;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = ac.createGain(); master.gain.value = .85;
    master.connect(comp).connect(ac.destination);
    return ac;
  }
  const ruido = (dur) => {
    const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; return s;
  };
  const env = (g, t, a, v, r) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + r); };
  function bombo(t, v = 1) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .18);
    env(g, t, .004, v, .32); o.connect(g).connect(master); o.start(t); o.stop(t + .4);
  }
  function caja(t, v = .5) {
    const n = ruido(.25), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'highpass'; f.frequency.value = 1500; env(g, t, .002, v, .16);
    n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + .25);
    const o = ac.createOscillator(), g2 = ac.createGain(); o.frequency.value = 190; env(g2, t, .002, v * .5, .1);
    o.connect(g2).connect(master); o.start(t); o.stop(t + .15);
  }
  function plato(t, v = .16) {
    const n = ruido(.08), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'highpass'; f.frequency.value = 7000; env(g, t, .001, v, .05);
    n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + .08);
  }
  function hielo(t, v = .35) { /* tintineo de hielo */
    [2400, 3100, 3900, 5200].forEach((fr, i) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine';
      o.frequency.value = fr * (1 + Math.random() * .04);
      env(g, t + i * .035, .002, v / (i + 1), .25 + Math.random() * .2);
      o.connect(g).connect(master); o.start(t + i * .035); o.stop(t + i * .035 + .6);
    });
  }
  function whoosh(t, dur = .9, sube = true) {
    const n = ruido(dur), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(sube ? 300 : 4000, t); f.frequency.exponentialRampToValueAtTime(sube ? 5000 : 250, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + dur * .8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f).connect(g).connect(master); n.start(t); n.stop(t + dur);
  }
  function bajo(t, fr, dur, v = .55) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = fr; o2.frequency.value = fr / 2;
    f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(160, t + dur);
    env(g, t, .01, v, dur); o.connect(f); o2.connect(f); f.connect(g).connect(master);
    o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1);
  }
  function melodia(t, fr, dur, v = .18) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'square'; o2.type = 'sawtooth'; o.frequency.value = fr; o2.frequency.value = fr * 1.005;
    f.type = 'lowpass'; f.frequency.value = 3200;
    env(g, t, .01, v, dur); o.connect(f); o2.connect(f); f.connect(g).connect(master);
    o.start(t); o2.start(t); o.stop(t + dur + .1); o2.stop(t + dur + .1);
  }
  function impacto(t) { bombo(t, 1.2); bajo(t, 55, 1.2, .7); whoosh(t, .5, false); }
  function musica() {
    audio(); if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + .05;
    whoosh(t0, .8); hielo(t0 + .15, .4); hielo(t0 + .45, .3); hielo(t0 + .75, .35);
    impacto(t0 + .9);
    /* letras: golpecitos */
    [1.4, 1.55, 1.7, 1.85, 2.0, 2.15, 2.3, 2.45].forEach(x => plato(t0 + x, .22));
    whoosh(t0 + 1.4, 1.3); /* subida antes del golpe */
    impacto(t0 + 2.8); caja(t0 + 2.8, .7);
    /* ritmo y gancho en menor (Mi menor armónico) */
    const N = { E2: 82.4, B1: 61.7, C2: 65.4, D2: 73.4, E4: 329.6, G4: 392, B4: 493.9, C5: 523.3, Ds5: 622.3, E5: 659.3, Fs5: 740 };
    const negra = .3;
    for (let i = 0; i < 8; i++) {
      const t = t0 + 2.8 + i * negra;
      if (i % 2 === 0) bombo(t, .9); else caja(t, .45);
      plato(t + negra / 2, .12);
    }
    [['E2', 0, 2], ['C2', 2, 2], ['D2', 4, 2], ['B1', 6, 2]].forEach(([n, i, d]) => bajo(t0 + 2.8 + i * negra, N[n], d * negra * .95, .5));
    [['E5', 0, 1], ['B4', 1, .5], ['C5', 1.5, .5], ['Ds5', 2, 1], ['E5', 3, 1], ['G4', 4, .5], ['B4', 4.5, .5], ['E5', 5, 1], ['Fs5', 6, .5], ['E5', 6.5, 1.5]]
      .forEach(([n, i, d]) => melodia(t0 + 2.8 + i * negra, N[n], d * negra * .9));
    hielo(t0 + 5.2, .4); whoosh(t0 + 4.6, .7);
  }

  /* ---------------- Escena ---------------- */
  function construir() {
    const el = document.createElement('div');
    el.id = 'intro'; el.className = 'intro'; el.dataset.fase = 'puerta';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Portada de La Mafia Granizados');
    const piezas = Array.from({ length: 9 }, (_, i) => {
      const x = i % 3, y = Math.floor(i / 3);
      const dx = (x - 1) * 240 + (Math.random() * 120 - 60), dy = (y - 1) * 240 + (Math.random() * 120 - 60), r = Math.random() * 160 - 80;
      return `<i style="--x:${x};--y:${y};--dx:${dx}px;--dy:${dy}px;--r:${r}deg;--d:${(i * .05).toFixed(2)}s"></i>`;
    }).join('');
    const letras = 'LA MAFIA'.split('').map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    const vasoIzq = window.lmVaso ? window.lmVaso('picante') : '', vasoDer = window.lmVaso ? window.lmVaso('blue') : '';
    el.innerHTML = `
      <div class="in-fondo"><i></i><i></i><i></i></div>
      <div class="in-rayos"><i></i><i></i><i></i><i></i></div>
      <canvas class="in-hielo"></canvas>
      <div class="in-flash"></div>
      <button class="in-saltar" data-in="saltar">Saltar</button>
      <div class="in-centro">
        <div class="in-logo">
          <svg class="in-aro" viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" pathLength="100"/></svg>
          <div class="in-piezas">${piezas}</div>
          <div class="in-glitch"></div>
          <div class="in-brillo"></div>
        </div>
        <h1 class="in-titulo">${letras}</h1>
        <p class="in-sub">Granizados</p>
        <p class="in-lema">Los mejores granizados de Duitama</p>
        <button class="in-entrar" data-in="entrar"><span class="in-play"></span><b>Toca para entrar</b><small>Con sonido</small></button>
      </div>
      <div class="in-vaso izq">${vasoIzq}</div>
      <div class="in-vaso der">${vasoDer}</div>`;
    document.body.appendChild(el);
    document.body.style.overflow = 'hidden';
    return el;
  }

  /* Lluvia de hielo picado */
  function nieve(cv) {
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const tam = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
    tam(); addEventListener('resize', tam);
    let ps = Array.from({ length: 70 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, v: 40 + Math.random() * 90, s: 2 + Math.random() * 5, r: Math.random() * 6, a: .3 + Math.random() * .6 }));
    let estallido = [], vivo = true, ult = performance.now();
    const cuadro = t => {
      if (!vivo) return;
      const dt = Math.min((t - ult) / 1000, .05); ult = t;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of ps) {
        p.y += p.v * dt; p.r += dt; if (p.y > innerHeight + 10) { p.y = -10; p.x = Math.random() * innerWidth; }
        ctx.save(); ctx.globalAlpha = p.a; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = '#DFF6FF';
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); ctx.restore();
      }
      estallido = estallido.filter(p => p.v > 0);
      for (const p of estallido) {
        p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.v -= dt * .7;
        ctx.save(); ctx.globalAlpha = Math.max(0, p.v); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); ctx.restore();
      }
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
    return {
      explotar(n = 120) {
        const cx = innerWidth / 2, cy = innerHeight * .38, cols = ['#FFFFFF', '#BDEBFF', '#FF2E88', '#FFD23F', '#38BDF8', '#B6FF3B'];
        for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 200 + Math.random() * 700; estallido.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, r: 0, vr: Math.random() * 10 - 5, s: 4 + Math.random() * 8, c: cols[i % cols.length], v: 1 }); }
      },
      parar() { vivo = false; }
    };
  }

  /* ---------------- Línea de tiempo ---------------- */
  let el, fx, timers = [];
  const en = (ms, f) => timers.push(setTimeout(f, ms));
  function cerrar() {
    timers.forEach(clearTimeout); timers = [];
    if (!el) return;
    el.dataset.fase = 'salida';
    setTimeout(() => { fx && fx.parar(); el && el.remove(); el = null; document.body.style.overflow = ''; }, 700);
  }
  function correr() {
    ses.set('intro', '1');
    try { musica(); } catch { }
    try { navigator.vibrate && navigator.vibrate([20, 60, 20]); } catch { }
    el.dataset.fase = 'armar';                       // pedazos de hielo vuelan al centro
    en(900, () => { el.dataset.fase = 'neon'; fx.explotar(90); try { navigator.vibrate && navigator.vibrate(60); } catch { } });
    en(1400, () => el.dataset.fase = 'titulo');      // letras cayendo
    en(2200, () => el.dataset.fase = 'vasos');       // salen los vasos
    en(2800, () => { el.dataset.fase = 'fiesta'; fx.explotar(160); try { navigator.vibrate && navigator.vibrate([80, 40, 80]); } catch { } });
    en(5300, () => el.dataset.fase = 'zoom');
    en(5900, cerrar);
  }
  function abrir() {
    if (el) return;
    el = construir();
    fx = nieve(el.querySelector('.in-hielo'));
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-in]')?.dataset.in;
      if (a === 'saltar') { ses.set('intro', '1'); cerrar(); }
      else if (el.dataset.fase === 'puerta' && (a === 'entrar' || e.target.closest('.in-centro'))) correr();
    });
    if (reducir) { el.dataset.fase = 'fiesta'; el.querySelector('.in-entrar b').textContent = 'Entrar'; el.querySelector('.in-entrar').onclick = () => { ses.set('intro', '1'); cerrar(); }; }
  }
  window.lmIntro = abrir;

  /* Mostrar al abrir el menú (una vez por sesión) */
  if (!ses.get('intro') && hashOk()) abrir();
}