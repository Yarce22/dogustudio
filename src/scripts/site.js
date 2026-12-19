// Motion engine ported from the Claude Design export (DCLogic component) to plain DOM.
// Only transform, opacity and clip-path are animated, so every frame stays on the compositor.
const W = window;
const root = document.querySelector('[data-root]');
const A = (s, el) => Array.from((el || root).querySelectorAll(s));
const mq = W.matchMedia('(prefers-reduced-motion: reduce)');
const fine = W.matchMedia('(hover: hover) and (pointer: fine)');
const P = JSON.parse(document.getElementById('dg-projects')?.textContent || '[]');

/* ---------- UI state (menu, project modal, expandable rows) ---------- */
const show = (name, on) => A(`[data-if="${name}"]`).forEach((el) => { el.hidden = !on; });
let menu = false, open = null, pick = null, ret = null, flip = null;

function toggleMenu() {
  menu = !menu;
  show('menu', menu);
  A('[data-on="toggleMenu"][aria-expanded]').forEach((b) => b.setAttribute('aria-expanded', String(menu)));
}

function openProject(i, ev) {
  const t = ev && ev.currentTarget;
  ret = t;
  const h = t && t.closest('[data-flip]');
  flip = (h || t) ? (h || t).getBoundingClientRect() : null;
  open = i; pick = null;
  const m = P[i] || { meta: [] };
  A('[data-m]').forEach((el) => { if (el.dataset.m !== 'meta') el.textContent = m[el.dataset.m] ?? ''; });
  A('template[data-meta]').forEach((tpl) => {
    const dl = tpl.parentElement;
    A(':scope > :not(template)', dl).forEach((n) => n.remove());
    (m.meta || []).forEach((x) => {
      const row = tpl.content.cloneNode(true);
      row.querySelectorAll('[data-x]').forEach((el) => { el.textContent = x[el.dataset.x] ?? ''; });
      dl.appendChild(row);
    });
  });
  P.forEach((_, j) => { show('is' + j, j === i); show('pick' + j, false); });
  show('hasOpen', true);
  flipIn();
}

function close() {
  if (open === null) return;
  open = null;
  show('hasOpen', false);
  if (ret) setTimeout(() => { try { ret.focus(); } catch (e) { /* element gone */ } }, 30);
}

function row(i, ev) {
  if (fine.matches) return openProject(i, ev);
  pick = pick === i ? null : i;
  P.forEach((_, j) => show('pick' + j, j === pick));
}

