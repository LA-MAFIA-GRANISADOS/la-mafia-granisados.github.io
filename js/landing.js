/* ============================================================
   La Mafia Granizados · landing "universo de sabores" en 3D
   - Arriba: un universo por vaso REAL (recortado de sus fotos de
     Instagram). El vaso gira en 3D con el mouse o el celular,
     los ingredientes vuelan desde el fondo y cambia todo el color.
   - Abajo: un anillo 3D con todos los vasos que se gira arrastrando.
   Nombres y precios: los de Picante y Navideña salen de sus flyers;
   el resto son nombres de trabajo para confirmar con el negocio.
   ============================================================ */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const fmt = n => '$' + Math.round(n).toLocaleString('es-CO');
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const I = n => `img/ing/${n}.webp`;

  const UNIVERSOS = [
    { id: 'picante', nombre: 'El Picante', palabra: 'PICANTE', tag: 'Favorito de la casa', precio: 15000, prod: 'picante', licor: 'Opcional',
      desc: 'Mango con paleta de lulo-mango, chamoy y Tajín en el borde. Pica rico y refresca.',
      lleva: ['Mango', 'Chamoy', 'Tajín', 'Gomitas'], c: ['#FFB31A', '#F2600C', '#3a1102'],
      ing: ['mango-cubos', 'chile', 'mango', 'chilito1', 'limon-verde', 'chilito3', 'chilito2'], ancho: 349, alto: 878 },
    { id: 'arcoiris', nombre: 'Mafia Arcoíris', palabra: 'ARCOÍRIS', tag: 'El de la foto', precio: null, licor: 'Opcional',
      desc: 'Capas de mango, frutos rojos y mora azul, con gomitas por encima y borde escarchado.',
      lleva: ['Mango', 'Frutos rojos', 'Mora azul', 'Gomitas'], c: ['#8C6BFF', '#3B22C9', '#0b0530'],
      ing: ['gomita1', 'paleta', 'moras', 'gomita4', 'gomita3', 'gomita2', 'gomita6'], ancho: 620, alto: 1000 },
    { id: 'navidad', nombre: 'Edición Navideña', palabra: 'NAVIDAD', tag: 'Solo en diciembre', precio: 16000, licor: 'Opcional',
      desc: 'Cremoso de fresa con bastón de caramelo, paleta y gomitas navideñas. Con o sin licor.',
      lleva: ['Fresa', 'Crema', 'Bastón', 'Paleta'], c: ['#FF4A5C', '#BE0A22', '#2b0007'],
      ing: ['baston', 'fresa', 'paleta-corazon', 'fresa-cortada', 'gomita1', 'fresa', 'baston'], ancho: 544, alto: 986 },
    { id: 'grinch', nombre: 'Edición Grinch', palabra: 'GRINCH', tag: 'Solo en diciembre', precio: 16000, licor: 'Opcional',
      desc: 'La navideña en verde: limón, crema, bastón de caramelo y gomitas por encima.',
      lleva: ['Limón', 'Crema', 'Bastón', 'Gomitas'], c: ['#9BE84F', '#2C9C3B', '#05230b'],
      ing: ['limon', 'baston', 'limon-abierto', 'gomita5', 'fresa', 'gomita6', 'limon-verde'], ancho: 673, alto: 1000 },
    { id: 'tropical', nombre: 'Tropical', palabra: 'TROPICAL', tag: 'Con jeringa de sabor', precio: null, licor: 'Opcional',
      desc: 'Amarillo, azul y rojo en un mismo vaso, con gomitas y la jeringa clavada arriba.',
      lleva: ['Mango', 'Mora azul', 'Fresa', 'Gomitas'], c: ['#2FD3E3', '#0A82B8', '#021f2d'],
      ing: ['mango', 'gomita2', 'limon-verde', 'paleta', 'gomita6', 'gomita1', 'mango-cubos'], ancho: 591, alto: 1000 }
  ];
  const N = UNIVERSOS.length;

  /* Precarga de vasos e ingredientes para que el cambio sea instantáneo */
  const pre = new Set(); UNIVERSOS.forEach(u => { pre.add(`img/vasos/${u.id}.webp`); u.ing.forEach(n => pre.add(I(n))); });
  addEventListener('load', () => pre.forEach(src => { const i = new Image(); i.src = src; }));

  const lum = hex => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };

  const U = $('#sabor'), root = document.documentElement;
  const el = {
    palabra: $('.palabra', U), flotan: $('.flotan', U), img: $('.vaso__img', U), num: $('.info__num', U), tag: $('.info__tag-txt', U),
    nombre: $('.info__nombre', U), desc: $('.info__desc', U), lleva: $('.info__lleva', U), precio: $('.info__precio', U),
    pedir: $('.btn--sabor', U), licor: $('.ficha__licor', U), minis: $('.minis', U), anuncio: $('#anuncio')
  };

  el.minis.innerHTML = UNIVERSOS.map((u, i) => `<button class="mini" type="button" role="tab" data-i="${i}" aria-label="${u.nombre}" style="--c:${u.c[0]};--c2:${u.c[1]}"><img src="img/vasos/${u.id}.webp" alt="" loading="lazy"></button>`).join('');

  /* Posiciones 3D de los ingredientes: x%, y%, z (px hacia la cámara), tamaño px */
  const POS_PC = [[38, 24, 160, 130], [63, 18, -100, 110], [66, 72, 200, 150], [37, 76, 40, 110], [55, 90, -200, 90], [44, 12, -380, 140], [71, 45, -300, 150]];
  const POS_CEL = [[16, 18, 120, 110], [84, 15, -80, 90], [84, 42, 160, 120], [15, 44, 40, 90], [50, 7, -220, 70], [6, 30, -380, 120], [94, 28, -300, 120]];
  const celular = matchMedia('(max-width: 760px)');

  let actual = -1, cambiando = false;
  function pintar(i, dir = 1) {
    i = (i + N) % N;
    if (i === actual) return;
    const u = UNIVERSOS[i];
    const claro = lum(u.c[1]) > .32;
    root.style.setProperty('--s1', u.c[0]); root.style.setProperty('--s2', u.c[1]); root.style.setProperty('--s3', u.c[2]);
    root.style.setProperty('--sabor-ink', claro ? '#140d08' : '#FFF8F0');
    U.dataset.tono = claro ? 'claro' : 'oscuro';
    document.querySelector('meta[name=theme-color]').content = u.c[2];

    const poner = () => {
      U.style.setProperty('--dir', dir);
      el.palabra.innerHTML = [...u.palabra].map((ch, k) => `<span style="--k:${k}">${ch}</span>`).join('');
      el.palabra.style.setProperty('--n', u.palabra.length);
      el.img.src = `img/vasos/${u.id}.webp`; el.img.width = u.ancho; el.img.height = u.alto;
      el.img.alt = `${u.nombre}: granizado de La Mafia en su vaso con el logo`;
      el.num.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
      el.tag.textContent = u.tag;
      el.nombre.textContent = u.nombre;
      el.desc.textContent = u.desc;
      el.lleva.innerHTML = u.lleva.map(t => `<li>${t}</li>`).join('');
      el.precio.innerHTML = u.precio ? `${fmt(u.precio)}<small>16 oz</small>` : `<span class="info__precio-barra">Precio en la barra</span>`;
      el.pedir.href = u.prod ? `pedir/?p=${u.prod}#menu` : 'pedir/#menu';
      el.licor.textContent = u.licor;
      el.flotan.innerHTML = u.ing.map((n, k) => { const [x, y, z, t] = (celular.matches ? POS_CEL : POS_PC)[k]; return `<span class="ing" style="--x:${x}%;--y:${y}%;--z:${z}px;--t:${t}px;--k:${k};--r:${(k * 47) % 60 - 30}deg"><img src="${I(n)}" alt="" draggable="false"></span>`; }).join('');
      [...el.minis.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      el.anuncio.textContent = `${u.nombre}${u.precio ? ', ' + fmt(u.precio) : ''}`;
      U.classList.remove('sale'); void U.offsetWidth; U.classList.add('entra');
      cambiando = false;
    };
    const primera = actual < 0;
    actual = i;
    if (primera || reducir) { poner(); return; }
    cambiando = true;
    U.style.setProperty('--dir', dir);
    U.classList.remove('entra'); U.classList.add('sale');
    setTimeout(poner, 380);
  }
  const ir = d => { if (!cambiando) pintar(actual + d, d); };

  U.addEventListener('click', e => {
    const f = e.target.closest('[data-ir]'); if (f) ir(+f.dataset.ir);
    const m = e.target.closest('.mini'); if (m && !cambiando) { const k = +m.dataset.i; pintar(k, k > actual ? 1 : -1); }
  });
  el.minis.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); ir(e.key === 'ArrowRight' ? 1 : -1); setTimeout(() => el.minis.children[actual].focus(), 420); }
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,.minis')) return;
    const r = U.getBoundingClientRect(); if (r.bottom < innerHeight * .4) return;
    if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1);
  });

  /* Deslizar */
  let x0 = null, y0 = 0;
  U.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointerup', e => {
    if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) ir(dx < 0 ? 1 : -1);
  });

  /* 3D: el vaso y los ingredientes siguen el mouse; en el celular, la inclinación */
  if (!reducir) {
    let mx = 0, my = 0, tx = 0, ty = 0, raf = 0;
    const paso = () => {
      mx += (tx - mx) * .08; my += (ty - my) * .08;
      U.style.setProperty('--mx', mx.toFixed(4)); U.style.setProperty('--my', my.toFixed(4));
      raf = Math.abs(tx - mx) + Math.abs(ty - my) > .001 ? requestAnimationFrame(paso) : 0;
    };
    const mover = (x, y) => { tx = x; ty = y; if (!raf) raf = requestAnimationFrame(paso); };
    U.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mover(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); });
    U.addEventListener('pointerleave', () => mover(0, 0));
    addEventListener('deviceorientation', e => { if (e.gamma == null) return; mover(Math.max(-1, Math.min(1, e.gamma / 30)) * .5, Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * .5); });
  }

  /* Cambio automático hasta que la persona toque algo */
  let auto = reducir ? 0 : setInterval(() => { if (!document.hidden && U.getBoundingClientRect().bottom > innerHeight * .5) ir(1); }, 6500);
  const parar = () => { clearInterval(auto); auto = 0; };
  ['pointerdown', 'keydown'].forEach(t => U.addEventListener(t, parar, { passive: true }));

  pintar(0, 1);

  /* ============ ANILLO 3D ============ */
  const anillo = $('.anillo');
  anillo.innerHTML = UNIVERSOS.map((u, i) => `<button class="anillo__vaso" type="button" data-i="${i}" style="--i:${i};--c:${u.c[0]};--c2:${u.c[1]}" aria-label="Ver ${u.nombre}">
      <span class="anillo__brillo" aria-hidden="true"></span><img src="img/vasos/${u.id}.webp" alt="" loading="lazy" draggable="false"><span class="anillo__nombre">${u.nombre}</span></button>`).join('');
  const vasos = [...anillo.children];
  let ang = 0, vel = reducir ? 0 : -.12, arrastre = null, ultX = 0, movido = 0;
  const radio = () => innerWidth < 761 ? 170 : Math.max(300, Math.min(460, innerWidth * .28));
  function dibujarAnillo() {
    const R = radio();
    anillo.style.setProperty('--R', R + 'px');
    anillo.style.transform = `translateZ(${-R * 1.05}px) rotateX(-6deg) rotateY(${ang}deg)`;
    vasos.forEach((v, i) => {
      const a = ((i * 360 / N + ang) % 360 + 360) % 360, frente = Math.cos(a * Math.PI / 180);
      v.style.transform = `rotateY(${i * 360 / N}deg) translateZ(${R}px) rotateY(${-(i * 360 / N + ang)}deg)`;
      v.style.opacity = (.45 + .55 * (frente + 1) / 2).toFixed(3);
      v.style.filter = frente < 0 ? `blur(${(-frente * 3).toFixed(1)}px)` : '';
      v.classList.toggle('al-frente', frente > .92);
    });
  }
  const escena = $('.anillo-escena');
  let visible = false;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '100px' }).observe(escena);
  (function girar() {
    if (visible && !arrastre) { vel += ((reducir ? 0 : -.12) - vel) * .02; ang += vel; dibujarAnillo(); }
    requestAnimationFrame(girar);
  })();
  escena.addEventListener('pointerdown', e => { arrastre = e.pointerId; ultX = e.clientX; movido = 0; escena.setPointerCapture(e.pointerId); });
  escena.addEventListener('pointermove', e => { if (arrastre !== e.pointerId) return; const dx = e.clientX - ultX; ultX = e.clientX; movido += Math.abs(dx); vel = dx * .25; ang += vel; dibujarAnillo(); });
  const soltar = e => { if (arrastre !== e.pointerId) return; arrastre = null;
    if (movido < 6) { const v = document.elementFromPoint(e.clientX, e.clientY)?.closest('.anillo__vaso'); if (v) { const k = +v.dataset.i; parar(); pintar(k, k > actual ? 1 : -1); U.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth' }); } } };
  escena.addEventListener('pointerup', soltar); escena.addEventListener('pointercancel', soltar);
  anillo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const v = e.target.closest('.anillo__vaso'); if (v) { e.preventDefault(); const k = +v.dataset.i; pintar(k, 1); U.scrollIntoView(); } } });
  dibujarAnillo();

  /* Cinta de fotos sin cortes */
  const pista = $('.cinta__pista');
  [...pista.children].forEach(img => { const c = img.cloneNode(); c.alt = ''; c.setAttribute('aria-hidden', 'true'); pista.appendChild(c); });

  /* Encabezado y botón fijo */
  const fijo = $('.pedir-fijo'), top = $('.top');
  new IntersectionObserver(([en]) => { fijo.classList.toggle('ver', !en.isIntersecting); top.classList.toggle('abajo', !en.isIntersecting); }, { threshold: .15 }).observe(U);
})();
