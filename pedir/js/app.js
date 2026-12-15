{
  /* ================= Utilidades ================= */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = n => '$' + Math.round(n).toLocaleString('es-CO');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('lm_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('lm_' + k, JSON.stringify(v)); } catch { } }
  };
  const ses = {
    get(k) { try { return sessionStorage.getItem('lm_' + k); } catch { return null; } },
    set(k, v) { try { sessionStorage.setItem('lm_' + k, v); } catch { } }
  };
  const vibrar = p => { try { navigator.vibrate && navigator.vibrate(p); } catch { } };
  let toastT;
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); };
  const prodById = id => PRODUCTOS.find(p => p.id === id);
  const ico = {
    mas: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    chile: c => `<svg viewBox="0 0 24 24"><path d="M15 4c-1 0-1.5 1-1.5 2 0 0-6 1-9 9-1.5 4 1 6 3 4 4-4 9-6 10-11 .3-1.6-.8-2.8-2-3" fill="${c}"/><path d="M15 4c1-2 3-2 4-1" stroke="#3FA34D" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fuego: '<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill="currentColor"/></svg>',
    campana: '<svg viewBox="0 0 24 24"><path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    mano: '<svg viewBox="0 0 24 24"><path d="M7 11V6a1.5 1.5 0 0 1 3 0v4-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v5-2a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.6z" fill="currentColor"/></svg>'
  };
  const chiles = n => n ? `<span class="chiles">${Array.from({ length: n }, () => ico.chile('#FF3B4E')).join('')}</span>` : '';

  /* ================= El vaso ilustrado ================= */
  let gid = 0;
  function vaso(o) {
    const id = 'v' + (++gid);
    const t = new Set(o.tops || []);
    const nivel = o.nivel ?? 1;
    const crema = o.crema || t.has('crema');
    const pic = o.picante || 0;
    const rimCol = ['#FFFFFF', '#FF9F43', '#FF5E3A', '#E11D2E'][pic];
    const an = !!o.animar;
    const s = o.escala || 1;
    /* Geometría del vaso redondo: boca (y=102) más ancha que la base (y=282) */
    const W = y => 70 - 20 * (y - 102) / 180, RY = y => 13 - 4 * (y - 102) / 180;
    const lleno = nivel >= 1;
    const yTop = lleno ? 110 : 282 - 172 * nivel;
    const cols = (o.capas && o.capas.length ? o.capas : [o.c1, o.c2]).filter(Boolean);
    const top = cols[0];
    /* Bandas de sabor con bordes curvos (se ven redondas) y oleaje */
    const alto = 282 - yTop;
    const bandas = cols.map((c, i) => {
      const y = yTop + alto * i / cols.length, w = W(y) + 2, r = RY(y), x1 = 100 - w, x2 = 100 + w;
      const d = k => `M${x1} ${y + k} A${w} ${r} 0 0 0 ${x2} ${y - k} L${x2} 300 L${x1} 300Z`;
      return `<path d="${d(0)}" fill="${c}">${an && i ? `<animate attributeName="d" values="${d(0)};${d(4)};${d(0)};${d(-4)};${d(0)}" dur="${3 + i * .6}s" repeatCount="indefinite"/>` : ''}</path>`;
    }).join('');
    const hielo = [[70, 150], [118, 168], [86, 200], [126, 222], [74, 246], [110, 258]]
      .filter(([, y]) => y > yTop + 12)
      .map(([x, y], i) => `<rect x="${x}" y="${y}" width="${11 + (i % 3) * 3}" height="${9 + (i % 2) * 3}" rx="3" fill="#fff" opacity=".22" transform="rotate(${(i * 29) % 50 - 25} ${x} ${y})"/>`).join('');
    const burbujas = an ? [62, 84, 104, 122, 138].map((x, i) => `<circle cx="${x}" cy="276" r="${2 + (i % 3)}" fill="#fff" opacity="0">
        <animate attributeName="cy" values="276;${yTop + 14}" dur="${2.6 + i * .5}s" begin="${i * .7}s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;.55;.55;0" dur="${2.6 + i * .5}s" begin="${i * .7}s" repeatCount="indefinite"/></circle>`).join('') : '';
    /* Superficie del líquido (elipse) que se mece */
    const wT = W(yTop), rT = RY(yTop);
    const superficie = `<g>${an ? `<animateTransform attributeName="transform" type="rotate" values="0 100 ${yTop};2.5 100 ${yTop};0 100 ${yTop};-2.5 100 ${yTop};0 100 ${yTop}" dur="3.2s" repeatCount="indefinite"/>` : ''}
      <ellipse cx="100" cy="${yTop}" rx="${wT}" ry="${rT}" fill="${top}"/><ellipse cx="100" cy="${yTop}" rx="${wT}" ry="${rT}" fill="#fff" opacity=".28"/>
      <ellipse cx="88" cy="${yTop - 2}" rx="${wT * .45}" ry="${rT * .35}" fill="#fff" opacity=".35"/></g>`;
    /* Domo de hielo raspado (lo que hace que parezca granizado) */
    const domo = lleno && !crema ? `<g class="domo">${an ? `<animateTransform attributeName="transform" type="scale" values="1 1;1.02 .97;1 1" dur="2.8s" additive="sum" repeatCount="indefinite"/>` : ''}
      <path d="M${100 - wT} ${yTop} C${100 - wT} ${yTop - 22} ${72} ${yTop - 40} 100 ${yTop - 40} C${128} ${yTop - 40} ${100 + wT} ${yTop - 22} ${100 + wT} ${yTop} A${wT} ${rT} 0 0 1 ${100 - wT} ${yTop}Z" fill="${top}"/>
      <path d="M${100 - wT} ${yTop} C${100 - wT} ${yTop - 22} ${72} ${yTop - 40} 100 ${yTop - 40} C${128} ${yTop - 40} ${100 + wT} ${yTop - 22} ${100 + wT} ${yTop} A${wT} ${rT} 0 0 1 ${100 - wT} ${yTop}Z" fill="url(#${id}d)"/>
      ${[[78, -22], [96, -32], [116, -26], [132, -14], [66, -10], [104, -16], [88, -12], [122, -6], [74, -2], [140, -2]].map(([x, dy], i) => `<ellipse cx="${x}" cy="${yTop + dy}" rx="${3 + i % 3}" ry="${2 + i % 2}" fill="#fff" opacity="${.35 + (i % 3) * .15}"/>`).join('')}</g>` : '';
    const chamoy = (t.has('chamoy') || pic >= 2) ? `<path d="M42 110 q4 26 0 40 q-3 8 3 6 q5-2 2-12 q-3-18 1-34 M156 110 q-4 30 0 52 q3 8-3 6 q-5-2-2-12 q3-24-1-46 M98 114 q2 14 0 22 q-2 6 3 5 q4-1 1-8 q-2-8 0-19" fill="#B3122B" opacity=".85"/>` : '';
    const yD = lleno && !crema ? yTop - 36 : yTop - 6;
    const leche = t.has('leche') ? `<path d="M64 ${crema ? 74 : yD + 10} q12 -10 22 0 t22 0 t22 0 t20 0" fill="none" stroke="#FFF6DD" stroke-width="5" stroke-linecap="round" opacity=".95"/>` : '';
    const cremaSvg = crema ? `
      <g><ellipse cx="100" cy="98" rx="66" ry="14" fill="#FFF7F0"/>
      <circle cx="62" cy="86" r="18" fill="#FFFDF9"/><circle cx="92" cy="74" r="24" fill="#FFFFFF"/><circle cx="126" cy="80" r="21" fill="#FFF9F2"/><circle cx="150" cy="92" r="14" fill="#FFF7F0"/>
      <path d="M100 50 q10 6 2 14 q-10 6 -2 12" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
      <circle cx="84" cy="66" r="6" fill="#fff" opacity=".9"/><ellipse cx="110" cy="92" rx="40" ry="8" fill="#E8DDD5" opacity=".5"/></g>` : '';
    const paleta = (o.paleta || t.has('paleta')) ? `
      <g transform="rotate(-18 64 70)"><rect x="50" y="${crema ? 6 : 14}" width="30" height="70" rx="14" fill="${o.paleta || '#FFD23F'}"/>
      <rect x="54" y="${crema ? 12 : 20}" width="6" height="50" rx="3" fill="#fff" opacity=".35"/>
      <rect x="61" y="${crema ? 74 : 82}" width="8" height="30" rx="3" fill="#E8C99B"/></g>` : '';
    const gomitas = t.has('gomitas') ? ['#FF2E88', '#B6FF3B', '#FFD23F', '#38BDF8', '#FF7A1A'].map((c, i) =>
      `<g transform="translate(${64 + i * 18} ${(crema ? 62 : yD) + (i % 2) * 6}) rotate(${i * 25 - 30})"><rect x="-6" y="-8" width="12" height="16" rx="6" fill="${c}"/><circle cx="-4" cy="-8" r="3" fill="${c}"/><circle cx="4" cy="-8" r="3" fill="${c}"/></g>`).join('') : '';
    const tajin = (t.has('tajin') || pic >= 1) ? Array.from({ length: 24 }, (_, i) => {
      const a = Math.PI * (i + .5) / 24; return `<circle cx="${(100 + 70 * Math.cos(a)).toFixed(1)}" cy="${(103 + 13 * Math.sin(a) + (i % 3) - 1).toFixed(1)}" r="${1.7 + (i % 2)}" fill="${rimCol}"/>`;
    }).join('') : '';
    const limon = o.licor ? `<g transform="translate(158 90) rotate(20)"><path d="M0 0 a22 22 0 0 1 44 0z" fill="#A3E635"/><path d="M4 0 a18 18 0 0 1 36 0z" fill="#D9F99D"/><path d="M22 0 V-16 M22 0 L9 -11 M22 0 L35 -11" stroke="#A3E635" stroke-width="2"/></g>` : '';
    const fruta = o.fruta ? frutaSVG(o.fruta) : '';
    const cuerpo = 'M30 102 A70 13 0 0 1 170 102 L150 282 A50 9 0 0 1 50 282 Z';
    return `<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" class="vaso3d" aria-hidden="true">
      <defs>
        <clipPath id="${id}c"><path d="${cuerpo}"/></clipPath>
        <linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".16" stop-color="#fff" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity=".06"/>
          <stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
        <radialGradient id="${id}d" cx=".38" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
        <clipPath id="${id}l"><circle cx="100" cy="212" r="22"/></clipPath>
      </defs>
      <g transform="translate(100 290) scale(${s}) translate(-100 -290)">
        <ellipse cx="100" cy="288" rx="58" ry="9" fill="#000" opacity=".35"/>
        <path d="M30 102 A70 13 0 0 1 170 102" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3"/>
        <rect x="114" y="${crema ? 6 : 18}" width="10" height="${lleno && !crema ? 96 : 118}" rx="5" fill="#FF2E88" transform="rotate(14 119 70)"/>
        <rect x="116" y="${crema ? 10 : 22}" width="3" height="${lleno && !crema ? 80 : 100}" rx="2" fill="#fff" opacity=".5" transform="rotate(14 119 70)"/>
        ${paleta}
        <g clip-path="url(#${id}c)">
          <path d="${cuerpo}" fill="rgba(255,255,255,.06)"/>
          ${bandas}${hielo}${burbujas}${chamoy}
          ${superficie}
          <g class="logo-g"><circle cx="100" cy="212" r="25" fill="#0B0B10" stroke="#FF2E88" stroke-width="2.5"/>
            <image href="assets/logo.png" x="78" y="190" width="44" height="44" clip-path="url(#${id}l)" preserveAspectRatio="xMidYMid slice"/></g>
          <rect x="0" y="80" width="200" height="220" fill="url(#${id}s)"/>
          <path class="brillo" d="M50 118 Q46 200 62 272" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".32"/>
          <path d="M152 124 Q150 190 140 262" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".25"/>
        </g>
        <path d="M30 102 L50 282 M170 102 L150 282" stroke="rgba(255,255,255,.4)" stroke-width="2.5"/>
        <path d="M50 282 A50 9 0 0 0 150 282" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2.5"/>
        ${domo}
        <path d="M170 102 A70 13 0 0 1 30 102" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="4"/>
        ${tajin}
        ${cremaSvg}${leche}${gomitas}${limon}
      </g>
      ${fruta}
    </svg>`;
  }
  /* Frutas decorativas al pie del vaso */
  function frutaSVG(f) {
    if (f === 'mango') return `<g transform="translate(150 246)">
      <path d="M8 40 C-6 26 2 4 22 2 C40 0 50 18 44 34 C38 48 20 52 8 40Z" fill="#FFB31A"/><path d="M14 36 C6 26 10 12 22 10" stroke="#FFE08A" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M20 2 q4-8 12-8" stroke="#3FA34D" stroke-width="3" fill="none"/><path d="M30-6 q10-2 12 6 q-8 2-12-6Z" fill="#3FA34D"/>
      <rect x="-14" y="30" width="16" height="16" rx="4" fill="#FF9F1A" transform="rotate(-12 -6 38)"/><rect x="-26" y="40" width="13" height="13" rx="3" fill="#FFB31A" transform="rotate(14 -20 46)"/></g>`;
    if (f === 'fresa') return `<g transform="translate(152 248)">
      <path d="M22 50 C6 40 -4 22 4 10 C10 2 34 2 40 10 C48 22 38 40 22 50Z" fill="#E0244A"/>
      ${[[12, 18], [22, 14], [32, 18], [16, 28], [28, 28], [22, 38]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="#FFE08A"/>`).join('')}
      <path d="M8 8 L14 0 L20 6 L22 -4 L26 6 L32 0 L36 8 Q22 14 8 8Z" fill="#3FA34D"/>
      <path d="M-24 44 C-34 38 -36 26 -30 20 C-26 16 -14 16 -10 20 C-4 26 -8 38 -18 44Z" fill="#FF3B5C" opacity=".95"/><path d="M-30 18 L-24 12 L-20 18 L-16 12 L-10 18Z" fill="#3FA34D"/></g>`;
    if (f === 'limon') return `<g transform="translate(150 250)">
      <circle cx="22" cy="22" r="22" fill="#65A30D"/><circle cx="22" cy="22" r="18" fill="#D9F99D"/>
      ${Array.from({ length: 8 }, (_, i) => `<path d="M22 22 L${22 + 16 * Math.cos(i * .785)} ${22 + 16 * Math.sin(i * .785)} A16 16 0 0 1 ${22 + 16 * Math.cos(i * .785 + .7)} ${22 + 16 * Math.sin(i * .785 + .7)}Z" fill="#BEF264"/>`).join('')}
      <circle cx="22" cy="22" r="3" fill="#F7FEE7"/>
      <path d="M-22 40 a20 20 0 0 1 36 -6 z" fill="#84CC16"/><path d="M-18 38 a16 16 0 0 1 29 -5 z" fill="#ECFCCB"/></g>`;
    if (f === 'mora') return `<g transform="translate(150 256)">
      ${[[10, 20, 11], [28, 14, 12], [26, 32, 11], [44, 26, 10], [-14, 30, 9], [-2, 36, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3B3BB8"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#8EA2FF" opacity=".7"/><path d="M${x - 3} ${y - r + 2} l3 3 l3 -3" stroke="#1E1B4B" stroke-width="1.5" fill="none"/>`).join('')}</g>`;
    if (f === 'tamarindo') return `<g transform="translate(140 262) rotate(-14)">
      <path d="M0 14 C8 0 18 12 26 4 C34 -4 44 8 52 2 C60 -2 66 8 60 18 C52 30 42 20 34 28 C26 36 16 24 8 30 C0 34 -6 24 0 14Z" fill="#8B5A2B"/>
      <path d="M6 16 C16 10 30 18 44 10" stroke="#B07A45" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    return '';
  }
  /* ===== Vaso 3D (js/vaso3d.js): todos los sabores con el mismo vaso realista y su jeringa =====
     slot3d deja el vaso ilustrado mientras carga y lo cambia por la foto 3D cuando está lista */
  const slot3d = (p, extra = {}, cls = '', w = 300, h = 450) =>
    `<span class="v3 ${cls}" data-v3="${esc(JSON.stringify({ id: p.id, w, h, ...extra }))}">${vasoDe(p, { tops: extra.tops || [], fruta: false })}</span>`;
  let hidT = 0;
  function hidratar3D() {
    hidT = 0;
    if (!window.LM3D) return;
    $$('.v3[data-v3]').forEach(el => {
      const d = JSON.parse(el.dataset.v3); el.removeAttribute('data-v3');
      const p = prodById(d.id); if (!p) return;
      const { id, w, h, ...extra } = d;
      LM3D.foto(LM3D.deProducto(p, extra), w, h).then(url => { el.innerHTML = `<img class="vaso-foto" src="${url}" alt="" draggable="false">`; el.classList.add('v3-ok'); });
    });
    $$('.v3live:not(.montado)').forEach(el => {
      const p = prodById(el.dataset.live); if (!p) return;
      el.classList.add('montado'); el.innerHTML = '';
      LM3D.vivo(el, LM3D.deProducto(p, { tops: (el.dataset.tops || '').split(',').filter(Boolean) }), { entrada: true });
    });
  }
  const pedir3D = () => { if (!hidT) hidT = requestAnimationFrame(hidratar3D); };
  addEventListener('lm3d-listo', pedir3D);
  new MutationObserver(pedir3D).observe(document.body, { childList: true, subtree: true });
  let vivoSheet = null;
  const soltarVivo = () => { if (vivoSheet) { vivoSheet.destruir(); vivoSheet = null; } };
  const vasoDe = (p, extra = {}) => vaso({ c1: p.colores[0], c2: p.colores[1], capas: (p.capas || []).map(c => c[1]), crema: p.crema, paleta: p.paleta, picante: p.picante, licor: !!p.conLicor, fruta: p.fruta, ...extra });

  /* ================= Efectos (hielo y estrellas) ================= */
  const fx = $('#fx'), fctx = fx.getContext('2d');
  let parts = [], fxRaf = 0;
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fiesta(x = innerWidth / 2, y = innerHeight / 2, n = 40) {
    if (reducir) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = ['#FF2E88', '#FFD23F', '#B6FF3B', '#38BDF8', '#FF7A1A', '#FFFFFF'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6, vr: Math.random() * .3 - .15, s: 5 + Math.random() * 7, c: cols[i % cols.length], f: i % 3, v: 1 });
    }
    if (!fxRaf) fxRaf = requestAnimationFrame(pasoFx);
  }
  function pasoFx() {
    fctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.v > 0);
    for (const p of parts) {
      p.vy += .35; p.vx *= .98; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.v -= .012;
      fctx.save(); fctx.globalAlpha = Math.max(p.v, 0); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.fillStyle = p.c;
      if (p.f === 0) { fctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s); }
      else if (p.f === 1) { fctx.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? p.s * .45 : p.s; fctx.lineTo(Math.cos(k * Math.PI / 5) * rr, Math.sin(k * Math.PI / 5) * rr); } fctx.fill(); }
      else { fctx.beginPath(); fctx.arc(0, 0, p.s / 2, 0, 7); fctx.fill(); }
      fctx.restore();
    }
    fxRaf = parts.length ? requestAnimationFrame(pasoFx) : 0;
    if (!fxRaf) fctx.clearRect(0, 0, innerWidth, innerHeight);
  }
  const fiestaEn = el => { if (!el) return; const r = el.getBoundingClientRect(); fiesta(r.left + r.width / 2, r.top + r.height / 2); };

  /* ================= Sonidos ================= */
  let actx = null;
  const sonidoOn = () => store.get('sonido', false);
  function tono(notas) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime;
      notas.forEach(([f, d, i]) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0, t0 + i); g.gain.linearRampToValueAtTime(.25, t0 + i + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + i + d);
        o.connect(g).connect(actx.destination); o.start(t0 + i); o.stop(t0 + i + d + .05);
      });
    } catch { }
  }
  const campanaPedido = () => tono([[880, .25, 0], [1175, .25, .14], [1568, .5, .28]]);
  const campanaListo = () => tono([[659, .2, 0], [784, .2, .12], [1047, .6, .24]]);

  /* ================= Datos y sincronización ================= */
  let pedidos = store.get('pedidos', []);
  let carrito = store.get('carrito', []);
  let mesa = ses.get('mesa') || store.get('mesa', null);
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel('lamafia') : null;
  const guardarPedidos = () => { store.set('pedidos', pedidos); canal && canal.postMessage('pedidos'); };
  const recargar = () => {
    const antes = new Set(pedidos.map(p => p.id));
    pedidos = store.get('pedidos', []);
    const nuevos = pedidos.filter(p => !antes.has(p.id));
    if (vista === 'panel') { if (nuevos.length) { nuevos.forEach(p => recienLlegados.add(p.id)); if (sonidoOn()) campanaPedido(); vibrar([60, 40, 60]); toast('Nuevo pedido ' + nuevos[nuevos.length - 1].codigo); } renderPanel(); }
    if (vista === 'pedido') renderSeguimiento();
    actualizarMiPedido();
  };
  let resenas = store.get('resenas', []);
  const guardarResenas = () => { store.set('resenas', resenas); canal && canal.postMessage('resenas'); };
  const recargarResenas = () => {
    const n = resenas.length; resenas = store.get('resenas', []);
    if (vista === 'panel') { if (resenas.length > n) { const r = resenas[resenas.length - 1]; toast('Nueva calificación: ' + '★'.repeat(r.estrellas)); if (sonidoOn()) campanaListo(); } renderPanel(); }
  };
  window.addEventListener('storage', e => { if (e.key === 'lm_pedidos') recargar(); if (e.key === 'lm_resenas') recargarResenas(); });
  canal && (canal.onmessage = e => { if (e.data === 'pedidos') recargar(); if (e.data === 'resenas') recargarResenas(); });
  const miembro = id => EQUIPO.find(m => m.id === id);
  const avatar = (id, size = 34) => { const m = miembro(id); if (!m) return ''; return `<span class="ava" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .45)}px;background:${m.color}">${esc(m.nombre[0])}</span>`; };
  const estrellasTxt = n => `<span class="stars-txt">${'★'.repeat(Math.round(n))}<i>${'★'.repeat(5 - Math.round(n))}</i></span>`;

  const lineaPrecio = it => {
    const p = prodById(it.pid), tam = TAMANOS.find(t => t.id === it.tam);
    const tops = it.tops.reduce((s, id) => s + TOPPINGS.find(t => t.id === id).precio, 0);
    return p.precio + tam.extra + tops + (it.licor && !p.conLicor ? PRECIO_LICOR : 0);
  };
  const detalle = it => {
    const p = prodById(it.pid);
    const d = [it.tam + ' oz'];
    if (it.picante) d.push(['', 'Suave', 'Medio', 'Fuego'][it.picante]);
    it.tops.forEach(id => d.push(TOPPINGS.find(t => t.id === id).nombre));
    if (it.licor) d.push(p.conLicor ? 'Con licor' : '+ Licor');
    return d.join(' · ');
  };
  const totalCarrito = () => carrito.reduce((s, it) => s + lineaPrecio(it) * it.cant, 0);
  let cupon = store.get('cupon', null);
  const descuento = () => {
    if (!cupon || !carrito.length) return 0;
    const sub = totalCarrito();
    if (cupon.tipo === 'pct') return Math.round(sub * cupon.valor / 100 / 100) * 100;
    if (cupon.tipo === 'valor') return Math.min(cupon.valor, sub);
    if (cupon.tipo === 'topping') return carrito.some(it => it.tops.includes(cupon.id)) ? TOPPINGS.find(t => t.id === cupon.id).precio : 0;
    if (cupon.tipo === 'gratis') return Math.max(...carrito.map(lineaPrecio));
    return 0;
  };
  const totalFinal = () => totalCarrito() - descuento();
  const ponerCupon = c => { cupon = c; store.set('cupon', c); pintarCupon(); pintarCarritoBar(); };
  const guardarCarrito = () => { store.set('carrito', carrito); pintarCarritoBar(); };

  /* ================= Navegación ================= */
  let vista = 'menu';
  const PANEL = ['barra', 'pedidos', 'reportes', 'inventario', 'opiniones'];
  const PERSONAL = [...PANEL, 'mesas'];
  const esPersonal = () => store.get('personal', false);
  function ir() {
    let h = (location.hash || '#menu').slice(1);
    const m = h.match(/^mesa-(\d{1,3})$/);
    if (m) { mesa = m[1]; ses.set('mesa', mesa); store.set('mesa', mesa); history.replaceState(null, '', location.pathname + location.search + '#menu'); h = 'menu'; toast('Bienvenido a la mesa ' + mesa); }
    if (!['menu', 'pedido', 'mesas', ...PANEL].includes(h)) h = 'menu';
    if (PERSONAL.includes(h) && !esPersonal()) { const destino = h; history.replaceState(null, '', location.pathname + location.search + '#menu'); h = 'menu'; setTimeout(() => abrirPIN(destino), 250); }
    if (PANEL.includes(h)) { sub = SUBS[h]; h = 'panel'; }
    vista = h;
    document.body.classList.toggle('modo-panel', h === 'panel' || h === 'mesas');
    $$('.view').forEach(v => v.hidden = v.dataset.view !== h);
    window.scrollTo(0, 0);
    $('#carritoBar').hidden = h !== 'menu' || !carrito.length;
    if (h === 'menu') renderMenu();
    if (h === 'pedido') renderSeguimiento();
    if (h === 'panel') renderPanel();
    if (h === 'mesas') renderMesas();
  }
  window.addEventListener('hashchange', ir);

  /* ================= Hoja modal ================= */
  const sheet = $('#sheet'), backdrop = $('#backdrop');
  function abrirSheet(html) {
    soltarVivo();
    sheet.onclick = sheet.oninput = sheet.onchange = null;
    $('#sheetBody').innerHTML = html;
    sheet.hidden = backdrop.hidden = false; sheet.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }
  const cerrarSheet = () => { soltarVivo(); sheet.hidden = backdrop.hidden = true; document.body.style.overflow = ''; };
  backdrop.addEventListener('click', cerrarSheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) cerrarSheet(); });

  /* ================= MENÚ ================= */
  let cat = 'todos';
  $('#dir').textContent = NEGOCIO.direccion + ', ' + NEGOCIO.ciudad;
  $('#ig').href = NEGOCIO.instagram;

  function renderMenu() {
    $('#mesaTxt').innerHTML = mesa ? `Estás en la <span style="color:var(--oro);font-weight:800">mesa ${esc(mesa)}</span>` : 'Pide y recoge en la barra';
    const pic = prodById('picante'), nav = prodById('navidena');
    const ING = n => `<img class="ing3d" src="../img/ing/${n}.webp" alt="" draggable="false">`;
    const flotan = lista => `<div class="hero-ing" aria-hidden="true">${lista.map((n, i) => `<span class="hi hi${i}">${ING(n)}</span>`).join('')}</div>`;
    if (!$('#hero').dataset.ok) { $('#hero').dataset.ok = 1; $('#hero').innerHTML = `
      <div class="hero">
        <div>
          <p class="hero-k">Para los amantes del</p>
          <h1>PICANTE</h1>
          <p>${esc(pic.desc)}</p>
          <span class="precio-burst">${fmt(pic.precio)}</span>
          <button class="cta" data-p="${pic.id}">Lo quiero</button>
        </div>
        <div class="hero-cup h3d">${flotan(['mango-cubos', 'chile', 'limon-verde', 'chilito1'])}<div class="giro3d v3live" data-live="${pic.id}" data-tops="tajin,chamoy">${vasoDe(pic, { tops: ['tajin', 'chamoy'], fruta: false })}</div></div>
      </div>
      <div class="hero h-navidad">
        <div>
          <p class="hero-k">Solo en diciembre</p>
          <h1>NAVIDEÑA</h1>
          <p>${esc(nav.desc)}</p>
          <span class="precio-burst">${fmt(nav.precio)}</span>
          <button class="cta" data-p="${nav.id}">¡La quiero!</button>
        </div>
        <div class="hero-cup h3d">${flotan(['baston', 'fresa', 'paleta-corazon', 'fresa-cortada'])}<div class="giro3d v3live" data-live="${nav.id}">${vasoDe(nav, { fruta: false })}</div></div>
      </div>
      <div class="hero h-ruleta">
        <div>
          <p class="hero-k">Una jugada al día</p>
          <h1>LA RULETA</h1>
          <p>Gira y gana descuentos o toppings gratis para tu encargo.</p>
          <button class="cta" data-a="ruleta">Girar ahora</button>
        </div>
        <div class="hero-cup"><div class="mini-ruleta">${ruletaSVG()}</div></div>
      </div>`;
    $('#dots').innerHTML = [0, 1, 2].map(i => `<button aria-label="Ir a la promoción ${i + 1}" data-dot="${i}"></button>`).join('');
    iniciarCarrusel(); }
    pintarFamilia(); pintarCupon(); pintarEscena();
    $('#chips').innerHTML = CATEGORIAS.map(c => `<button class="chip" data-c="${c.id}" aria-pressed="${c.id === cat}">${esc(c.nombre)}</button>`).join('');
    const lista = PRODUCTOS.filter(p => cat === 'todos' || p.cat === cat);
    $('#grid').innerHTML = lista.map(p => `
      <button class="pos-card cli" data-p="${p.id}" style="--c1:${p.colores[0]};--c2:${p.colores[1]}">
        ${p.real ? '<span class="mas-vendido ig">De su Instagram</span>' : p.conLicor ? '<span class="mas-vendido mayor">+18</span>' : ''}
        <div class="pc-img"><span class="pc-sombra"></span>${slot3d(p, { tops: p.picante ? ['tajin'] : [] })}</div>
        <div class="pc-pie"><div><b>${esc(p.nombre)}</b>
          ${p.capas ? `<span class="capas-mini">${p.capas.map(c => `<i style="background:${c[1]}" title="${esc(c[0])}"></i>`).join('')}<em>${esc(p.capas.map(c => c[0]).filter((x, i, a) => a.indexOf(x) === i).join(' · '))}</em></span>` : ''}
          <small class="lleva-mini">${esc((p.lleva || []).join(', '))} ${chiles(p.picante)}</small><span>${fmt(p.precio)}</span></div><span class="pc-add">${ico.mas}</span></div>
      </button>`).join('');
    pintarCarritoBar();
    actualizarMiPedido();
  }
  $('#chips').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { cat = b.dataset.c; renderMenu(); } });
  $('[data-view=menu]').addEventListener('click', e => {
    const b = e.target.closest('[data-p]');
    if (b) {
      if (b.classList.contains('cli') && ultimoPuntero !== 'mouse' && !reducir) {
        b.classList.add('girar'); vibrar(10);
        setTimeout(() => { b.classList.remove('girar'); abrirProducto(prodById(b.dataset.p)); }, 650);
        return;
      }
      return abrirProducto(prodById(b.dataset.p));
    }
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'ruleta') abrirRuleta();
    if (a === 'familia') abrirFamilia();
    if (a === 'quitarCupon') { ponerCupon(null); toast('Premio quitado'); }
    const d = e.target.closest('[data-dot]'); if (d) irSlide(+d.dataset.dot, true);
  });

  /* ---------- Efecto 3D de las tarjetas ---------- */
  let ultimoPuntero = 'mouse';
  addEventListener('pointerdown', e => ultimoPuntero = e.pointerType, { passive: true, capture: true });
  const gridEl = $('#grid');
  gridEl.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reducir) return;
    const c = e.target.closest('.pos-card.cli'); if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.setProperty('--rx', (-y * 16).toFixed(1) + 'deg');
    c.style.setProperty('--ry', (x * 18).toFixed(1) + 'deg');
    c.style.setProperty('--gx', (x * 100 + 50).toFixed(0) + '%');
    c.style.setProperty('--gy', (y * 100 + 50).toFixed(0) + '%');
  });
  gridEl.addEventListener('pointerout', e => {
    const c = e.target.closest('.pos-card.cli');
    if (c && !c.contains(e.relatedTarget)) ['--rx', '--ry', '--gx', '--gy'].forEach(v => c.style.removeProperty(v));
  });

  /* ---------- Salpicadura detrás del vaso del destacado ---------- */
  function salpicon(c1, c2, deco) {
    const gotas = Array.from({ length: 9 }, (_, i) => {
      const a = i / 9 * Math.PI * 2, r = 118 + (i % 3) * 14;
      return `<circle cx="${160 + Math.cos(a) * r}" cy="${160 + Math.sin(a) * r * .8}" r="${4 + (i % 3) * 3}" fill="${i % 2 ? c1 : c2}" style="--d:${i * .25}s"/>`;
    }).join('');
    const dec = deco === 'chile'
      ? `<g class="deco d1" transform="translate(26 210) rotate(-30)"><path d="M0 0 C10 -6 40 -4 70 18 C80 26 70 34 60 28 C40 16 20 10 4 10Z" fill="#E11D2E"/><path d="M0 0 C-6 -4 -10 -12 -6 -18" stroke="#3FA34D" stroke-width="5" fill="none" stroke-linecap="round"/></g>
         <g class="deco d2" transform="translate(250 228) rotate(20)"><path d="M0 0 C10 -6 36 -4 60 16 C68 24 60 30 52 24 C36 14 18 10 4 10Z" fill="#FF3B30"/><path d="M0 0 C-6 -4 -9 -11 -5 -16" stroke="#3FA34D" stroke-width="5" fill="none" stroke-linecap="round"/></g>
         <g class="deco d3"><rect x="232" y="64" width="22" height="22" rx="5" fill="#FFB31A" transform="rotate(18 243 75)"/><rect x="60" y="78" width="18" height="18" rx="4" fill="#FFC94D" transform="rotate(-14 69 87)"/></g>`
      : `<g class="deco d1" transform="translate(40 220)"><path d="M22 50 C6 40 -4 22 4 10 C10 2 34 2 40 10 C48 22 38 40 22 50Z" fill="#E0244A"/><path d="M8 8 L14 0 L20 6 L22 -4 L26 6 L32 0 L36 8 Q22 14 8 8Z" fill="#3FA34D"/></g>
         <g class="deco d2" transform="translate(238 70) scale(.8)"><path d="M22 50 C6 40 -4 22 4 10 C10 2 34 2 40 10 C48 22 38 40 22 50Z" fill="#FF3B5C"/><path d="M8 8 L14 0 L20 6 L22 -4 L26 6 L32 0 L36 8 Q22 14 8 8Z" fill="#3FA34D"/></g>`;
    return `<svg class="salpicon" viewBox="0 0 320 320" aria-hidden="true">
      <defs><radialGradient id="sp${c1.slice(1)}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c2}" stop-opacity=".9"/><stop offset=".6" stop-color="${c1}" stop-opacity=".75"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient></defs>
      <path class="blob" d="M160 40 C210 30 250 70 262 110 C290 120 300 170 270 196 C280 240 236 280 190 266 C160 296 110 288 92 256 C50 262 26 220 44 186 C14 160 26 110 66 104 C70 64 116 34 160 40Z" fill="url(#sp${c1.slice(1)})"/>
      <g class="gotas">${gotas}</g>${dec}</svg>`;
  }

  /* ---------- Escena de fondo: vasos gigantes, hielo, fruta y hojas ---------- */
  function hieloSVG() {
    return `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E6F7FF" stop-opacity=".9"/><stop offset="1" stop-color="#7FC8FF" stop-opacity=".35"/></linearGradient></defs>
      <rect x="6" y="6" width="48" height="48" rx="12" fill="url(#hg)" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
      <path d="M14 18 Q16 12 24 12" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9"/><rect x="34" y="34" width="10" height="10" rx="3" fill="#fff" opacity=".35"/></svg>`;
  }
  const hojaSVG = () => `<svg viewBox="0 0 200 120" aria-hidden="true"><path d="M4 110 C60 60 120 30 196 14" stroke="#1F7A3A" stroke-width="4" fill="none"/>
    ${Array.from({ length: 9 }, (_, i) => { const x = 20 + i * 20, y = 98 - i * 9.5; return `<path d="M${x} ${y} q ${10 + i} ${-34 + i * 1.5} ${26 + i} ${-38 + i * 2} q -6 ${18} -26 ${38 - i * 2}Z" fill="${i % 2 ? '#2E9D4F' : '#3FB760'}"/><path d="M${x} ${y} q 8 ${26 - i} ${24 + i} ${30 - i}" fill="${i % 2 ? '#24803F' : '#2E9D4F'}"/>`; }).join('')}</svg>`;
  function pintarEscena() {
    const el = $('#escena'); if (!el || el.dataset.ok) return;
    el.dataset.ok = 1;
    /* Vasos reales a los lados y fruta de verdad flotando a distintas profundidades (sigue al mouse) */
    el.innerHTML = `
      <div class="lado izq"><div class="gigante">${slot3d(prodById('dracula'), {}, '', 600, 900)}</div></div>
      <div class="lado der"><div class="gigante">${slot3d(prodById('blue'), {}, '', 600, 900)}</div></div>
      ${[['fresa', 'p1'], ['limon', 'p2'], ['gomita1', 'p3'], ['mango', 'p4'], ['gomita5', 'p5'], ['moras', 'p6']].map(([n, c]) => `<div class="pieza ${c}"><img src="../img/ing/${n}.webp" alt="" draggable="false"></div>`).join('')}
      ${Array.from({ length: 14 }, (_, i) => `<i class="gota-f" style="--x:${(i * 53) % 100}%;--d:${(i * .7) % 6}s;--c:${['#FF2E88', '#38BDF8', '#FFD23F', '#B6FF3B'][i % 4]}"></i>`).join('')}`;
  }

  /* Carrusel del destacado */
  let slideT = null, slideTocado = false;
  function irSlide(i, manual) {
    const sl = $('#hero'); if (!sl) return;
    if (manual) slideTocado = true;
    sl.scrollTo({ left: sl.clientWidth * i, behavior: reducir ? 'auto' : 'smooth' });
  }
  function iniciarCarrusel() {
    const sl = $('#hero');
    const marcar = () => { const i = Math.round(sl.scrollLeft / Math.max(1, sl.clientWidth)); $$('#dots button').forEach((b, k) => b.setAttribute('aria-current', k === i)); };
    sl.onscroll = marcar; marcar();
    sl.onpointerdown = () => slideTocado = true;
    clearInterval(slideT);
    if (!reducir) slideT = setInterval(() => {
      if (vista !== 'menu' || slideTocado || !sheet.hidden) return;
      const i = Math.round(sl.scrollLeft / sl.clientWidth);
      irSlide((i + 1) % 3);
    }, 5000);
  }

  /* Tarjeta de la Familia y premio activo */
  function pintarFamilia() {
    const n = store.get('sellos', 0);
    $('#familia').innerHTML = `
      <div class="fam-txt"><b>Tarjeta de la Familia</b><span>${n ? `Llevas ${n} de ${SELLOS_PREMIO} sellos` : `Junta ${SELLOS_PREMIO} sellos y te regalamos uno`}</span></div>
      <div class="fam-sellos">${Array.from({ length: SELLOS_PREMIO }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
  }
  function pintarCupon() {
    const el = $('#cuponBar'); if (!el) return;
    el.hidden = !cupon;
    if (cupon) el.innerHTML = `<span class="cup-ico">★</span><span class="cup-t"><b>${esc(cupon.nombre)}</b><small>${cupon.tipo === 'topping' ? 'Agrega ' + esc(TOPPINGS.find(t => t.id === cupon.id).nombre.toLowerCase()) + ' a un granizado y sale gratis' : 'Se aplica a tu próximo encargo'}</small></span><button class="cup-x" data-a="quitarCupon" aria-label="Quitar premio">${ico.x}</button>`;
  }

  /* ================= RULETA ================= */
  function ruletaSVG(rot = 0) {
    const n = RULETA.length, seg = 360 / n, r = 140, c = 150;
    const pt = a => [c + r * Math.cos(a * Math.PI / 180), c + r * Math.sin(a * Math.PI / 180)];
    return `<svg viewBox="0 0 300 300" class="rueda-svg"><g class="rueda" style="transform:rotate(${rot}deg)">
      ${RULETA.map((p, i) => {
        const a0 = i * seg - seg / 2 - 90, a1 = a0 + seg, [x0, y0] = pt(a0), [x1, y1] = pt(a1);
        const claro = ['#B6FF3B', '#FFD23F', '#38BDF8'].includes(p.color);
        const pal = p.nombre.split(' ');
        const l1 = pal.length > 1 ? pal.slice(0, Math.ceil(pal.length / 2)).join(' ') : p.nombre, l2 = pal.length > 1 ? pal.slice(Math.ceil(pal.length / 2)).join(' ') : '';
        return `<path d="M${c} ${c} L${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}Z" fill="${p.color}" stroke="#0B0B10" stroke-width="2"/>
          <g transform="rotate(${i * seg} ${c} ${c})"><text x="${c}" y="${l2 ? 46 : 52}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="15" fill="${claro ? '#111' : '#fff'}">${esc(l1)}${l2 ? `<tspan x="${c}" dy="17">${esc(l2)}</tspan>` : ''}</text></g>`;
      }).join('')}
      <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#FF2E88" stroke-width="6"/>
      ${Array.from({ length: n }, (_, i) => { const [x, y] = pt(i * seg - seg / 2 - 90); return `<circle cx="${x}" cy="${y}" r="5" fill="#FFD23F"/>`; }).join('')}
      </g>
      <circle cx="${c}" cy="${c}" r="34" fill="#0B0B10" stroke="#FF2E88" stroke-width="4"/>
      <image href="assets/logo.png" x="${c - 30}" y="${c - 30}" width="60" height="60"/>
      <path d="M${c - 14} 0 L${c + 14} 0 L${c} 30Z" fill="#FFD23F" stroke="#0B0B10" stroke-width="3"/>
    </svg>`;
  }
  let giroActual = 0;
  const hoyKey = () => new Date().toISOString().slice(0, 10);
  function abrirRuleta() {
    const jugada = store.get('ruleta', null) === hoyKey();
    abrirSheet(`
      <div class="sh-head"><h2>La Ruleta de la Mafia</h2><button class="x" data-a="cerrar" aria-label="Cerrar">${ico.x}</button></div>
      <p class="desc">${jugada ? 'Ya jugaste hoy. Vuelve mañana por otra oportunidad.' : 'Tienes una jugada hoy. ¡Que la suerte esté con la familia!'}</p>
      <div class="ruleta-box"><div id="rueda">${ruletaSVG(giroActual)}</div></div>
      <p class="ruleta-res" id="ruletaRes">${jugada && cupon ? 'Tu premio: <b>' + esc(cupon.nombre) + '</b>' : ''}</p>
      <button class="cta full" data-a="girar" ${jugada ? 'disabled' : ''}><span>${jugada ? 'Vuelve mañana' : 'Girar la ruleta'}</span><span>↻</span></button>`);
    sheet.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'cerrar') return cerrarSheet();
      if (a !== 'girar' || store.get('ruleta', null) === hoyKey()) return;
      store.set('ruleta', hoyKey());
      const btn = e.target.closest('[data-a]'); btn.disabled = true; btn.firstElementChild.textContent = 'Girando…';
      const total = RULETA.reduce((s, p) => s + p.peso, 0);
      let x = Math.random() * total, k = 0;
      while (x > RULETA[k].peso) { x -= RULETA[k].peso; k++; }
      const seg = 360 / RULETA.length;
      const base = giroActual - (giroActual % 360);
      giroActual = base + 360 * 6 - k * seg + (Math.random() - .5) * seg * .6;
      const g = $('.rueda', sheet);
      g.style.transition = reducir ? 'none' : 'transform 5s cubic-bezier(.12,.8,.12,1)';
      requestAnimationFrame(() => g.style.transform = `rotate(${giroActual}deg)`);
      let tic = 0; const tics = setInterval(() => { tic++; vibrar(4); if (tic > 26) clearInterval(tics); }, 120 + tic * 6);
      setTimeout(() => {
        const p = RULETA[k];
        if (p.tipo === 'nada') { $('#ruletaRes').innerHTML = `<b>${esc(p.nombre)}</b> · mañana vuelves a jugar`; btn.firstElementChild.textContent = 'Vuelve mañana'; vibrar(60); return; }
        ponerCupon({ ...p, fecha: hoyKey() });
        $('#ruletaRes').innerHTML = `¡Ganaste <b>${esc(p.nombre)}</b>! Ya quedó en tu encargo.`;
        btn.firstElementChild.textContent = '¡Premio guardado!';
        campanaListo(); vibrar([80, 60, 80]); fiestaEn($('#rueda'));
      }, reducir ? 200 : 5200);
    };
  }

  /* ================= TARJETA DE LA FAMILIA ================= */
  function abrirFamilia() {
    const n = store.get('sellos', 0);
    abrirSheet(`
      <div class="sh-head"><h2>Tarjeta de la Familia</h2><button class="x" data-a="cerrar" aria-label="Cerrar">${ico.x}</button></div>
      <div class="carnet">
        <div class="carnet-top"><img src="assets/logo.png" alt=""><div><b>${esc(store.get('nombre', '') || 'Miembro de la familia')}</b><span>La Mafia Granizados · ${esc(NEGOCIO.ciudad)}</span></div></div>
        <div class="carnet-sellos">${Array.from({ length: SELLOS_PREMIO }, (_, i) => `<span class="sello ${i < n ? 'on' : ''}" style="--d:${i * 70}ms">${i < n ? '<img src="assets/logo.png" alt="">' : i + 1}</span>`).join('')}</div>
        <p class="carnet-pie">${n >= SELLOS_PREMIO - 1 ? '¡Con tu próximo granizado completas la tarjeta!' : `Te faltan ${SELLOS_PREMIO - n} granizados para uno gratis`}</p>
      </div>
      <p class="demo-n">Cada granizado que pidas por la app suma un sello en este celular.</p>`);
    sheet.onclick = e => { if (e.target.closest('[data-a=cerrar]')) cerrarSheet(); };
  }

  function pintarCarritoBar() {
    const n = carrito.reduce((s, i) => s + i.cant, 0);
    const bar = $('#carritoBar');
    bar.hidden = vista !== 'menu' || !n;
    $('#cbN').textContent = n;
    $('#cbP').textContent = fmt(totalFinal());
  }
  $('#carritoBar').addEventListener('click', abrirCarrito);

  /* ================= PERSONALIZADOR ================= */
  function abrirProducto(p, idx = null, pos = false) {
    const lista = pos ? venta : carrito;
    const base = idx != null ? lista[idx] : null;
    const st = base ? { ...base, tops: [...base.tops] } : { pid: p.id, tam: 16, tops: [], picante: p.picante, licor: !!p.conLicor, cant: 1, nota: '', edad: !!p.conLicor && false };
    let edadOk = !!(base && base.licor);
    const params3d = () => LM3D.deProducto(p, { tops: st.tops, picante: st.picante, licor: st.licor, escala: TAMANOS.find(t => t.id === st.tam).escala });
    const preview = () => window.LM3D ? '' : vasoDe(p, { tops: st.tops, picante: st.picante, licor: st.licor, escala: TAMANOS.find(t => t.id === st.tam).escala, crema: p.crema, animar: true });
    const precio = () => lineaPrecio(st) * st.cant;
    abrirSheet(`
      <div class="sh-head"><h2>${esc(p.nombre)}</h2><button class="x" data-a="cerrar" aria-label="Cerrar">${ico.x}</button></div>
      <div class="prev" style="--glow:${p.colores[0]}"><span class="anillo"></span><div id="prevCup" style="height:92%;display:grid;place-items:center">${preview()}</div></div>
      <p class="desc">${esc(p.desc)}</p>
      ${p.capas ? `<p class="lbl">Capas de sabor</p>
      <div class="capas">${p.capas.map((c, i) => `<div class="capa" style="--cc:${c[1]};--d:${i * 90}ms"><i></i><span>${esc(c[0])}</span></div>`).join('')}</div>` : ''}
      ${p.lleva ? `<p class="lbl">Lo que lleva</p>
      <ul class="lleva">${p.lleva.map(x => `<li>${ico.check}${esc(x)}</li>`).join('')}</ul>` : ''}

      <p class="lbl">Tamaño <em id="tamTxt"></em></p>
      <div class="tams">${TAMANOS.map(t => `
        <button class="tam" data-t="${t.id}" aria-pressed="${st.tam === t.id}">
          <span class="tam-cup">${vaso({ c1: p.colores[0], c2: p.colores[1] }).replace('<svg ', `<svg style="height:${Math.round(46 * t.escala)}px" `)}</span>
          <b>${t.nombre}</b><span>${t.extra ? (t.extra > 0 ? '+' : '−') + fmt(Math.abs(t.extra)) : 'Base'}</span></button>`).join('')}</div>

      <p class="lbl">Nivel de picante</p>
      <div class="picante">${['Sin', 'Suave', 'Medio', 'Fuego'].map((n, i) => `
        <button class="pic" data-pi="${i}" aria-pressed="${st.picante === i}">${i ? chiles(i) : '<span style="height:15px;display:block;opacity:.5">—</span>'}${n}</button>`).join('')}</div>

      <p class="lbl">Ponle lo tuyo <em>opcional</em></p>
      <div class="tops">${TOPPINGS.map(t => `<button class="top-t" data-tp="${t.id}" aria-pressed="${st.tops.includes(t.id)}">${esc(t.nombre)} <small>+${fmt(t.precio)}</small></button>`).join('')}</div>

      ${p.licorOk ? `
      <p class="lbl">Licor</p>
      <div class="sw-row"><div><b>${p.conLicor ? 'Este granizado lleva licor' : 'Agregar shot de licor'}</b><span>${p.conLicor ? 'Incluido en el precio' : '+' + fmt(PRECIO_LICOR) + ' · Pídelo con o sin licor'}</span></div>
        <input type="checkbox" class="switch" id="swLicor" ${st.licor ? 'checked' : ''} ${p.conLicor ? 'disabled' : ''}></div>
      <label class="edad" id="edadRow" ${st.licor ? '' : 'hidden'}><input type="checkbox" id="chkEdad" ${edadOk ? 'checked' : ''}> Confirmo que soy mayor de 18 años. La venta de licor a menores está prohibida.</label>` : ''}

      <p class="lbl">Instrucciones</p>
      <textarea class="nota" id="nota" rows="2" placeholder="Ej: poquito hielo, sin pitillo">${esc(st.nota)}</textarea>

      <div class="pie-add">
        <div class="cant"><button data-q="-1" aria-label="Menos">−</button><b id="qn">${st.cant}</b><button data-q="1" aria-label="Más">+</button></div>
        <button class="cta full" data-a="add" style="flex:1"><span>${base ? 'Actualizar' : 'Agregar'}</span><span id="addP">${fmt(precio())}</span></button>
      </div>`);

    if (window.LM3D) { $('#prevCup').classList.add('prev3d'); vivoSheet = LM3D.vivo($('#prevCup'), params3d(), { entrada: true }); }
    const refrescar = (cupAnim = true) => {
      if (vivoSheet) { vivoSheet.actualizar(params3d()); if (cupAnim) vivoSheet.girar(); }
      else $('#prevCup').innerHTML = preview();
      if (!vivoSheet && cupAnim && !reducir) { const v = $('#prevCup svg'); v.classList.add('spin'); v.animate([{ transform: 'perspective(600px) rotateY(-22deg) scale(.94)' }, { transform: 'perspective(600px) rotateY(18deg) scale(1.03)' }, { transform: 'perspective(600px) rotateY(0) scale(1)' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
      $('#addP').textContent = fmt(precio());
      $('#qn').textContent = st.cant;
      $('#tamTxt').textContent = TAMANOS.find(t => t.id === st.tam).nombre;
      const add = $('[data-a=add]');
      add.disabled = st.licor && !edadOk;
    };
    refrescar(false);

    sheet.onclick = e => {
      const el = e.target.closest('[data-t],[data-pi],[data-tp],[data-q],[data-a]');
      if (!el) return;
      vibrar(6);
      if (el.dataset.a === 'cerrar') return cerrarSheet();
      if (el.dataset.t) { st.tam = +el.dataset.t; $$('.tam', sheet).forEach(b => b.setAttribute('aria-pressed', b === el)); }
      if (el.dataset.pi) { st.picante = +el.dataset.pi; $$('.pic', sheet).forEach(b => b.setAttribute('aria-pressed', b === el)); }
      if (el.dataset.tp) {
        const id = el.dataset.tp, on = !st.tops.includes(id);
        st.tops = on ? [...st.tops, id] : st.tops.filter(x => x !== id);
        el.setAttribute('aria-pressed', on);
      }
      if (el.dataset.q) { st.cant = Math.max(1, Math.min(20, st.cant + +el.dataset.q)); refrescar(false); return; }
      if (el.dataset.a === 'add') {
        if (st.licor && !edadOk) return toast('Confirma que eres mayor de edad');
        st.nota = $('#nota').value.trim();
        const item = { pid: st.pid, tam: st.tam, tops: st.tops, picante: st.picante, licor: st.licor, cant: st.cant, nota: st.nota };
        if (base) lista[idx] = item; else lista.push(item);
        if (pos) { cerrarSheet(); renderVenta(); toast('Agregado a la venta'); vibrar(15); return; }
        guardarCarrito();
        const r = el.getBoundingClientRect();
        cerrarSheet();
        fiesta(r.left + r.width / 2, r.top, 28);
        const bar = $('#carritoBar'); bar.classList.remove('rebote'); void bar.offsetWidth; bar.classList.add('rebote');
        toast(base ? 'Encargo actualizado' : 'Agregado a tu encargo');
        vibrar(20);
        if (base) abrirCarrito();
        return;
      }
      refrescar();
    };
    sheet.onchange = e => {
      if (e.target.id === 'swLicor') { st.licor = e.target.checked; $('#edadRow').hidden = !st.licor; refrescar(); }
      if (e.target.id === 'chkEdad') { edadOk = e.target.checked; refrescar(false); }
    };
  }

  /* ================= CARRITO ================= */
  let pago = 'efectivo';
  function abrirCarrito() {
    const tipoInicial = mesa ? 'mesa' : 'llevar';
    let tipo = ses.get('tipo') || tipoInicial;
    if (tipo === 'mesa' && !mesa) tipo = 'llevar';
    const pintar = () => {
      if (!carrito.length) {
        $('#cuerpoCarrito').innerHTML = `<div class="vacio">${vaso({ c1: '#333', c2: '#222', nivel: .05 })}<p>Tu encargo está vacío.</p><button class="cta" data-a="cerrar">Ver el menú</button></div>`;
        $('#pieCarrito').hidden = true; return;
      }
      $('#pieCarrito').hidden = false;
      $('#cuerpoCarrito').innerHTML = carrito.map((it, i) => {
        const p = prodById(it.pid);
        return `<div class="item">
          <button class="item-img" data-edit="${i}" style="border:0;background:none;padding:0" aria-label="Editar">${slot3d(p, { tops: it.tops, picante: it.picante, licor: it.licor }, "", 200, 300)}</button>
          <div class="item-i"><b>${esc(p.nombre)}</b><span>${esc(detalle(it))}</span>${it.nota ? `<span>“${esc(it.nota)}”</span>` : ''}</div>
          <div class="item-p">${fmt(lineaPrecio(it) * it.cant)}
            <div class="cant"><button data-iq="${i}" data-d="-1" aria-label="Menos">−</button><b>${it.cant}</b><button data-iq="${i}" data-d="1" aria-label="Más">+</button></div></div>
        </div>`;
      }).join('');
      const d = descuento();
      $('#subC').innerHTML = cupon ? `<div class="tot sub"><span>Subtotal</span><span>${fmt(totalCarrito())}</span></div>
        <div class="tot sub premio"><span>★ ${esc(cupon.nombre)}</span><span>${d ? '−' + fmt(d) : cupon.tipo === 'topping' ? 'Agrega ' + esc(TOPPINGS.find(t => t.id === cupon.id).nombre.toLowerCase()) : ''}</span></div>` : '';
      $('#totalC').textContent = fmt(totalFinal());
      $$('[data-tipo]', sheet).forEach(b => b.setAttribute('aria-pressed', b.dataset.tipo === tipo));
      $$('[data-pago]', sheet).forEach(b => b.setAttribute('aria-pressed', b.dataset.pago === pago));
    };
    abrirSheet(`
      <div class="sh-head"><h2>Tu encargo</h2><button class="x" data-a="cerrar" aria-label="Cerrar">${ico.x}</button></div>
      <div id="cuerpoCarrito"></div>
      <div id="pieCarrito">
        <p class="lbl">¿Dónde lo recibes?</p>
        <div class="seg">
          ${mesa ? `<button data-tipo="mesa">En la mesa ${esc(mesa)}</button>` : ''}
          <button data-tipo="llevar">Recojo en la barra</button>
        </div>
        <p class="lbl">Tu nombre</p>
        <input class="campo" id="nombreCli" placeholder="Para llamarte cuando esté listo" value="${esc(store.get('nombre', ''))}" autocomplete="given-name" maxlength="30">
        <p class="lbl">Forma de pago</p>
        <div class="seg">${PAGOS.map(p => `<button data-pago="${p.id}">${esc(p.nombre)}</button>`).join('')}</div>
        <div id="subC"></div>
        <div class="tot"><span>Total</span><b id="totalC"></b></div>
        <button class="cta full" data-a="pedir"><span>Hacer el encargo</span><span>→</span></button>
        <p class="demo-n">Pagas al recibir. Toca un vaso para cambiarlo.</p>
      </div>`);
    pintar();
    sheet.onclick = e => {
      const t = e.target.closest('[data-a],[data-iq],[data-tipo],[data-pago],[data-edit]');
      if (!t) return;
      if (t.dataset.a === 'cerrar') return cerrarSheet();
      if (t.dataset.edit) { const i = +t.dataset.edit; return abrirProducto(prodById(carrito[i].pid), i); }
      if (t.dataset.iq) {
        const i = +t.dataset.iq; carrito[i].cant += +t.dataset.d;
        if (carrito[i].cant <= 0) carrito.splice(i, 1);
        guardarCarrito(); vibrar(6); return pintar();
      }
      if (t.dataset.tipo) { tipo = t.dataset.tipo; ses.set('tipo', tipo); return pintar(); }
      if (t.dataset.pago) { pago = t.dataset.pago; return pintar(); }
      if (t.dataset.a === 'pedir') {
        const nombre = $('#nombreCli').value.trim();
        if (!nombre) { $('#nombreCli').focus(); return toast('Escribe tu nombre'); }
        store.set('nombre', nombre);
        crearPedido(nombre, tipo);
      }
    };
  }

  function crearPedido(nombre, tipo) {
    const usados = new Set(pedidos.map(p => p.codigo));
    let codigo;
    do codigo = 'LM-' + (100 + Math.floor(Math.random() * 900)); while (usados.has(codigo));
    const p = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), codigo, nombre,
      mesa: tipo === 'mesa' ? mesa : null, origen: 'qr', pago, items: carrito.map(it => ({ ...it, precio: lineaPrecio(it) })),
      subtotal: totalCarrito(), descuento: descuento(), premio: descuento() ? cupon.nombre : null,
      total: totalFinal(), estado: 'nuevo', t: Date.now(), tEstado: Date.now()
    };
    if (p.descuento) ponerCupon(null);
    const nuevos = carrito.reduce((s, it) => s + it.cant, 0);
    let sellos = store.get('sellos', 0) + nuevos;
    p.sellos = nuevos;
    if (sellos >= SELLOS_PREMIO) { sellos -= SELLOS_PREMIO; ponerCupon({ nombre: 'Granizado gratis', tipo: 'gratis' }); p.ganoGratis = true; }
    store.set('sellos', sellos);
    pedidos.push(p); guardarPedidos(); descontar(p.items);
    store.set('mio', p.id);
    carrito = []; guardarCarrito();
    cerrarSheet();
    location.hash = 'pedido';
    setTimeout(() => fiesta(innerWidth / 2, innerHeight / 3, 70), 250);
    vibrar([30, 40, 30]);
  }

  /* ================= SEGUIMIENTO ================= */
  const ESTADOS = ['nuevo', 'preparando', 'listo', 'entregado'];
  const TXT = {
    nuevo: ['Recibido', 'La familia ya tiene tu encargo'],
    preparando: ['Preparando', 'Estamos raspando tu hielo'],
    listo: ['Listo', '¡Tu granizado te espera!'],
    entregado: ['Entregado', 'Disfrútalo, cuídate del frío']
  };
  const barraActiva = () => Date.now() - store.get('ping', 0) < 6000;
  let demoT = null, ultimoEstado = null;
  const miPedido = () => pedidos.find(p => p.id === store.get('mio', null));
  function actualizarMiPedido() {
    const p = miPedido();
    $('#btnMiPedido').hidden = !p || p.estado === 'entregado';
  }
  function renderSeguimiento() {
    clearTimeout(demoT);
    const p = miPedido();
    if (!p) {
      $('#segSub').textContent = '';
      $('#seguimiento').innerHTML = `<div class="vacio" style="padding-top:60px">${vaso({ c1: '#333', c2: '#222', nivel: .05 })}<p>Todavía no has hecho un encargo.</p><a class="cta" href="#menu" style="text-decoration:none;display:inline-block">Ver el menú</a></div>`;
      return;
    }
    const idx = ESTADOS.indexOf(p.estado);
    const nivel = [.22, .62, 1, 1][idx];
    const prod = prodById(p.items[0].pid);
    $('#segSub').textContent = p.mesa ? 'Mesa ' + p.mesa : 'Para recoger en la barra';
    const iconos = [ico.check, ico.fuego, ico.campana, ico.mano];
    $('#seguimiento').innerHTML = `
      <div class="ticket">
        <div class="ticket-top">
          <small>Tu código</small>
          <div class="codigo">${esc(p.codigo)}</div>
          <p class="estado-t">${TXT[p.estado][1]}</p>
          <div class="vaso-prog">${vasoDe(prod, { nivel, animar: p.estado === 'preparando', tops: p.items[0].tops, picante: p.items[0].picante })}</div>
        </div>
        <div class="pasos">${ESTADOS.map((e, i) => `<div class="paso ${i <= idx ? 'ok' : ''} ${i === idx && i < 3 ? 'ahora' : ''}"><i>${iconos[i]}</i>${TXT[e][0]}</div>`).join('')}</div>
        ${p.atendio ? `<div class="atiende">${avatar(p.atendio, 40)}<div><small>Te ${p.estado === 'entregado' ? 'atendió' : 'atiende'}</small><b>${esc(miembro(p.atendio).nombre)}</b></div>${p.resena ? `<span class="ya-cal">${estrellasTxt(p.resena)}</span>` : ''}</div>` : ''}
        ${p.estado === 'entregado' && !p.resena ? `<button class="calif-cta" data-a="calificar"><span>¿Qué tal te atendieron?</span><span class="stars-txt"><i>★★★★★</i></span></button>` : ''}
        ${p.estado === 'listo' ? `<div class="listo-banner">${p.mesa ? 'Ya te lo llevamos a la mesa ' + esc(p.mesa) : 'Acércate a la barra y muestra tu código'}</div>` : ''}
        <div class="perfora"></div>
        <div class="ticket-bot">
          <div class="qr" id="qrPedido"></div>
          <div class="resumen"><b>${esc(p.nombre)}</b> · ${esc(PAGOS.find(x => x.id === p.pago).nombre)}
            <ul>${p.items.map(it => `<li>${it.cant}× ${esc(prodById(it.pid).nombre)} <span style="opacity:.7">(${esc(detalle(it))})</span></li>`).join('')}</ul>
            ${p.descuento ? `<span class="premio-t">★ ${esc(p.premio)}: −${fmt(p.descuento)}</span><br>` : ''}
            <b style="font-size:20px">${fmt(p.total)}</b>
            ${p.sellos ? `<br><span class="premio-t">+${p.sellos} ${p.sellos === 1 ? 'sello' : 'sellos'} en tu Tarjeta de la Familia</span>` : ''}</div>
        </div>
      </div>
      <a class="cta full" href="#menu" style="text-decoration:none"><span>Pedir algo más</span><span>+</span></a>
      <button class="cta full" id="waPedido" style="margin-top:10px;background:#25D366;box-shadow:0 10px 26px rgba(37,211,102,.3)"><span>Enviar también por WhatsApp</span><span>↗</span></button>
      <p class="demo-n" id="demoNota"></p>`;
    $('#qrPedido').innerHTML = qrSVG('LA MAFIA GRANIZADOS ' + p.codigo);
    $('#waPedido').onclick = () => abrirWhatsApp(textoPedido(p));
    const cal = $('[data-a=calificar]'); if (cal) cal.onclick = () => abrirCalificar(p);
    if (p.ganoGratis && !ses.get('gratis_' + p.id)) { ses.set('gratis_' + p.id, '1'); setTimeout(() => { toast('¡Completaste la tarjeta! Tu próximo granizado es gratis'); fiesta(innerWidth / 2, innerHeight / 2, 90); }, 1200); }
    if (p.estado === 'entregado' && !p.resena && !ses.get('cal_' + p.id)) { ses.set('cal_' + p.id, '1'); setTimeout(() => vista === 'pedido' && sheet.hidden && abrirCalificar(p), 1400); }
    if (ultimoEstado && ultimoEstado !== p.estado && p.estado === 'listo') {
      campanaListo(); vibrar([200, 100, 200]); setTimeout(() => fiestaEn($('.codigo')), 200);
    }
    ultimoEstado = p.estado;
    /* Demostración: si nadie tiene abierta la Barra, el pedido avanza solo */
    if (idx < 3 && !barraActiva()) {
      $('#demoNota').textContent = 'Demostración: el pedido avanza solo. Abre la Barra en otra pestaña o tablet para manejarlo tú.';
      demoT = setTimeout(() => {
        if (barraActiva() || vista !== 'pedido') return;
        p.estado = ESTADOS[idx + 1]; p.tEstado = Date.now();
        if (p.estado === 'preparando' && !p.atendio) p.atendio = EQUIPO[Math.floor(Math.random() * EQUIPO.length)].id;
        guardarPedidos(); renderSeguimiento();
      }, [5000, 8000, 7000][idx]);
    }
  }
  const textoPedido = p => `*Pedido ${p.codigo}* - La Mafia Granizados\n` +
    `Cliente: ${p.nombre}\n${p.mesa ? 'Mesa ' + p.mesa : 'Recoge en la barra'}\n\n` +
    p.items.map(it => `${it.cant}x ${prodById(it.pid).nombre} (${detalle(it)})${it.nota ? ' - ' + it.nota : ''}`).join('\n') +
    `\n\nTotal: ${fmt(p.total)}\nPago: ${PAGOS.find(x => x.id === p.pago).nombre}`;
  function abrirWhatsApp(txt) {
    const a = document.createElement('a');
    a.href = `https://wa.me/${NEGOCIO.whatsapp}?text=` + encodeURIComponent(txt);
    a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ================= CALIFICAR ================= */
  function carita(n) {
    const col = ['#8E8E93', '#FF3B4E', '#FF7A1A', '#FFD23F', '#B6FF3B', '#30D158'][n];
    const boca = [0, -14, -6, 4, 14, 22][n];
    const cejas = n === 1 ? 'M34 40 l12 5 M86 40 l-12 5' : n === 5 ? 'M34 36 q6 -6 12 0 M74 36 q6 -6 12 0' : 'M34 40 h12 M74 40 h12';
    return `<svg viewBox="0 0 120 120" class="carita"><circle cx="60" cy="60" r="54" fill="${col}"/>
      <path d="${cejas}" stroke="#111" stroke-width="4" stroke-linecap="round" fill="none"/>
      ${n === 5 ? '<path d="M34 54 q6 -8 12 0 M74 54 q6 -8 12 0" stroke="#111" stroke-width="5" fill="none" stroke-linecap="round"/>' : '<circle cx="40" cy="54" r="6" fill="#111"/><circle cx="80" cy="54" r="6" fill="#111"/>'}
      <path d="M36 ${80 - boca / 4} Q60 ${80 + boca} 84 ${80 - boca / 4}" stroke="#111" stroke-width="5" fill="${n >= 4 ? '#111' : 'none'}" stroke-linecap="round"/>
      ${n >= 4 ? `<path d="M44 ${84} Q60 ${80 + boca * .7} 76 ${84}" fill="#FF6B8B"/>` : ''}</svg>`;
  }
  function abrirCalificar(p) {
    let est = 0; const tags = new Set();
    const quien = miembro(p.atendio) || EQUIPO[0];
    const frases = ['Toca las estrellas', 'Muy mal', 'Puede mejorar', 'Estuvo bien', '¡Muy bueno!', '¡De la familia!'];
    abrirSheet(`
      <div class="sh-head"><h2>Califica tu encargo</h2><button class="x" data-a="cerrar" aria-label="Cerrar">${ico.x}</button></div>
      <div class="cal">
        <div class="cal-quien">${avatar(quien.id, 56)}<div><small>Te atendió</small><b>${esc(quien.nombre)}</b></div></div>
        <div id="carita">${carita(0)}</div>
        <p class="cal-frase" id="frase">${frases[0]}</p>
        <div class="estrellas" id="estrellas">${[1, 2, 3, 4, 5].map(i => `<button data-e="${i}" aria-label="${i} estrellas">★</button>`).join('')}</div>
        <div class="tops" id="tags" style="justify-content:center">${ETIQUETAS_RESENA.map(t => `<button class="top-t" data-tag="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
        <textarea class="nota" id="comentario" rows="2" placeholder="Cuéntanos algo más (opcional)" style="margin-top:14px"></textarea>
        <button class="cta full" data-a="enviar" disabled style="margin-top:14px"><span>Enviar calificación</span><span>★</span></button>
      </div>`);
    sheet.onclick = e => {
      if (e.target.closest('[data-a=cerrar]')) return cerrarSheet();
      const s1 = e.target.closest('[data-e]');
      if (s1) {
        est = +s1.dataset.e; vibrar(8);
        $$('#estrellas button').forEach((b, i) => { b.classList.toggle('on', i < est); if (i < est && !reducir) b.animate([{ transform: 'scale(1.5) rotate(-15deg)' }, { transform: 'scale(1)' }], { duration: 350, delay: i * 50, easing: 'cubic-bezier(.2,.9,.3,1.5)' }); });
        $('#carita').innerHTML = carita(est); $('#frase').textContent = frases[est];
        if (!reducir) $('#carita svg').animate([{ transform: 'scale(.8)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1.6)' });
        $('[data-a=enviar]').disabled = false; return;
      }
      const tg = e.target.closest('[data-tag]');
      if (tg) { const t = tg.dataset.tag; tags.has(t) ? tags.delete(t) : tags.add(t); tg.setAttribute('aria-pressed', tags.has(t)); vibrar(5); return; }
      if (e.target.closest('[data-a=enviar]') && est) {
        resenas.push({ id: Date.now().toString(36), pedido: p.id, codigo: p.codigo, cliente: p.nombre, barista: quien.id, estrellas: est, tags: [...tags], comentario: $('#comentario').value.trim(), t: Date.now() });
        guardarResenas();
        p.resena = est; guardarPedidos();
        $('#sheetBody').innerHTML = `<div class="cal gracias">${carita(Math.max(est, 3))}<h2>${est >= 4 ? '¡Gracias, familia!' : 'Gracias por contarnos'}</h2>
          <p class="desc">${est >= 4 ? esc(quien.nombre) + ' va a recibir tus estrellas.' : 'El encargado va a revisar tu comentario para mejorar.'}</p>
          <button class="cta full" data-a="cerrar"><span>Listo</span><span>✓</span></button></div>`;
        if (est >= 4) fiesta(innerWidth / 2, innerHeight * .6, 80);
        renderSeguimiento();
      }
    };
  }

  /* ================= QR ================= */
  function qrSVG(texto) {
    try {
      const q = qrcode(0, 'M'); q.addData(texto); q.make();
      return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    } catch { return ''; }
  }

  /* ================= PANEL DEL PERSONAL ================= */
  const recienLlegados = new Set();
  let pingT = null, relojT = null, sub = 'inicio';
  const SUBS = { barra: 'inicio', pedidos: 'pedidos', reportes: 'reportes', inventario: 'inventario', opiniones: 'opiniones' };
  const hoy = () => new Date().toDateString();
  const esHoy = t => new Date(t).toDateString() === hoy();
  const esAyer = t => { const d = new Date(); d.setDate(d.getDate() - 1); return new Date(t).toDateString() === d.toDateString(); };
  const mmss = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const kfmt = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(1) + 'M' : n >= 1000 ? '$' + Math.round(n / 1000) + 'k' : '$' + n;
  const baristaId = () => store.get('barista', EQUIPO[0].id);
  const pagoNombre = id => (PAGOS.find(x => x.id === id) || { nombre: id }).nombre;

  /* ---------- Inventario ---------- */
  const invInicial = () => Object.fromEntries(INSUMOS.map(i => [i.id, i.stock]));
  let inventario = { ...invInicial(), ...store.get('inv', {}) };
  const guardarInv = () => { store.set('inv', inventario); canal && canal.postMessage('inv'); };
  function consumo(items) {
    const c = {}; const add = (k, n) => c[k] = (c[k] || 0) + n;
    items.forEach(it => {
      const p = prodById(it.pid), q = it.cant, tam = TAMANOS.find(t => t.id === it.tam);
      add('vaso' + it.tam, q); add('pitillo', q); add('hielo', .35 * q * tam.escala);
      Object.entries(p.insumos || {}).forEach(([k, n]) => add(k, n * q));
      it.tops.forEach(tp => add(tp, q));
      if (it.licor && !p.conLicor) add('ron', q);
    });
    return c;
  }
  function descontar(items) {
    Object.entries(consumo(items)).forEach(([k, n]) => { if (k in inventario) inventario[k] = Math.max(0, Math.round((inventario[k] - n) * 100) / 100); });
    guardarInv();
  }
  const estadoInv = i => { const s = inventario[i.id]; return s <= 0 ? 'agotado' : s <= i.minimo ? 'bajo' : 'ok'; };
  const bajos = () => INSUMOS.filter(i => estadoInv(i) !== 'ok').sort((a, b) => inventario[a.id] / a.minimo - inventario[b.id] / b.minimo);
  window.addEventListener('storage', e => { if (e.key === 'lm_inv') { inventario = { ...invInicial(), ...store.get('inv', {}) }; if (vista === 'panel') renderPanel(); } });
  canal && canal.addEventListener('message', e => { if (e.data === 'inv') { inventario = { ...invInicial(), ...store.get('inv', {}) }; if (vista === 'panel') renderPanel(); } });

  /* ---------- Datos de ejemplo (solo si no hay nada) ---------- */
  function semillaDemo() {
    if (pedidos.length) return;
    const ahora = Date.now(), hNow = new Date().getHours();
    const azar = a => a[Math.floor(Math.random() * a.length)];
    const itemAzar = () => {
      const p = azar(['picante', 'picante', 'dracula', 'dracula', 'padrino', 'blue', 'verde', 'tamarindo', 'cuba', 'mojito']);
      const pr = prodById(p);
      return { pid: p, tam: azar([12, 16, 16, 16, 24]), tops: Math.random() < .5 ? [azar(['gomitas', 'chamoy', 'crema', 'leche'])] : [], picante: pr.picante, licor: !!pr.conLicor, cant: Math.random() < .25 ? 2 : 1, nota: '' };
    };
    const nombres = ['Camila', 'Mateo', 'Valentina', 'Juan', 'Sara', 'Felipe', 'Laura', 'Daniel', 'Mariana', 'Sebastián', 'Paula', 'Nicolás'];
    const crear = (t, estado, extra = {}) => {
      const items = Array.from({ length: Math.random() < .3 ? 2 : 1 }, itemAzar).map(it => ({ ...it, precio: lineaPrecio(it) }));
      const total = items.reduce((s, it) => s + it.precio * it.cant, 0);
      const origen = Math.random() < .55 ? 'qr' : 'mostrador';
      return { id: 'demo' + Math.random().toString(36).slice(2, 8), demo: true, codigo: 'LM-' + (100 + Math.floor(Math.random() * 900)), nombre: origen === 'qr' ? azar(nombres) : 'Mostrador', mesa: origen === 'qr' && Math.random() < .7 ? String(1 + Math.floor(Math.random() * 8)) : null, origen, pago: azar(['efectivo', 'efectivo', 'nequi', 'nequi', 'daviplata', 'tarjeta']), items, subtotal: total, descuento: 0, total, estado, t, tEstado: t, atendio: azar(EQUIPO).id, ...extra };
    };
    const hoyIni = new Date(Math.max(new Date().setHours(0, 5, 0, 0), ahora - 6.5 * 3600e3));
    const lapso = Math.max(20 * 60000, ahora - 20 * 60000 - hoyIni.getTime());
    const lista = Array.from({ length: 17 }, () => crear(hoyIni.getTime() + Math.random() * lapso, 'entregado'));
    const ayerIni = new Date(hoyIni); ayerIni.setDate(ayerIni.getDate() - 1);
    for (let i = 0; i < 14; i++) lista.push(crear(ayerIni.getTime() + Math.random() * lapso, 'entregado'));
    lista.push(crear(ahora - 6 * 60000, 'preparando', { origen: 'qr', nombre: 'Camila', mesa: '3' }));
    lista.push(crear(ahora - 60000, 'nuevo', { origen: 'qr', nombre: 'Andrés', mesa: null, atendio: null }));
    lista.push(crear(ahora - 11 * 60000, 'listo', { origen: 'qr', nombre: 'Julián', mesa: '6' }));
    pedidos = lista.sort((a, b) => a.t - b.t);
    guardarPedidos();
    if (!resenas.length) {
      resenas = [
        { id: 'r1', codigo: 'LM-115', cliente: 'Valentina', barista: 'laura', estrellas: 5, tags: ['Buen sabor', 'Muy amable'], comentario: 'El Drácula está brutal', t: ahora - 3600e3 },
        { id: 'r2', codigo: 'LM-131', cliente: 'Mateo', barista: 'kevin', estrellas: 4, tags: ['Súper rápido'], comentario: '', t: ahora - 2400e3 },
        { id: 'r3', codigo: 'LM-164', cliente: 'Sofía', barista: 'santi', estrellas: 5, tags: ['Bien servido', 'Volvería'], comentario: 'Pica rico, volveré', t: ahora - 1200e3 },
        { id: 'r4', codigo: 'LM-188', cliente: 'Tomás', barista: 'kevin', estrellas: 5, tags: ['Buen sabor'], comentario: 'El Picante en fuego es otro nivel', t: ahora - 600e3 }
      ].map(r => ({ ...r, demo: true, pedido: null }));
      guardarResenas();
    }
  }

  /* ---------- Estadísticas ---------- */
  const unidades = ps => ps.reduce((s, p) => s + p.items.reduce((a, it) => a + it.cant, 0), 0);
  const suma = ps => ps.reduce((s, p) => s + p.total, 0);
  const porHora = ps => { const h = Array(24).fill(0); ps.forEach(p => h[new Date(p.t).getHours()] += p.total); return h; };
  const acumulado = arr => { let a = 0; return arr.map(v => a += v); };
  const variacion = (a, b) => b ? Math.round((a - b) / b * 100) : null;
  function spark(serie, color) {
    const n = serie.length, max = Math.max(...serie, 1), W = 120, H = 40;
    const pts = serie.map((v, i) => [i / (n - 1) * W, H - 4 - v / max * (H - 8)]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const gid = 'sp' + Math.random().toString(36).slice(2, 7);
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="spark"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      <path d="${d} L${W} ${H} L0 ${H}Z" fill="url(#${gid})"/><path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  }
  const flecha = v => v == null ? '<span class="var">sin datos de ayer</span>' : `<span class="var ${v >= 0 ? 'up' : 'down'}">${v >= 0 ? '↑' : '↓'} ${Math.abs(v)}% <small>vs. ayer</small></span>`;
  const icoKpi = {
    venta: '<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1.6" fill="currentColor"/><circle cx="17" cy="20" r="1.6" fill="currentColor"/></svg>',
    vaso: '<svg viewBox="0 0 24 24"><path d="M5 7h14l-1.6 13.2a1 1 0 0 1-1 .8H7.6a1 1 0 0 1-1-.8zM4 7h16M13 7l2-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plata: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15 8.5c-.6-.9-1.7-1.5-3-1.5-1.9 0-3 1-3 2.3 0 3.2 6 1.8 6 5 0 1.4-1.3 2.4-3 2.4-1.4 0-2.6-.6-3.2-1.6M12 5v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    caja: '<svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4M12 11v10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    barras: '<svg viewBox="0 0 24 24"><rect x="3" y="12" width="4" height="9" rx="1.5" fill="currentColor"/><rect x="10" y="7" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="17" y="3" width="4" height="18" rx="1.5" fill="currentColor"/></svg>',
    trofeo: '<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3.5a3 3 0 0 0 3.5 4M17 6h3.5a3 3 0 0 1-3.5 4M12 14v4M8 21h8M9 18h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tarjeta: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.5 10h19M6 15h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    billete: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    cel: '<svg viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 18h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    basura: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    sonOn: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    sonOff: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="m16 9 5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  const icoPago = { efectivo: icoKpi.billete, nequi: icoKpi.cel, daviplata: icoKpi.cel, tarjeta: icoKpi.tarjeta };

  /* ---------- Render general del panel ---------- */
  function renderPanel() {
    semillaDemo();
    clearInterval(pingT); clearInterval(relojT);
    store.set('ping', Date.now());
    pingT = setInterval(() => { if (vista === 'panel') store.set('ping', Date.now()); else clearInterval(pingT); }, 2500);
    $$('#sideNav [data-sub]').forEach(a => a.toggleAttribute('aria-current', a.dataset.sub === sub));
    $$('.panel .sub').forEach(d => d.hidden = d.dataset.sub !== sub);
    const b = miembro(baristaId()) || EQUIPO[0];
    $('#hola').textContent = '¡Hola, ' + b.nombre + '!';
    $('#turno').innerHTML = `${avatar(b.id, 38)}<span><i></i>Turno activo</span>`;
    $('#btnSonido').innerHTML = sonidoOn() ? icoKpi.sonOn : icoKpi.sonOff;
    $('#btnSonido').classList.toggle('on', sonidoOn());
    const nuevos = pedidos.filter(p => p.estado === 'nuevo').length;
    $('#campanaN').hidden = !nuevos; $('#campanaN').textContent = nuevos;
    const enCurso = pedidos.filter(p => ['nuevo', 'preparando', 'listo'].includes(p.estado)).length;
    $('#nPedidos').hidden = !enCurso; $('#nPedidos').textContent = enCurso;
    const nb = bajos().length;
    $('#nInv').hidden = !nb; $('#nInv').textContent = nb;
    ({ inicio: renderInicio, pedidos: renderPedidos, reportes: renderReportes, inventario: renderInventario, opiniones: renderOpiniones })[sub]();
    const tick = () => {
      const d = new Date();
      $('#sideHora').textContent = d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
      const f = d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
      $('#sideFecha').textContent = f.charAt(0).toUpperCase() + f.slice(1);
      $$('.o-t[data-t]').forEach(el => { const ms = Date.now() - +el.dataset.t; el.textContent = mmss(ms); el.classList.toggle('tarde', ms > 8 * 60000); });
    };
    tick(); relojT = setInterval(() => vista === 'panel' ? tick() : clearInterval(relojT), 1000);
  }

  /* ---------- Inicio: KPIs, sabores, venta y widgets ---------- */
  let catPos = 'todos', venta = [], descPos = 0, pagoPos = 'efectivo';
  function renderInicio() {
    const ph = new Date().getHours();
    const hoyPs = pedidos.filter(p => esHoy(p.t)), ayerPs = pedidos.filter(p => esAyer(p.t) && new Date(p.t).getHours() <= ph);
    const vH = suma(hoyPs), vA = suma(ayerPs), uH = unidades(hoyPs), uA = unidades(ayerPs);
    const ord = hoyPs.slice().sort((a, b) => a.t - b.t);
    const serie = [0, ...acumulado(ord.map(p => p.total))];
    const serieU = [0, ...acumulado(ord.map(p => unidades([p])))];
    $('#kpiRow').innerHTML = `
      <div class="kpi2 k-mag"><div class="k-ico">${icoKpi.venta}</div><div class="k-tx"><span>Ventas de hoy</span><b>${fmt(vH)}</b>${flecha(variacion(vH, vA))}</div>${spark(serie, '#FF5CA8')}</div>
      <div class="kpi2 k-azul"><div class="k-ico">${icoKpi.vaso}</div><div class="k-tx"><span>Granizados vendidos</span><b>${uH}</b>${flecha(variacion(uH, uA))}</div>${spark(serieU, '#5AC8FA')}</div>
      <div class="kpi2 k-verde"><div class="k-ico">${icoKpi.plata}</div><div class="k-tx"><span>Ganancia estimada</span><b>${fmt(vH * NEGOCIO.margen)}</b>${flecha(variacion(vH, vA))}</div>${spark(serie, '#30D158')}</div>
      <a class="banner" href="#menu">
        <div class="b-cups">${['dracula', 'picante', 'blue'].map((id, i) => `<span class="b-cup c${i}">${vasoDe(prodById(id), { fruta: false, tops: i === 1 ? ['tajin'] : [] })}</span>`).join('')}</div>
        <div class="b-tx"><b>Granizados</b><span>fríos, picantes y llenos de sabor</span><em>Ver el menú del cliente ›</em></div>
      </a>`;
    $('#catPos').innerHTML = CATEGORIAS.map(c => `<button data-cp="${c.id}" aria-pressed="${c.id === catPos}">${esc(c.nombre)}</button>`).join('');
    renderPosGrid(); renderVenta(); renderWidgets(hoyPs);
  }
  function renderPosGrid() {
    const q = ($('#qPos').value || '').trim().toLowerCase();
    const cuenta = {}; pedidos.filter(p => esHoy(p.t)).forEach(p => p.items.forEach(it => cuenta[it.pid] = (cuenta[it.pid] || 0) + it.cant));
    const top = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0]?.[0];
    const lista = PRODUCTOS.filter(p => (catPos === 'todos' || p.cat === catPos) && (!q || p.nombre.toLowerCase().includes(q)));
    $('#posGrid').innerHTML = lista.length ? lista.map(p => `
      <div class="pos-card" style="--c1:${p.colores[0]};--c2:${p.colores[1]}" data-pp="${p.id}" role="button" tabindex="0" aria-label="Personalizar ${esc(p.nombre)}">
        ${p.id === top ? '<span class="mas-vendido">Más vendido ★</span>' : ''}
        <div class="pc-img">${vasoDe(p, { tops: p.picante ? ['tajin'] : [] })}</div>
        <div class="pc-pie"><div><b>${esc(p.nombre)}</b><span>${fmt(p.precio)}</span></div><button class="pc-add" data-add="${p.id}" aria-label="Agregar ${esc(p.nombre)}">${ico.mas}</button></div>
      </div>`).join('') : '<p class="col-vacia" style="grid-column:1/-1">No hay sabores con ese nombre.</p>';
  }
  const subtotalVenta = () => venta.reduce((s, it) => s + lineaPrecio(it) * it.cant, 0);
  const descVenta = () => Math.round(subtotalVenta() * descPos / 100 / 100) * 100;
  function renderVenta() {
    const n = venta.reduce((s, it) => s + it.cant, 0);
    $('#ventaBox').innerHTML = `
      <div class="sec-h"><h3><span class="sec-ico azul">${icoKpi.venta}</span>Venta en mostrador ${n ? `<i class="cuenta">${n}</i>` : ''}</h3>
        <button class="ic-btn sm" data-v="vaciar" aria-label="Vaciar venta" ${venta.length ? '' : 'disabled'}>${icoKpi.basura}</button></div>
      <div class="v-items">${venta.length ? venta.map((it, i) => {
        const p = prodById(it.pid);
        return `<div class="v-item"><span class="v-img">${vasoDe(p, { tops: it.tops, picante: it.picante, licor: it.licor, fruta: false })}</span>
          <div class="v-tx"><b>${esc(p.nombre)}</b><small>${esc(detalle(it))}</small><span>${fmt(lineaPrecio(it) * it.cant)}</span></div>
          <div class="v-q"><button data-vq="${i}" data-d="-1" aria-label="Menos">−</button><b>${it.cant}</b><button data-vq="${i}" data-d="1" aria-label="Más">+</button></div></div>`;
      }).join('') : `<div class="v-vacia">${vaso({ c1: '#3a3a4a', c2: '#26262f', nivel: .08 })}<p>Toca un sabor para venderlo en el mostrador</p></div>`}</div>
      <div class="v-tot">
        <div class="v-fila"><span>Subtotal</span><b>${fmt(subtotalVenta())}</b></div>
        <div class="v-fila"><span>Descuento</span><div class="desc-ch">${[0, 5, 10].map(d => `<button data-desc="${d}" aria-pressed="${descPos === d}">${d ? d + '%' : 'No'}</button>`).join('')}</div><b class="verde">−${fmt(descVenta())}</b></div>
        <div class="v-fila total"><span>Total a pagar</span><b>${fmt(subtotalVenta() - descVenta())}</b></div>
        <div class="pagos-ch">${PAGOS.map(p => `<button data-pg="${p.id}" aria-pressed="${pagoPos === p.id}">${icoPago[p.id]}<span>${esc(p.nombre)}</span></button>`).join('')}</div>
        <button class="procesar" data-v="procesar" ${venta.length ? '' : 'disabled'}>${icoKpi.venta}<span>Procesar venta</span><i>›</i></button>
      </div>`;
  }
  function renderWidgets(hoyPs) {
    const porPago = Object.fromEntries(PAGOS.map(p => [p.id, suma(hoyPs.filter(x => x.pago === p.id))]));
    const bj = bajos().slice(0, 2);
    const ph = new Date().getHours();
    const horas = porHora(hoyPs).slice(Math.max(0, ph - 7), ph + 1);
    const maxH = Math.max(...horas, 1);
    const meta = NEGOCIO.metaDiaria, v = suma(hoyPs), pct = Math.min(100, Math.round(v / meta * 100));
    const R = 30, C = 2 * Math.PI * R;
    $('#widgets').innerHTML = `
      <div class="glass wid"><h4><span class="sec-ico verde">${icoKpi.billete}</span>Métodos de pago</h4>
        <div class="w-pagos">${PAGOS.map(p => `<div><span class="wp-ico">${icoPago[p.id]}</span><b>${kfmt(porPago[p.id])}</b><small>${esc(p.nombre)}</small></div>`).join('')}</div></div>
      <a class="glass wid" href="#inventario"><h4><span class="sec-ico naranja">${icoKpi.caja}</span>Inventario en tiempo real</h4>
        ${bj.length ? bj.map(i => `<div class="w-inv"><span class="alerta">!</span><div><b>${esc(i.nombre)}</b><small>${estadoInv(i) === 'agotado' ? 'Agotado' : 'Stock bajo'} · quedan ${inventario[i.id]} ${i.unidad}</small></div></div>`).join('') : '<p class="w-ok">Todo el inventario está bien</p>'}
        <span class="w-link">Ver inventario ›</span></a>
      <a class="glass wid" href="#reportes"><h4><span class="sec-ico azul">${icoKpi.barras}</span>Reportes rápidos</h4>
        <div class="w-bars">${horas.map((h, i) => `<i style="height:${Math.max(6, h / maxH * 100)}%" title="${fmt(h)}"></i>`).join('')}</div>
        <span class="w-link">Ver reportes ›</span></a>
      <div class="glass wid meta"><div class="ring"><svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="${R}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="8"/>
          <circle cx="36" cy="36" r="${R}" fill="none" stroke="url(#gMeta)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct / 100)}" transform="rotate(-90 36 36)"/>
          <defs><linearGradient id="gMeta"><stop offset="0" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF2E88"/></linearGradient></defs></svg><b>${pct}%</b></div>
        <div><h4 class="tu-puedes">${pct >= 100 ? '¡Meta cumplida!' : '¡Tú puedes!'}</h4><p>${pct >= 100 ? 'La familia está orgullosa' : `Faltan ${fmt(meta - v)} para la meta de hoy`}</p><small>Cada granizado cuenta</small></div></div>`;
  }
  $('.sub[data-sub=inicio]').addEventListener('click', e => {
    const cp = e.target.closest('[data-cp]'); if (cp) { catPos = cp.dataset.cp; $$('#catPos button').forEach(b => b.setAttribute('aria-pressed', b === cp)); return renderPosGrid(); }
    const ad = e.target.closest('[data-add]');
    if (ad) {
      const p = prodById(ad.dataset.add);
      const ex = venta.find(it => it.pid === p.id && it.tam === 16 && !it.tops.length && it.picante === p.picante && !it.nota && it.licor === !!p.conLicor);
      if (ex) ex.cant++; else venta.push({ pid: p.id, tam: 16, tops: [], picante: p.picante, licor: !!p.conLicor, cant: 1, nota: '' });
      vibrar(8); renderVenta();
      const r = ad.getBoundingClientRect(); fiesta(r.left + r.width / 2, r.top + r.height / 2, 12);
      return;
    }
    const pc = e.target.closest('[data-pp]'); if (pc) return abrirProducto(prodById(pc.dataset.pp), null, true);
    const vq = e.target.closest('[data-vq]');
    if (vq) { const i = +vq.dataset.vq; venta[i].cant += +vq.dataset.d; if (venta[i].cant <= 0) venta.splice(i, 1); vibrar(5); return renderVenta(); }
    const ds = e.target.closest('[data-desc]'); if (ds) { descPos = +ds.dataset.desc; return renderVenta(); }
    const pg = e.target.closest('[data-pg]'); if (pg) { pagoPos = pg.dataset.pg; return renderVenta(); }
    const v = e.target.closest('[data-v]')?.dataset.v;
    if (v === 'vaciar') { venta = []; renderVenta(); toast('Venta vaciada'); }
    if (v === 'procesar' && venta.length) procesarVenta(e.target.closest('[data-v]'));
  });
  $('.sub[data-sub=inicio]').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-pp]')) abrirProducto(prodById(e.target.dataset.pp), null, true); });
  $('#qPos').addEventListener('input', renderPosGrid);
  function procesarVenta(btn) {
    const usados = new Set(pedidos.map(p => p.codigo));
    let codigo; do codigo = 'LM-' + (100 + Math.floor(Math.random() * 900)); while (usados.has(codigo));
    const items = venta.map(it => ({ ...it, precio: lineaPrecio(it) }));
    const p = { id: Date.now().toString(36), codigo, nombre: 'Mostrador', mesa: null, origen: 'mostrador', pago: pagoPos, items, subtotal: subtotalVenta(), descuento: descVenta(), premio: descPos ? descPos + '% de descuento' : null, total: subtotalVenta() - descVenta(), estado: 'preparando', t: Date.now(), tEstado: Date.now(), atendio: baristaId() };
    pedidos.push(p); guardarPedidos(); descontar(items);
    venta = []; descPos = 0;
    const r = btn.getBoundingClientRect(); fiesta(r.left + r.width / 2, r.top, 60);
    campanaListo(); vibrar([30, 40, 30]);
    renderPanel();
    abrirSheet(`<div class="recibo">
      <div class="r-ok">${ico.check}</div><h2>Venta procesada</h2>
      <p class="desc">Código <b>${esc(p.codigo)}</b> · ${esc(pagoNombre(p.pago))}</p>
      <div class="r-lista">${p.items.map(it => `<div><span>${it.cant}× ${esc(prodById(it.pid).nombre)}</span><span>${fmt(it.precio * it.cant)}</span></div>`).join('')}
        ${p.descuento ? `<div class="verde"><span>Descuento</span><span>−${fmt(p.descuento)}</span></div>` : ''}
        <div class="r-total"><span>Total</span><b>${fmt(p.total)}</b></div></div>
      <p class="demo-n">Ya está en Pedidos QR, en la columna Preparando.</p>
      <button class="cta full" data-a="cerrar"><span>Nueva venta</span><span>+</span></button></div>`);
    sheet.onclick = e => { if (e.target.closest('[data-a=cerrar]')) cerrarSheet(); };
  }

  /* ---------- Pedidos (tablero) ---------- */
  function renderPedidos() {
    const cola = pedidos.filter(p => p.estado === 'nuevo' || p.estado === 'preparando').length;
    $('#relojPed').textContent = cola + ' en cola';
    const cols = [
      { e: 'nuevo', t: 'Nuevos', c: 'var(--oro)', btn: 'Empezar a preparar', cls: 'av-nuevo' },
      { e: 'preparando', t: 'Preparando', c: 'var(--verde)', btn: 'Marcar como listo', cls: 'av-prep' },
      { e: 'listo', t: 'Listos', c: 'var(--mag)', btn: 'Entregado', cls: 'av-listo' }
    ];
    $('#tablero').innerHTML = cols.map(col => {
      const os = pedidos.filter(p => p.estado === col.e).sort((a, b) => a.t - b.t);
      return `<div class="col"><h3><span class="dot" style="background:${col.c}"></span>${col.t}<span class="n">${os.length}</span></h3>
        ${os.length ? os.map(p => `
          <article class="orden ${recienLlegados.has(p.id) ? 'nueva' : ''}">
            <div class="o-head"><span class="o-cod">${esc(p.codigo)}</span>
              <span class="o-mesa ${p.origen === 'mostrador' ? 'most' : p.mesa ? '' : 'llevar'}">${p.origen === 'mostrador' ? 'Mostrador' : p.mesa ? 'Mesa ' + esc(p.mesa) : 'Para recoger'}</span>
              <span class="o-t" data-t="${p.t}">${mmss(Date.now() - p.t)}</span></div>
            <div class="o-cli">${esc(p.nombre)}${p.atendio ? ` · ${avatar(p.atendio, 20)} ${esc(miembro(p.atendio).nombre)}` : ''}${p.premio ? ` · <span class="premio-t">★ ${esc(p.premio)}</span>` : ''}</div>
            <ul class="o-items">${p.items.map(it => `<li><span class="q">${it.cant}×</span><span>${esc(prodById(it.pid).nombre)}<small>${esc(detalle(it))}${it.nota ? ' · “' + esc(it.nota) + '”' : ''}</small></span></li>`).join('')}</ul>
            <div class="o-foot"><span class="pago">${esc(pagoNombre(p.pago))}</span><span class="total">${fmt(p.total)}</span></div>
            <button class="avanzar ${col.cls}" data-av="${p.id}">${col.btn}</button>
          </article>`).join('') : `<div class="col-vacia">${col.e === 'nuevo' ? 'Aquí caen los pedidos que hacen por QR.' : 'Sin pedidos'}</div>`}
      </div>`;
    }).join('');
  }
  $('#tablero').addEventListener('click', e => {
    const b = e.target.closest('[data-av]');
    if (!b) return;
    const p = pedidos.find(x => x.id === b.dataset.av);
    p.estado = ESTADOS[ESTADOS.indexOf(p.estado) + 1];
    p.tEstado = Date.now();
    if (p.estado === 'preparando' || !p.atendio) p.atendio = baristaId();
    recienLlegados.delete(p.id);
    guardarPedidos(); vibrar(15);
    if (p.estado === 'listo') fiestaEn(b);
    toast(p.codigo + ': ' + TXT[p.estado][0]);
    renderPanel();
  });

  /* ---------- Reportes ---------- */
  function filaBarra(label, valor, max, color, extra = '') {
    return `<div class="rb"><div class="rb-h"><span>${label}</span><b>${extra}</b></div><div class="rb-bar"><i style="width:${max ? Math.max(3, valor / max * 100) : 0}%;background:${color}"></i></div></div>`;
  }
  function renderReportes() {
    const ps = pedidos.filter(p => esHoy(p.t));
    const v = suma(ps), n = ps.length;
    const prom = resenas.length ? resenas.reduce((s, r) => s + r.estrellas, 0) / resenas.length : 0;
    const horasConVenta = ps.map(p => new Date(p.t).getHours());
    const horas = porHora(ps), hIni = horasConVenta.length ? Math.min(...horasConVenta) : 9, hFin = Math.max(new Date().getHours(), hIni + 5);
    const hs = horas.slice(hIni, hFin + 1), maxH = Math.max(...hs, 1);
    const cuenta = {}, plata = {};
    ps.forEach(p => p.items.forEach(it => { cuenta[it.pid] = (cuenta[it.pid] || 0) + it.cant; plata[it.pid] = (plata[it.pid] || 0) + it.precio * it.cant; }));
    const rank = Object.entries(cuenta).sort((a, b) => b[1] - a[1]);
    const maxR = rank[0]?.[1] || 1;
    const porPago = PAGOS.map(p => [p, suma(ps.filter(x => x.pago === p.id))]);
    const canales = [['QR en la mesa', ps.filter(p => p.origen !== 'mostrador' && p.mesa)], ['QR para recoger', ps.filter(p => p.origen !== 'mostrador' && !p.mesa)], ['Mostrador', ps.filter(p => p.origen === 'mostrador')]];
    $('#reportes').innerHTML = `
      <div class="kpi-mini">
        <div class="glass"><span>Ventas</span><b>${fmt(v)}</b></div>
        <div class="glass"><span>Pedidos</span><b>${n}</b></div>
        <div class="glass"><span>Ticket promedio</span><b>${fmt(n ? v / n : 0)}</b></div>
        <div class="glass"><span>Calificación</span><b class="oro">${prom ? prom.toFixed(1) + ' ★' : '—'}</b></div>
      </div>
      <div class="rep-grid">
        <section class="glass rep ancho"><h4>Ventas por hora</h4>
          <div class="hbars">${hs.map((x, i) => `<div class="hb"><span class="hb-v">${x ? kfmt(x) : ''}</span><i style="height:${Math.max(2, x / maxH * 100)}%"></i><small>${(hIni + i) % 12 || 12}${hIni + i < 12 ? 'a' : 'p'}</small></div>`).join('')}</div></section>
        <section class="glass rep"><h4>Los más vendidos</h4>
          ${rank.length ? rank.slice(0, 6).map(([id, c], i) => `<div class="rk"><span class="rk-n">${i + 1}</span><span class="rk-img">${vasoDe(prodById(id), { fruta: false })}</span><div class="rk-b">${filaBarra(esc(prodById(id).nombre), c, maxR, prodById(id).colores[0], c + ' und · ' + fmt(plata[id]))}</div></div>`).join('') : '<p class="col-vacia">Aún no hay ventas hoy</p>'}</section>
        <section class="glass rep"><h4>Métodos de pago</h4>
          ${porPago.map(([p, x]) => filaBarra(esc(p.nombre), x, v, 'linear-gradient(90deg,#5AC8FA,#0A84FF)', fmt(x) + ' · ' + (v ? Math.round(x / v * 100) : 0) + '%')).join('')}
          <h4 style="margin-top:18px">Canales de venta</h4>
          ${canales.map(([l, a]) => filaBarra(l, a.length, n, 'linear-gradient(90deg,#FF2E88,#FF7A1A)', a.length + ' pedidos')).join('')}</section>
        <section class="glass rep"><h4>Equipo</h4>
          ${EQUIPO.map(m => { const pm = ps.filter(p => p.atendio === m.id), rs = resenas.filter(r => r.barista === m.id), pr = rs.length ? rs.reduce((s, r) => s + r.estrellas, 0) / rs.length : 0; return `<div class="eq">${avatar(m.id, 40)}<div><b>${esc(m.nombre)}</b><small>${pm.length} pedidos · ${fmt(suma(pm))}</small></div><span class="stars-txt">${pr ? '★ ' + pr.toFixed(1) : '—'}</span></div>`; }).join('')}</section>
      </div>`;
  }
  $('#copiarRep').addEventListener('click', async () => {
    const ps = pedidos.filter(p => esHoy(p.t));
    const cuenta = {}; ps.forEach(p => p.items.forEach(it => cuenta[it.pid] = (cuenta[it.pid] || 0) + it.cant));
    const txt = `Reporte La Mafia Granizados - ${new Date().toLocaleDateString('es-CO')}\nVentas: ${fmt(suma(ps))}\nPedidos: ${ps.length}\nGranizados: ${unidades(ps)}\n\nMás vendidos:\n` +
      Object.entries(cuenta).sort((a, b) => b[1] - a[1]).map(([id, c]) => `- ${prodById(id).nombre}: ${c}`).join('\n') +
      '\n\nPagos:\n' + PAGOS.map(p => `- ${p.nombre}: ${fmt(suma(ps.filter(x => x.pago === p.id)))}`).join('\n');
    try { await navigator.clipboard.writeText(txt); toast('Resumen copiado'); } catch { toast('No se pudo copiar'); }
  });

  /* ---------- Inventario ---------- */
  let filInv = 'todos';
  function renderInventario() {
    const nb = bajos().length;
    $('#filInv').innerHTML = [['todos', 'Todos'], ['bajos', `Por reponer (${nb})`]].map(([k, l]) => `<button data-fi="${k}" aria-pressed="${filInv === k}">${l}</button>`).join('');
    const lista = filInv === 'bajos' ? bajos() : INSUMOS;
    $('#inventario').innerHTML = lista.length ? `<div class="inv-grid">${lista.map(i => {
      const s = inventario[i.id], est = estadoInv(i), lleno = i.minimo * 3;
      return `<div class="glass inv ${est}">
        <div class="inv-h"><span class="inv-dot" style="background:${i.color}"></span><b>${esc(i.nombre)}</b><span class="inv-est">${est === 'ok' ? 'Bien' : est === 'bajo' ? 'Bajo' : 'Agotado'}</span></div>
        <div class="inv-n"><b>${s}</b><small>${i.unidad} · mínimo ${i.minimo}</small></div>
        <div class="inv-bar"><i style="width:${Math.min(100, s / lleno * 100)}%"></i></div>
        <div class="inv-acc"><button data-inv="${i.id}" data-d="-1" aria-label="Quitar">−</button><button data-inv="${i.id}" data-d="1" aria-label="Agregar">+</button><button class="repo" data-repo="${i.id}">Reabastecer</button></div>
      </div>`;
    }).join('')}</div>` : '<p class="col-vacia">Todo el inventario está bien.</p>';
  }
  $('.sub[data-sub=inventario]').addEventListener('click', e => {
    const f = e.target.closest('[data-fi]'); if (f) { filInv = f.dataset.fi; return renderInventario(); }
    const b = e.target.closest('[data-inv]');
    if (b) { const id = b.dataset.inv; inventario[id] = Math.max(0, Math.round((inventario[id] + +b.dataset.d) * 100) / 100); guardarInv(); vibrar(5); return renderPanel(); }
    const r = e.target.closest('[data-repo]');
    if (r) { const i = INSUMOS.find(x => x.id === r.dataset.repo); inventario[i.id] = Math.max(inventario[i.id], i.minimo * 3); guardarInv(); toast(i.nombre + ' reabastecido'); fiestaEn(r); return renderPanel(); }
  });
  $('#resetInv').addEventListener('click', e => {
    const b = e.currentTarget;
    if (!b.dataset.c) { b.dataset.c = 1; b.textContent = '¿Seguro? Toca otra vez'; setTimeout(() => { delete b.dataset.c; b.textContent = 'Restablecer'; }, 3000); return; }
    inventario = invInicial(); guardarInv(); toast('Inventario restablecido'); renderPanel();
  });

  /* ---------- Opiniones ---------- */
  function renderOpiniones() {
    const porBarista = EQUIPO.map(m => { const rs = resenas.filter(r => r.barista === m.id); return { m, n: rs.length, p: rs.length ? rs.reduce((s, r) => s + r.estrellas, 0) / rs.length : 0 }; }).sort((a, b) => b.p - a.p);
    $('#resenasBox').innerHTML = `
      <div class="equipo-rank">${porBarista.map((x, i) => `<div class="rank glass">${i === 0 && x.n ? '<span class="corona">♛</span>' : ''}${avatar(x.m.id, 46)}<div><b>${esc(x.m.nombre)}</b>${x.n ? estrellasTxt(x.p) + `<small>${x.p.toFixed(1)} · ${x.n} ${x.n === 1 ? 'opinión' : 'opiniones'}</small>` : '<small>Sin calificaciones</small>'}</div></div>`).join('')}</div>
      <div class="resenas">${resenas.slice().reverse().slice(0, 12).map(r => `
        <div class="resena glass">${avatar(r.barista, 30)}<div class="r-b"><div class="r-h"><b>${esc(r.cliente)}</b>${estrellasTxt(r.estrellas)}<small>${esc(r.codigo)}</small></div>
          ${r.tags.length ? `<div class="r-tags">${r.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}${r.comentario ? `<p>“${esc(r.comentario)}”</p>` : ''}</div></div>`).join('') || '<p class="col-vacia">Cuando los clientes califiquen, sus opiniones aparecen aquí.</p>'}</div>`;
  }

  /* ---------- Turno, sonido y salir ---------- */
  $('#turno').addEventListener('click', () => {
    abrirSheet(`<div class="sh-head"><h2>¿Quién atiende?</h2><button class="x" data-a="cerrar" aria-label="Cerrar">${ico.x}</button></div>
      <p class="desc">Los pedidos que prepares quedan a tu nombre y los clientes te califican.</p>
      <div class="quien-lista">${EQUIPO.map(m => `<button data-bar="${m.id}" aria-pressed="${m.id === baristaId()}">${avatar(m.id, 52)}<b>${esc(m.nombre)}</b></button>`).join('')}</div>`);
    sheet.onclick = e => {
      if (e.target.closest('[data-a=cerrar]')) return cerrarSheet();
      const b = e.target.closest('[data-bar]'); if (b) { store.set('barista', b.dataset.bar); vibrar(8); cerrarSheet(); toast('Turno de ' + miembro(b.dataset.bar).nombre); renderPanel(); }
    };
  });
  $('#btnSonido').addEventListener('click', () => {
    const on = !sonidoOn(); store.set('sonido', on);
    if (on) campanaPedido();
    toast(on ? 'Sonido activado' : 'Sonido apagado');
    renderPanel();
  });
  $('#salir').addEventListener('click', () => { store.set('personal', false); toast('Sesión cerrada'); location.hash = 'menu'; });

  /* ================= QR DE MESAS ================= */
  function renderMesas() {
    const n = Math.max(1, Math.min(40, +store.get('nMesas', NEGOCIO.mesas)));
    $('#numMesas').value = n;
    const base = location.href.split('#')[0];
    $('#qrGrid').innerHTML = Array.from({ length: n }, (_, i) => `
      <div class="qr-card">
        <img class="l" src="assets/logo.png" alt="">
        <h4>MESA ${i + 1}</h4>
        <p>Escanea y pide sin hacer fila</p>
        <div class="qr">${qrSVG(base + '#mesa-' + (i + 1))}</div>
        <small>${esc(NEGOCIO.nombre)} · ${esc(NEGOCIO.ciudad)}</small>
      </div>`).join('');
  }
  $('#numMesas').addEventListener('change', e => { store.set('nMesas', +e.target.value || NEGOCIO.mesas); renderMesas(); });
  $('#imprimir').addEventListener('click', () => { try { window.print(); } catch { toast('Ábrelo en el navegador para imprimir'); } });

  /* ================= PIN del personal ================= */
  function abrirPIN(destino) {
    let pin = '';
    const largo = NEGOCIO.pinPersonal.length;
    abrirSheet(`
      <div class="sh-head"><h2>Personal</h2><button class="x" data-a="cerrar" aria-label="Cerrar">${ico.x}</button></div>
      <div class="pin"><p class="desc">Ingresa el PIN para abrir la Barra</p>
        <div class="pin-dots" id="pd">${'<i></i>'.repeat(largo)}</div>
        <div class="keypad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map(k => k ? `<button data-k="${k}">${k}</button>` : '<span></span>').join('')}</div>
      </div>`);
    const pintar = () => $$('#pd i').forEach((d, i) => d.classList.toggle('on', i < pin.length));
    sheet.onclick = e => {
      if (e.target.closest('[data-a=cerrar]')) return cerrarSheet();
      const k = e.target.closest('[data-k]')?.dataset.k;
      if (!k) return;
      $('#pd').classList.remove('error'); vibrar(5);
      pin = k === '⌫' ? pin.slice(0, -1) : (pin + k).slice(0, largo);
      pintar();
      if (pin.length < largo) return;
      if (pin === NEGOCIO.pinPersonal) {
        store.set('personal', true); cerrarSheet();
        if (sonidoOn()) campanaPedido();
        location.hash = destino || 'barra';
      } else {
        const d = $('#pd'); void d.offsetWidth; d.classList.add('error'); vibrar([40, 50, 40]);
        setTimeout(() => { pin = ''; pintar(); }, 400);
      }
    };
  }
  /* Mantener presionado el logo 2 segundos abre el acceso del personal */
  let presion;
  const logo = $('#logo');
  logo.addEventListener('pointerdown', () => { presion = setTimeout(() => { vibrar(20); esPersonal() ? location.hash = 'barra' : abrirPIN('barra'); }, 2000); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => logo.addEventListener(ev, () => clearTimeout(presion)));
  logo.addEventListener('contextmenu', e => e.preventDefault());

  /* Para la portada animada */
  window.lmVaso = id => slot3d(prodById(id), { tops: id === 'picante' ? ['tajin'] : [] }, '', 400, 600);
  $('#verIntro').addEventListener('click', () => window.lmIntro && window.lmIntro());

  /* ================= 3D: el vaso del destacado y la escena siguen el mouse o la inclinación ================= */
  if (!reducir) {
    let tx = 0, ty = 0, mx = 0, my = 0, raf3 = 0;
    const paso3 = () => {
      mx += (tx - mx) * .08; my += (ty - my) * .08;
      document.body.style.setProperty('--mx', mx.toFixed(4)); document.body.style.setProperty('--my', my.toFixed(4));
      raf3 = Math.abs(tx - mx) + Math.abs(ty - my) > .001 ? requestAnimationFrame(paso3) : 0;
    };
    const mover3 = (x, y) => { tx = x; ty = y; if (!raf3) raf3 = requestAnimationFrame(paso3); };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mover3(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });
    addEventListener('deviceorientation', e => { if (e.gamma != null) mover3(Math.max(-1, Math.min(1, e.gamma / 30)) * .5, Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * .5); });
  }

  /* ================= Arranque ================= */
  ir();
  /* Desde la landing: pedir/?p=picante abre ese granizado directo */
  {
    const q = new URLSearchParams(location.search).get('p'), prod = q && prodById(q);
    if (prod && vista === 'menu') { history.replaceState(null, '', location.pathname + location.hash); setTimeout(() => abrirProducto(prod), 350); }
  }
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  }
}