function flipIn() {
  const r = flip; flip = null;
  const p = root.querySelector('[data-modal-panel]');
  if (!p) return;
  root.querySelector('[data-modal-close]')?.focus({ preventScroll: true });
  if (!r || !p.animate) return;
  if (mq.matches) { p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); return; }
  const b = p.getBoundingClientRect();
  p.animate([
    { transformOrigin: '0 0', transform: `translate(${r.left - b.left}px,${r.top - b.top}px) scale(${r.width / b.width},${r.height / b.height})`, opacity: 0.35 },
    { transformOrigin: '0 0', transform: 'none', opacity: 1 },
  ], { duration: 640, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

root.addEventListener('click', (e) => {
  const el = e.target.closest('[data-on]');
  if (!el) return;
  const k = el.dataset.on, n = +k.replace(/\D/g, '');
  if (k === 'toggleMenu') toggleMenu();
  else if (k === 'close') close();
  else if (k.startsWith('open')) openProject(n, { currentTarget: el });
  else if (k.startsWith('row')) row(n, { currentTarget: el });
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (open !== null) close();
  else if (menu) toggleMenu();
});

/* ---------- Scroll / pointer motion ---------- */
const S = { y: W.scrollY, ty: W.scrollY, exp: -9, last: W.scrollY, vy: 0, mx: -99, my: -99, dx: -99, dy: -99, px: 0, py: 0, ppx: 0, ppy: 0, fx: 0, fy: 0, smooth: false };
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const sg = (t, a, b) => cl((t - a) / (b - a), 0, 1);
const live = () => !mq.matches && W.innerHeight < 1600;
const K = () => { const w = W.innerWidth; return w < 640 ? 0.42 : w < 1024 ? 0.7 : 1; };
const touched = new Set();
const tf = (el, t, o) => { touched.add(el); el.style.transform = t; if (o !== undefined) el.style.opacity = o; };
const cp = (el, v) => { touched.add(el); el.style.clipPath = v; };
const reset = () => touched.forEach((el) => { el.style.transform = ''; el.style.opacity = ''; el.style.clipPath = ''; el.style.strokeDashoffset = ''; });

const fly = A('[data-fly-sec]').map((s) => ({ s, p: A('[data-fly]', s) }));
const pins = A('[data-pin]').map((s) => ({ s, t: s.getAttribute('data-pin'), a: A('[data-a]', s), b: A('[data-b]', s), c: A('[data-c]', s), ch: A('.ch', s), row: s.querySelector('.hrow') }));
const kin = A('[data-kin]').map((s) => ({ s, t: s.getAttribute('data-kin'), ch: A('.ch', s), a: A('[data-a]', s), fl: A('[data-fl]', s), dr: A('[data-draw]', s), u: A('[data-u]', s), bar: A('[data-bar]', s) }));
const skew = A('[data-skew]'), par = A('[data-depth]'), bgs = A('[data-bg]'), bgl = root.querySelector('[data-bgl]'), stack = A('[data-card]');
const dot = root.querySelector('[data-dot]'), dotL = dot && dot.querySelector('b'), pvf = root.querySelector('[data-pv-float]');

function upd() {
  const vh = W.innerHeight, vw = W.innerWidth, k = K(), sy = W.scrollY;
  fly.forEach((f) => {
    const r = f.s.getBoundingClientRect(); if (r.bottom < 0) return;
    const p = cl(-r.top / (r.height * 0.8), 0, 1), x = 300 * k * p;
    f.p.forEach((el) => {
      const d = el.getAttribute('data-fly');
      if (d === 'l') tf(el, `translate3d(${-x}px,0,0) skewX(${-15 * p}deg)`, 1 - p);
      else if (d === 'r') tf(el, `translate3d(${x}px,0,0) skewX(${15 * p}deg)`, 1 - p);
      else tf(el, `scale(${1 + 2 * p})`, 1 - p);
    });
  });
  pins.forEach((Pn) => {
    const r = Pn.s.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return;
    const p = cl(-r.top / Math.max(1, r.height - vh), 0, 1), t = p * 3;
    if (Pn.t === 'split') {
      const x = sg(t, 0, 2) * 42, o = 1 - 0.85 * sg(t, 1.5, 2.5), ci = sg(t, 0.8, 1.8), co = sg(t, 2, 3);
      Pn.a.forEach((e) => tf(e, `translate3d(${-x}vw,0,0)`, o));
      Pn.b.forEach((e) => tf(e, `translate3d(${x}vw,0,0)`, o));
      Pn.c.forEach((e) => tf(e, `scale(${0.5 + 0.5 * ci + co})`, ci * (1 - co)));
    } else if (Pn.t === 'wipe') {
      const w = 100 - 100 * sg(t, 0, 2), e2 = sg(t, 2.4, 3), sc = `scale(${1 + 0.25 * e2})`;
      Pn.a.forEach((e) => { cp(e, `inset(-10% ${w}% -10% 0)`); tf(e, sc, 1 - 0.85 * e2); });
      Pn.b.forEach((e) => tf(e, sc, 1 - 0.85 * e2));
      Pn.c.forEach((e) => { e.style.opacity = sg(t, 0.8, 1.3) * (1 - e2); touched.add(e); });
    } else if (Pn.t === 'scale') {
      const g = sg(t, 0, 3);
      Pn.a.forEach((e) => tf(e, `scale(${1 + 7 * g * g})`, 1 - 0.92 * g));
      Pn.c.forEach((e) => tf(e, `translate3d(0,${30 - 30 * sg(t, 0.5, 1.5) - 20 * sg(t, 2, 3)}px,0)`, sg(t, 0.5, 1.5) * (1 - sg(t, 2, 3))));
    } else if (Pn.t === 'spread') {
      const n = Pn.ch.length, m = (n - 1) / 2, a = sg(t, 0, 2), b = sg(t, 2, 3);
      Pn.ch.forEach((e, i) => {
        const o2 = i - m, ry = +e.getAttribute('data-ry') || 0, rs = +e.getAttribute('data-rs') || 0;
        tf(e, `translate3d(${o2 * 120 * k * a}px,${ry * 300 * k * a}px,0) rotate(${o2 * 25 * a}deg) scale(${1 + rs * 0.5 * a + 1.5 * b})`, 1 - 0.4 * a - 0.5 * b);
      });
    } else if (Pn.t === 'rotate') {
      const n2 = Pn.ch.length, T = p * (3 + n2 * 0.1);
      Pn.ch.forEach((e, i) => {
        const a2 = sg(T, i * 0.15, i * 0.15 + 2), b2 = sg(T, 2 + i * 0.1, 3 + i * 0.1), ea = a2 < 0.5 ? 2 * a2 * a2 : 1 - Math.pow(-2 * a2 + 2, 2) / 2;
        tf(e, `translate3d(0,${(-20 + Math.sin(i) * 40) * k * ea * (1 - b2)}px,0) rotate(${360 * ea + 360 * b2}deg) scale(${1 - 0.6 * b2})`, 1 - 0.75 * b2);
      });
    } else if (Pn.t === 'h' && Pn.row) {
      if (vw < 768) { Pn.row.style.transform = ''; return; }
      tf(Pn.row, `translate3d(${-p * Math.max(0, Pn.row.scrollWidth - vw)}px,0,0)`);
    }
  });
  kin.forEach((Q) => {
    const r = Q.s.getBoundingClientRect(); if (r.top > vh * 1.1 || r.bottom < -vh * 0.2) return;
    const p = cl((vh - r.top) / (vh * 0.62), 0, 1), q = 1 - p;
    if (Q.t === 'wipe') Q.a.forEach((e) => cp(e, `inset(-10% ${q * 100}% -10% 0)`));
    else if (Q.t === 'spin') { const n = Q.ch.length; Q.ch.forEach((e, i) => { const s0 = (i / n) * 0.45, pi = sg(p, s0, s0 + 0.55); tf(e, `translate3d(0,${(1 - pi) * 0.35}em,0) rotate(${(1 - pi) * -360}deg)`, 0.15 + 0.85 * pi); }); }
    else if (Q.t === 'gather') { const m = (Q.ch.length - 1) / 2; Q.ch.forEach((e, i) => { const o3 = i - m; tf(e, `translate3d(${o3 * q * 46 * k}px,${(+e.getAttribute('data-ry') || 0) * q * 90 * k}px,0) rotate(${o3 * q * 14}deg)`, 0.2 + 0.8 * p); }); }
    Q.fl.forEach((e) => { const d = e.getAttribute('data-fl') === 'r' ? 1 : -1; tf(e, `translate3d(${d * q * 220 * k}px,0,0) skewX(${d * q * -14}deg)`, 0.2 + 0.8 * p); });
    Q.dr.forEach((e) => { touched.add(e); e.style.strokeDashoffset = q; });
    Q.bar.forEach((e) => tf(e, `scaleY(${0.04 + 0.96 * sg(p, 0.15, 1)})`));
    Q.u.forEach((e, i) => { const pi = sg(p, i * 0.1, i * 0.1 + 0.6), d = i % 2 ? 1 : -1; tf(e, `perspective(1200px) rotateY(${d * (1 - pi) * 65}deg) rotateX(${(1 - pi) * 28}deg) translate3d(0,${(1 - pi) * 60}px,0)`, 0.25 + 0.75 * pi); });
  });
  const vs = cl(S.vy * 0.35, -12, 12);
  skew.forEach((e) => {
    const r = e.getBoundingClientRect(); if (r.top > vh || r.bottom < 0) return;
    const d = +e.getAttribute('data-skew') || 1, p = (vh - r.top) / (vh + r.height);
    tf(e, `translate3d(${d * (p - 0.5) * vw * 0.5}px,0,0) skewX(${d * vs}deg)`);
  });
  if (par.length && sy < vh * 1.6) {
    const mo = fine.matches ? 1 : 0;
    S.ppx += (S.px - S.ppx) * 0.08; S.ppy += (S.py - S.ppy) * 0.08;
    par.forEach((e) => { const d = +e.getAttribute('data-depth'); tf(e, `translate3d(${S.ppx * d * 70 * mo}px,${-sy * d * (vw < 768 ? 0.35 : 0.6) + S.ppy * d * 45 * mo}px,0)`); });
  }
  if (bgl && bgs.length) {
    let cur = bgs[0];
    bgs.forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.top <= vh * 0.5) cur = e;
      // Only on-screen sections hand their colour to the fixed layer; off-screen ones keep
      // their own background so their text never sits on the wrong colour.
      e.toggleAttribute('data-vis', r.top < vh && r.bottom > 0);
    });
    const c = cur.getAttribute('data-bg');
    if (bgl._c !== c) { bgl._c = c; bgl.style.backgroundColor = c; }
  }
  stack.forEach((e, i) => {
    const nx = stack[i + 1]; if (!nx) return;
    const r = e.getBoundingClientRect(), n = nx.getBoundingClientRect();
    tf(e, `scale(${1 - 0.07 * cl((r.bottom - n.top) / r.height, 0, 1)})`);
  });
}

function point() {
  if (dot) { S.dx += (S.mx - S.dx) * 0.22; S.dy += (S.my - S.dy) * 0.22; dot.style.transform = `translate3d(${S.dx}px,${S.dy}px,0)`; }
  if (pvf) { S.fx += (S.mx - S.fx) * 0.12; S.fy += (S.my - S.fy) * 0.12; pvf.style.transform = `translate3d(${S.fx + 28}px,${S.fy - pvf.offsetHeight / 2}px,0) rotate(${cl((S.mx - S.fx) * 0.05, -8, 8)}deg)`; }
}

function tick() {
  if (S.smooth) {
    S.y += (S.ty - S.y) * 0.11;
    if (Math.abs(S.ty - S.y) < 0.5) { S.y = S.ty; S.smooth = false; }
    S.exp = Math.round(S.y); W.scrollTo(0, S.y);
  }
  const sy = W.scrollY; S.vy += (sy - S.last - S.vy) * 0.18; S.last = sy;
  if (live()) { upd(); if (fine.matches) point(); }
  W.requestAnimationFrame(tick);
}

function mode() { if (live()) root.setAttribute('data-live', ''); else { root.removeAttribute('data-live'); reset(); } }
mode();
mq.addEventListener('change', mode);
W.addEventListener('resize', mode);
W.addEventListener('mousemove', (e) => { S.mx = e.clientX; S.my = e.clientY; S.px = (e.clientX / W.innerWidth) * 2 - 1; S.py = (e.clientY / W.innerHeight) * 2 - 1; });
root.addEventListener('mouseover', (e) => {
  if (!dot) return;
  const t = e.target.closest('a,button,[data-cursor]');
  if (t) { dot.setAttribute('data-active', ''); dotL.textContent = t.getAttribute('data-cursor') || (t.tagName === 'A' ? 'ver' : 'abrir'); }
  else dot.removeAttribute('data-active');
});

// Smooth wheel scrolling for mouse users only; touch and keyboard keep native scroll.
const canSmooth = () => fine.matches && live() && document.documentElement.scrollHeight > W.innerHeight + 80;
W.addEventListener('wheel', (e) => {
  if (!canSmooth() || e.ctrlKey || e.target.closest('.hrow,[data-modal],.mm')) return;
  e.preventDefault();
  if (!S.smooth) { S.smooth = true; S.y = S.ty = W.scrollY; }
  S.ty = cl(S.ty + e.deltaY * (e.deltaMode === 1 ? 32 : 1), 0, document.documentElement.scrollHeight - W.innerHeight);
}, { passive: false });
W.addEventListener('scroll', () => { if (Math.abs(W.scrollY - S.exp) > 3) { S.smooth = false; S.y = S.ty = W.scrollY; } }, { passive: true });

A('[data-mag]').forEach((m) => {
  m.addEventListener('mousemove', (e) => { if (!fine.matches || !live()) return; const r = m.getBoundingClientRect(); tf(m, `translate3d(${(e.clientX - r.left - r.width / 2) * 0.35}px,${(e.clientY - r.top - r.height / 2) * 0.35}px,0)`); });
  m.addEventListener('mouseleave', () => { m.style.transform = ''; });
});
if (pvf) A('[data-pv]').forEach((li) => {
  li.addEventListener('mouseenter', () => { if (fine.matches) pvf.setAttribute('data-show', li.getAttribute('data-pv')); });
  li.addEventListener('mouseleave', () => pvf.removeAttribute('data-show'));
});

const GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/{}#$%';
function scr(el) {
  if (el._r) return;
  const o = el._t || (el._t = el.textContent), n = o.length; let f = 0; el._r = 1;
  (function step() {
    f++;
    const rev = Math.floor(f / 2.2); let s = '';
    for (let i = 0; i < n; i++) { const ch = o[i]; s += i < rev || ch === ' ' ? ch : GL[Math.floor(Math.random() * GL.length)]; }
    el.textContent = s;
    if (rev < n) W.requestAnimationFrame(step); else { el.textContent = o; el._r = 0; }
  })();
}
A('[data-scramble]').forEach((el) => {
  const h = el.closest('[data-scramble-host]') || el;
  h.addEventListener('mouseenter', () => { if (live()) scr(el); });
  h.addEventListener('focusin', () => { if (live()) scr(el); });
});

function cnt(el) {
  const o = el._t || (el._t = el.textContent), m = o.match(/^(\D*)([\d.,]+)(.*)$/);
  if (!m) return;
  const raw = el.getAttribute('data-count') === 'raw', dec = m[2].indexOf(',') > -1;
  const v = parseFloat(m[2].replace(/\./g, '').replace(',', '.')), from = raw ? v - 30 : 0, t0 = performance.now();
  (function st(now) {
    const p = cl((now - t0) / 1700, 0, 1), e = 1 - Math.pow(1 - p, 4), x = from + (v - from) * e;
    let s;
    if (dec) s = x.toFixed(1).replace('.', ',');
    else { s = String(Math.round(x)); if (!raw) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
    el.textContent = m[1] + s + m[3];
    if (p < 1) W.requestAnimationFrame(st); else el.textContent = o;
  })(t0);
}
const io = new IntersectionObserver((es) => es.forEach((en) => {
  if (!en.isIntersecting) return;
  const el = en.target; io.unobserve(el); el.setAttribute('data-in', '');
  if (el.hasAttribute('data-count') && live()) cnt(el);
  if (el.hasAttribute('data-scramble') && !fine.matches && live()) scr(el);
}), { threshold: 0.2 });
A('[data-reveal],[data-count],[data-scramble]').forEach((el) => io.observe(el));

// Page transition: a curtain in the destination's colour covers the screen, then we navigate.
root.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-go]');
  if (!a || a._ok || mq.matches || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const cv = root.querySelector('[data-cover]');
  if (!cv) return;
  e.preventDefault(); e.stopPropagation();
  cv.style.backgroundColor = a.getAttribute('data-go'); cv.setAttribute('data-on', '');
  setTimeout(() => { a._ok = 1; a.click(); setTimeout(() => { a._ok = 0; cv.removeAttribute('data-on'); }, 900); }, 520);
}, true);
// Coming back through the back/forward cache must not leave the curtain down.
W.addEventListener('pageshow', (e) => { if (e.persisted) root.querySelector('[data-cover]')?.removeAttribute('data-on'); });

tick();
