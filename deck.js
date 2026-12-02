(() => {
'use strict';

/* ============ EDIT ME ============ */
const PRESENTER = 'Pranish Uprety';
/* ================================= */

const C = {
  cream: '#FBF1E3', maroon: '#5B1A18', pink: '#E6A0C4', coral: '#FD6467', orange: '#D67236',
  peach: '#F1BB7B', lav: '#C6CDF7', blue: '#7294D4', tan: '#D8A499', gray: '#D9CFC1',
  hand: '#B5461F', plum: '#C2569A',
};
const NS = 'http://www.w3.org/2000/svg';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- stage scaling ---------- */
const stage = $('#stage');
let scale = 1;
function fit() {
  scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit);
fit();

/* ---------- color helpers ---------- */
const hex2rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgb2hex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
const avgColor = cols => { const rs = cols.map(hex2rgb); return rgb2hex([0, 1, 2].map(i => rs.reduce((s, r) => s + r[i], 0) / rs.length)); };

/* ---------- svg + critters ---------- */
function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

function blobPath(r, seed) {
  const n = 14, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r + 2.4 * Math.sin(3 * a + seed) + 1.6 * Math.sin(5 * a + seed * 1.7);
    pts.push([rr * Math.cos(a), rr * Math.sin(a) * 0.96 + 1]);
  }
  const f = v => v.toFixed(1);
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}

const MOUTHS = {
  smile: 'M-10 13 Q0 23 10 13',
  flat: 'M-8 17 L8 17',
  sad: 'M-9 21 Q0 12 9 21',
  open: 'M-7 14 Q0 28 7 14 Z',
};

const SHAPES = {
  pin: 'M0,-46 C26,-46 40,-28 40,-8 C40,18 0,48 0,48 C0,48 -40,18 -40,-8 C-40,-28 -26,-46 0,-46 Z',
  hex: 'M0,-48 L42,-24 L42,24 L0,48 L-42,24 L-42,-24 Z',
  cloud: 'M-32,28 C-52,28 -54,0 -36,-4 C-38,-28 -10,-38 4,-22 C12,-42 44,-36 40,-8 C58,-6 56,28 36,28 Z',
  heart: 'M0,46 C-30,24 -50,6 -50,-14 C-50,-34 -36,-44 -22,-44 C-11,-44 -3,-38 0,-30 C3,-38 11,-44 22,-44 C36,-44 50,-34 50,-14 C50,6 30,24 0,46 Z',
};

function makeCritter(parent, { x = 0, y = 0, r = 50, color = C.blue, mouth = 'smile', label, seed, shape } = {}) {
  seed = seed ?? Math.random() * 10;
  const root = el('g', { transform: `translate(${x},${y})`, class: 'critter-root' }, parent);
  const pop = el('g', { class: 'pop' }, root);
  const sc = el('g', { transform: `scale(${r / 50})` }, pop);
  el('ellipse', { cx: 0, cy: 53, rx: 32, ry: 5, fill: 'rgba(91,26,24,.18)' }, sc);
  const bob = el('g', { class: 'bob', style: `animation-delay:${(-Math.random() * 3).toFixed(2)}s` }, sc);
  const body = el('path', {
    d: SHAPES[shape] || blobPath(46, seed), fill: color, stroke: C.maroon,
    'stroke-width': 4, 'stroke-linejoin': 'round', class: 'body',
  }, bob);
  if (shape === 'hex') {
    [[0, -48], [42, -24], [42, 24], [0, 48], [-42, 24], [-42, -24]]
      .forEach(([cx, cy]) => el('circle', { cx, cy, r: 7, fill: C.cream, stroke: C.maroon, 'stroke-width': 3 }, bob));
  }
  el('ellipse', { cx: -26, cy: 11, rx: 7, ry: 4.5, fill: C.coral, opacity: 0.45 }, bob);
  el('ellipse', { cx: 26, cy: 11, rx: 7, ry: 4.5, fill: C.coral, opacity: 0.45 }, bob);
  const eyes = el('g', { class: 'eyes', style: `animation-delay:${(-Math.random() * 5).toFixed(2)}s` }, bob);
  for (const ex of [-15, 15]) {
    const g = el('g', { transform: `translate(${ex},-8)`, class: 'eye' }, eyes);
    el('ellipse', { rx: 9.5, ry: 11, fill: '#fff', stroke: C.maroon, 'stroke-width': 2.6 }, g);
    const p = el('g', { class: 'pupil' }, g);
    el('circle', { r: 5, fill: C.maroon }, p);
    el('circle', { r: 1.7, cx: 1.6, cy: -2, fill: '#fff' }, p);
  }
  const m = el('path', {
    d: MOUTHS[mouth], fill: mouth === 'open' ? C.maroon : 'none', stroke: C.maroon,
    'stroke-width': 3.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, bob);
  if (label) { const t = el('text', { x: 0, y: r + 42, class: 'clabel' }, root); t.textContent = label; }
  return {
    root, pop, body, x, y, r,
    setColor(c) { body.setAttribute('fill', c); },
    setMouth(k) { m.setAttribute('d', MOUTHS[k]); m.setAttribute('fill', k === 'open' ? C.maroon : 'none'); },
  };
}

function popIn(critters, start = 0, gap = 90) {
  return anime({
    targets: critters.map(c => c.pop), scale: [0, 1],
    delay: anime.stagger(gap, { start }), easing: 'spring(1, 90, 9, 0)',
  });
}
function squish(c) {
  anime({ targets: c.pop, scale: [1.16, 1], duration: 600, easing: 'easeOutElastic(1, .5)' });
}

/* ---------- rough.js helpers ---------- */
const sketch = (svg, kind, ...args) => {
  const opts = Object.assign({ stroke: C.maroon, strokeWidth: 3.2, roughness: 1.3, bowing: 1.3 }, args.pop());
  return rough.svg(svg)[kind](...args, opts);
};
function drawOn(g, { duration = 800, delay = 0 } = {}) {
  const paths = g.tagName === 'path' ? [g] : $$('path', g);
  paths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  return anime({ targets: paths, strokeDashoffset: 0, duration, delay: anime.stagger(50, { start: delay }), easing: 'easeInOutQuad' });
}
function drawGraph(svg, nodes, edges, { edgeDelay = 0, nodeDelay = 200, r = 50 } = {}) {
  const eg = el('g', { class: 'edges' }, svg);
  const ng = el('g', { class: 'nodes' }, svg);
  const edgeEls = edges.map(([a, b]) => {
    const A = nodes[a], B = nodes[b];
    const g = sketch(svg, 'line', A.x, A.y, B.x, B.y, {});
    eg.appendChild(g);
    return g;
  });
  edgeEls.forEach((g, i) => drawOn(g, { delay: edgeDelay + i * 60 }));
  const critters = nodes.map(n => makeCritter(ng, { r, ...n }));
  critters.forEach(c => { c.pop.style.transform = 'scale(0)'; });
  popIn(critters, nodeDelay);
  return { critters, edgeEls, eg, ng };
}

/* ---------- hand-drawn annotations (Rough.js) ---------- */
function layer(slide, kind) {
  let l = $(`:scope > svg.annot-${kind}`, slide);
  if (!l) {
    l = el('svg', { class: `annot-${kind}`, viewBox: '0 0 1920 1080', width: 1920, height: 1080 });
    kind === 'under' ? slide.prepend(l) : slide.appendChild(l);
  }
  return l;
}
function annotate(target, { type = 'underline', color = C.coral, pad = 12 } = {}) {
  const slide = target.closest('.slide');
  const r = target.getBoundingClientRect(), sr = slide.getBoundingClientRect();
  const x = (r.left - sr.left) / scale, y = (r.top - sr.top) / scale, w = r.width / scale, h = r.height / scale;
  const svg = layer(slide, 'over');
  const o = { stroke: color, strokeWidth: 5, roughness: 1.6 };
  let g;
  if (type === 'underline') g = sketch(svg, 'line', x - 4, y + h + 2, x + w + 4, y + h + 6, { ...o, bowing: 2 });
  else if (type === 'box') g = sketch(svg, 'rectangle', x - pad, y - pad, w + pad * 2, h + pad * 2, o);
  else if (type === 'circle') g = sketch(svg, 'ellipse', x + w / 2, y + h / 2, w + pad * 4, h + pad * 3, o);
  svg.appendChild(g);
  drawOn(g, { duration: 700 });
  return g;
}

/* ---------- KaTeX ---------- */
$$('[data-tex]').forEach(e => katex.render(e.dataset.tex, e, {
  displayMode: e.classList.contains('display'), trust: true, strict: false, throwOnError: false,
}));

/* ---------- static critters in cards ---------- */
$$('svg.critter-slot').forEach((svg, i) => makeCritter(svg, { color: svg.dataset.color, shape: svg.dataset.shape, seed: i * 2.3 }));

/* ---------- small static scenes: <svg data-scene="name"> ---------- */
function miniGraph(svg, nodes, edges, lineOpts = {}) {
  const eg = el('g', {}, svg);
  edges.forEach(([a, b]) => eg.appendChild(sketch(svg, 'line', nodes[a].x, nodes[a].y, nodes[b].x, nodes[b].y, { strokeWidth: 3, ...lineOpts })));
  return nodes.map(n => makeCritter(svg, n));
}
function svgText(svg, x, y, txt, size = 44, fill = C.maroon) {
  const t = el('text', { x, y, fill, 'text-anchor': 'middle', 'dominant-baseline': 'central', style: `font:900 ${size}px Fraunces, serif` }, svg);
  t.textContent = txt;
  return t;
}
function flag(svg, x, y, dashed) {
  el('line', { x1: x, y1: y, x2: x, y2: y - 56, stroke: C.maroon, 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
  el('path', {
    d: `M${x},${y - 56} L${x + 34},${y - 46} L${x},${y - 36} Z`, fill: dashed ? 'none' : '#C8312F',
    stroke: '#C8312F', 'stroke-width': 3, 'stroke-dasharray': dashed ? '5 4' : 'none', 'stroke-linejoin': 'round',
  }, svg);
}
function travelingDot(svg, a, b, color = C.cream) {
  const d = el('circle', { cx: a.x, cy: a.y, r: 11, fill: color, stroke: C.maroon, 'stroke-width': 3 }, svg);
  anime({ targets: d, cx: [a.x, b.x], cy: [a.y, b.y], duration: 1400, loop: true, easing: 'easeInOutSine' });
}
const PURPLE = mix(C.coral, C.blue, 0.5);

const SCENES = {
  selfloop(svg) {
    svg.appendChild(sketch(svg, 'path', 'M122,78 C90,0 210,0 178,78', { stroke: C.coral, strokeWidth: 6, roughness: 0.8 }));
    el('path', { d: 'M170,64 L180,82 L190,62', fill: 'none', stroke: C.coral, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    makeCritter(svg, { x: 150, y: 112, r: 42, color: C.peach });
  },
  degree(svg) {
    const hub = { x: 150, y: 92 };
    const pal = [C.coral, C.peach, C.lav, C.tan, C.pink, C.orange, C.blue, C.peach];
    pal.forEach((c, i) => {
      const a = (i / pal.length) * Math.PI * 2, x = hub.x + 108 * Math.cos(a), y = hub.y + 62 * Math.sin(a);
      svg.appendChild(sketch(svg, 'line', hub.x, hub.y, x, y, { strokeWidth: 2.5 }));
      el('circle', { cx: x, cy: y, r: 11, fill: c, stroke: C.maroon, 'stroke-width': 3 }, svg);
    });
    makeCritter(svg, { ...hub, r: 34, color: C.blue, mouth: 'open' });
  },
  shared(svg) {
    [60, 150, 240].forEach((x, i) => {
      el('rect', { x: x - 24, y: 12, width: 48, height: 44, rx: 10, fill: C.peach, stroke: C.maroon, 'stroke-width': 3 }, svg);
      svgText(svg, x, 35, 'W', 30);
      makeCritter(svg, { x, y: 118, r: 34, color: [C.coral, C.lav, C.tan][i] });
    });
  },
  relu(svg) {
    svg.appendChild(sketch(svg, 'line', 30, 140, 280, 140, { strokeWidth: 3 }));
    svg.appendChild(sketch(svg, 'line', 155, 158, 155, 14, { strokeWidth: 3 }));
    svg.appendChild(sketch(svg, 'linearPath', [[34, 136], [155, 136], [270, 24]], { stroke: C.plum, strokeWidth: 8, roughness: 0.6 }));
  },
  oversmooth(svg) {
    const nodes = [45, 115, 185, 255].map(x => ({ x, y: 96, r: 30, color: PURPLE, mouth: 'flat' }));
    miniGraph(svg, nodes, [[0, 1], [1, 2], [2, 3]]);
  },
  scale(svg) {
    const c = { x: 150, y: 88 };
    const ring1 = [...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2; return { x: c.x + 62 * Math.cos(a), y: c.y + 40 * Math.sin(a), a }; });
    ring1.forEach(p => {
      svg.appendChild(sketch(svg, 'line', c.x, c.y, p.x, p.y, { strokeWidth: 2 }));
      [-0.25, 0.25].forEach(da => {
        const x = c.x + 128 * Math.cos(p.a + da), y = c.y + 76 * Math.sin(p.a + da);
        el('line', { x1: p.x, y1: p.y, x2: x, y2: y, stroke: C.maroon, 'stroke-width': 2, opacity: 0.6 }, svg);
        el('circle', { cx: x, cy: y, r: 6, fill: C.tan, stroke: C.maroon, 'stroke-width': 2 }, svg);
      });
      el('circle', { cx: p.x, cy: p.y, r: 9, fill: C.peach, stroke: C.maroon, 'stroke-width': 2.5 }, svg);
    });
    makeCritter(svg, { ...c, r: 26, color: C.blue, mouth: 'open' });
  },
  hetero(svg) {
    miniGraph(svg, [{ x: 80, y: 100, r: 40, color: C.coral }, { x: 220, y: 100, r: 40, color: C.blue, mouth: 'sad' }], [[0, 1]], { strokeWidth: 4 });
    el('rect', { x: 124, y: 72, width: 52, height: 52, rx: 26, fill: C.cream, stroke: C.maroon, 'stroke-width': 3 }, svg);
    svgText(svg, 150, 98, '≠', 40);
  },
  privacy(svg) {
    const c = { x: 150, y: 100 };
    const f = [{ x: 50, y: 58 }, { x: 250, y: 58 }, { x: 55, y: 148 }, { x: 245, y: 148 }];
    f.forEach(p => svg.appendChild(sketch(svg, 'line', c.x, c.y, p.x, p.y, { strokeWidth: 2.5 })));
    f.forEach(p => makeCritter(svg, { ...p, r: 24, color: C.pink }));
    makeCritter(svg, { ...c, r: 36, color: C.gray, mouth: 'flat' });
    el('circle', { cx: c.x, cy: c.y, r: 50, fill: 'none', stroke: C.maroon, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, svg);
    svgText(svg, 150, 26, '?', 44, '#C8312F');
  },
  guilt(svg) {
    miniGraph(svg, [{ x: 85, y: 110, r: 38, color: C.tan, mouth: 'flat' }, { x: 215, y: 110, r: 38, color: C.lav, mouth: 'sad' }], [[0, 1]], { strokeWidth: 4 });
    flag(svg, 110, 76);
    flag(svg, 240, 76, true);
  },
  echo(svg) {
    const nodes = [...Array(6)].map((_, i) => {
      const a = i / 6 * Math.PI * 2 - Math.PI / 2;
      return { x: 150 + 105 * Math.cos(a), y: 90 + 58 * Math.sin(a), r: 22, color: C.coral };
    });
    miniGraph(svg, nodes, nodes.map((_, i) => [i, (i + 1) % 6]));
  },
  noorder(svg) {
    const nodes = [{ x: 150, y: 40, r: 28, color: C.coral }, { x: 70, y: 130, r: 28, color: C.blue }, { x: 230, y: 130, r: 28, color: C.peach }];
    miniGraph(svg, nodes, [[0, 1], [1, 2], [0, 2]]);
    nodes.forEach(n => {
      const g = el('g', { transform: `translate(${n.x + 28},${n.y - 26})` }, svg);
      el('circle', { r: 16, fill: C.cream, stroke: C.maroon, 'stroke-width': 3 }, g);
      el('text', { class: 'badge-t' }, g).textContent = '?';
    });
  },
  messages(svg) {
    const a = { x: 60, y: 90 }, b = { x: 240, y: 90 };
    miniGraph(svg, [{ ...a, r: 38, color: C.coral, mouth: 'open' }, { ...b, r: 38, color: C.lav }], [[0, 1]], { strokeWidth: 4 });
    travelingDot(svg, a, b, C.coral);
  },
  attention(svg) {
    const c = { x: 150, y: 88 };
    const nb = [{ x: 40, y: 30, w: 16 }, { x: 260, y: 30, w: 7 }, { x: 40, y: 150, w: 4 }, { x: 260, y: 150, w: 2 }];
    nb.forEach(n => el('line', { x1: c.x, y1: c.y, x2: n.x, y2: n.y, stroke: C.maroon, 'stroke-width': n.w, 'stroke-linecap': 'round' }, svg));
    nb.forEach((n, i) => makeCritter(svg, { ...n, r: 22, color: [C.coral, C.peach, C.lav, C.gray][i] }));
    makeCritter(svg, { ...c, r: 34, color: C.blue });
  },
};
$$('svg[data-scene]').forEach(svg => SCENES[svg.dataset.scene](svg));

/* ---------- slide engine ---------- */
const slides = $$('.slide');
const hooks = {};
let cur = -1, step = 0;
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
const every = (fn, ms) => timers.push(setInterval(fn, ms));
function clearTimers() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }

const stepsOf = s => Math.max(hooks[s.id]?.steps || 0, 0, ...$$('[data-step]', s).map(e => +e.dataset.step));

function resetSlide(s) {
  $$('.enter, [data-step]', s).forEach(e => { anime.remove(e); e.style.opacity = 0; e.style.transform = ''; });
  $$(':scope > svg.annot-over, :scope > svg.annot-under', s).forEach(l => l.remove());
}

function rise(targets, start = 0, gap = 110) {
  if (!targets.length) return;
  anime({
    targets, opacity: [0, 1], translateY: [28, 0],
    delay: anime.stagger(gap, { start }), duration: 800, easing: 'easeOutQuart',
    complete: () => targets.forEach(t => { t.style.transform = ''; }),
  });
}

function reveal(s, k) {
  const els = $$(`[data-step="${k}"]`, s);
  rise(els);
  els.filter(e => e.dataset.annot).forEach(e => later(() => {
    const tgts = e.dataset.annotTarget ? $$(e.dataset.annotTarget, s) : [e];
    tgts.forEach(t => annotate(t, { type: e.dataset.annot, color: C[e.dataset.annotColor] || C.coral }));
  }, 850));
}

function go(i) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  if (cur >= 0) {
    const old = slides[cur];
    old.classList.remove('active');
    hooks[old.id]?.leave?.(old);
  }
  clearTimers();
  cur = i; step = 0;
  const s = slides[i];
  resetSlide(s);
  s.classList.add('active');
  rise($$('.enter', s), 100);
  hooks[s.id]?.enter?.(s);
  renderProgress();
  history.replaceState(null, '', '#' + (i + 1));
}

function next() {
  startTimer();
  const s = slides[cur];
  if (step < stepsOf(s)) {
    step++;
    reveal(s, step);
    hooks[s.id]?.step?.(step, s);
  } else if (cur < slides.length - 1) go(cur + 1);
}
function prev() {
  if (step > 0) go(cur);
  else go(cur - 1);
}

/* ---------- footer + progress ---------- */
$('#footer .who').textContent = PRESENTER;
function renderProgress() {
  const svg = $('#progress');
  svg.innerHTML = '';
  const n = slides.length, gap = 40, w = (n - 1) * gap + 40;
  svg.setAttribute('viewBox', `0 0 ${w} 40`);
  svg.setAttribute('width', w);
  el('line', { x1: 20, y1: 20, x2: w - 20, y2: 20, stroke: C.maroon, 'stroke-width': 3, opacity: 0.35 }, svg);
  for (let k = 0; k < n; k++) {
    const isCur = k === cur;
    el('circle', {
      cx: 20 + k * gap, cy: 20, r: isCur ? 14 : 8,
      fill: isCur ? C.coral : k < cur ? C.maroon : C.cream,
      stroke: C.maroon, 'stroke-width': 3,
    }, svg);
  }
}

/* ---------- timer ---------- */
const timerEl = $('#timer');
let t0 = null;
function startTimer() { if (t0 === null) t0 = Date.now(); }
setInterval(() => {
  if (t0 === null) { timerEl.textContent = '0:00'; return; }
  const sec = Math.floor((Date.now() - t0) / 1000);
  timerEl.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  timerEl.classList.toggle('warn', sec >= 540);
}, 250);

/* ---------- input ---------- */
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
  else if (k === 'Home') go(0);
  else if (k === 'End') go(slides.length - 1);
  else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  else if (k === 't' || k === 'T') timerEl.classList.toggle('show');
  else if (k === 'r' || k === 'R') t0 = null;
  else if (k === 'b' || k === 'B' || k === '.') $('#blank').classList.toggle('show');
  else if (k === 'h' || k === 'H' || k === '?') $('#help').classList.toggle('show');
});
stage.addEventListener('click', e => {
  if (e.target.closest('.interactive, a')) return;
  next();
});
stage.addEventListener('contextmenu', e => { e.preventDefault(); prev(); });

let idleT;
let mouse = null, mouseDirty = false;
addEventListener('mousemove', e => {
  document.body.classList.remove('idle');
  clearTimeout(idleT);
  idleT = setTimeout(() => document.body.classList.add('idle'), 2500);
  mouse = [e.clientX, e.clientY];
  mouseDirty = true;
});
(function eyeLoop() {
  if (mouseDirty && cur >= 0) {
    mouseDirty = false;
    $$('.eye', slides[cur]).forEach(eye => {
      const r = eye.getBoundingClientRect();
      const dx = mouse[0] - (r.left + r.width / 2), dy = mouse[1] - (r.top + r.height / 2);
      const L = Math.hypot(dx, dy) || 1, m = Math.min(4, L / 30);
      eye.querySelector('.pupil').setAttribute('transform', `translate(${(dx / L * m).toFixed(2)},${(dy / L * m).toFixed(2)})`);
    });
  }
  requestAnimationFrame(eyeLoop);
})();

/* =====================================================================
   SLIDE HOOKS
   ===================================================================== */

/* 1 · title: hotel-facade frame + a graph whose critters gossip */
hooks['s-title'] = {
  enter(s) {
    const svg = $('.deco', s);
    svg.innerHTML = '';
    drawOn(svg.appendChild(sketch(svg, 'rectangle', 44, 40, 1832, 948, { strokeWidth: 5, roughness: 1 })), { duration: 1400 });
    drawOn(svg.appendChild(sketch(svg, 'rectangle', 64, 60, 1792, 908, { strokeWidth: 2.5, roughness: 1.2 })), { duration: 1400, delay: 200 });
    const nodes = [
      { x: 1290, y: 300, color: C.coral }, { x: 1560, y: 200, color: C.blue }, { x: 1770, y: 400, color: C.peach },
      { x: 1490, y: 500, color: C.lav }, { x: 1270, y: 690, color: C.orange }, { x: 1590, y: 780, color: C.cream },
      { x: 1790, y: 680, color: C.tan },
    ];
    const edges = [[0, 1], [1, 2], [0, 3], [1, 3], [2, 3], [3, 4], [3, 5], [5, 6], [2, 6], [4, 5]];
    const { critters } = drawGraph(svg, nodes, edges, { r: 66, edgeDelay: 500, nodeDelay: 700 });
    const dots = el('g', {}, svg);
    later(() => annotate($('#t-graphs', s), { type: 'underline', color: C.maroon }), 1400);
    every(() => {
      let [a, b] = edges[Math.floor(Math.random() * edges.length)];
      if (Math.random() < 0.5) [a, b] = [b, a];
      const A = nodes[a], B = nodes[b];
      const d = el('circle', { cx: A.x, cy: A.y, r: 14, fill: C.cream, stroke: C.maroon, 'stroke-width': 4 }, dots);
      anime({
        targets: d, cx: B.x, cy: B.y, duration: 1000, easing: 'easeInOutSine',
        complete: () => { d.remove(); squish(critters[b]); },
      });
    }, 700);
  },
};

/* 3 · grid vs graph */
hooks['s-euclid'] = {
  enter(s) {
    const g = $('#grid-svg', s);
    g.innerHTML = '';
    const cols = 11, rows = 5, cs = 60, ox = 50, oy = 15;
    const pal = [C.pink, C.lav, C.peach, C.tan, C.blue, C.coral];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      el('rect', {
        x: ox + c * cs, y: oy + r * cs, width: cs - 4, height: cs - 4, rx: 6,
        fill: pal[(r * 7 + c * 3 + ((r * c) % 4)) % pal.length], opacity: 0.8,
      }, g);
    }
    const k = el('g', {}, g);
    k.appendChild(sketch(g, 'rectangle', ox - 6, oy - 6, cs * 3 + 8, cs * 3 + 8, { strokeWidth: 7, roughness: 0.8 }));
    el('rect', { x: ox + cs + 8, y: oy + cs + 8, width: cs - 20, height: cs - 20, rx: 6, fill: C.maroon }, k);
    const path = [[0, 0], [2, 0], [4, 0], [6, 0], [8, 0], [8, 2], [6, 2], [4, 2], [2, 2], [0, 2]];
    anime({
      targets: k, loop: true, easing: 'easeInOutQuad',
      keyframes: path.map(([c, r]) => ({ translateX: c * cs, translateY: r * cs, duration: 650 })),
    });

    const ne = $('#ne-svg', s);
    ne.innerHTML = '';
  },
  step(k, s) {
    if (k !== 1) return;
    const ne = $('#ne-svg', s);
    const nodes = [
      { x: 380, y: 160, color: C.coral }, { x: 200, y: 70, color: C.blue }, { x: 560, y: 60, color: C.peach },
      { x: 150, y: 260, color: C.lav }, { x: 610, y: 260, color: C.orange }, { x: 390, y: 300, color: C.tan },
      { x: 50, y: 150, color: C.pink }, { x: 720, y: 150, color: C.blue },
    ];
    const edges = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [2, 7], [4, 7], [3, 5]];
    const { critters } = drawGraph(ne, nodes, edges, { r: 36, edgeDelay: 300, nodeDelay: 400 });
    const deg = nodes.map((_, i) => edges.filter(e => e.includes(i)).length);
    critters.forEach((c, i) => {
      const b = el('g', { transform: `translate(${c.x + 32},${c.y - 32})`, opacity: 0 }, ne);
      el('circle', { r: 19, fill: C.cream, stroke: C.maroon, 'stroke-width': 3 }, b);
      el('text', { class: 'badge-t' }, b).textContent = deg[i];
      anime({ targets: b, opacity: 1, delay: 900 + i * 80, duration: 400, easing: 'linear' });
    });
  },
};

/* 4 · graph as data + permutation */
hooks['s-data'] = {
  enter(s) {
    const svg = $('#data-svg', s);
    svg.innerHTML = '';
    const names = ['Ada', 'Bo', 'Cy', 'Dot'];
    const nodes = [
      { x: 160, y: 140, color: C.coral, label: 'Ada' }, { x: 580, y: 110, color: C.blue, label: 'Bo' },
      { x: 360, y: 340, color: C.peach, label: 'Cy' }, { x: 640, y: 470, color: C.lav, label: 'Dot' },
    ];
    const edges = [[0, 1], [0, 2], [1, 2], [2, 3]];
    const { critters } = drawGraph(svg, nodes, edges, { r: 62, edgeDelay: 300, nodeDelay: 400 });
    const badges = critters.map((c, i) => {
      const b = el('g', { transform: `translate(${c.x + 58},${c.y - 56})` }, svg);
      el('circle', { r: 24, fill: C.cream, stroke: C.maroon, 'stroke-width': 3 }, b);
      const t = el('text', { class: 'badge-t' }, b);
      t.textContent = i + 1;
      return { b, t };
    });
    const adj = (a, b) => edges.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
    const m = $('#matrix', s);
    const build = order => {
      m.innerHTML = '';
      const add = (cls, txt) => { const d = document.createElement('div'); d.className = cls; d.textContent = txt; m.appendChild(d); return d; };
      add('hdr', '');
      order.forEach(i => add('hdr', names[i]));
      order.forEach(i => {
        add('hdr', names[i]);
        order.forEach(j => { const v = adj(i, j) ? 1 : 0; add('cell' + (v ? ' one' : ''), v); });
      });
    };
    build([0, 1, 2, 3]);
    this.shuffle = () => {
      const order = [2, 3, 1, 0];
      const parts = $$('.cell, .hdr', m);
      anime({
        targets: parts, rotateY: [0, 90], duration: 260, delay: anime.stagger(18), easing: 'easeInQuad',
        complete: () => {
          build(order);
          anime({ targets: $$('.cell, .hdr', m), rotateY: [90, 0], duration: 320, delay: anime.stagger(18), easing: 'easeOutQuad' });
        },
      });
      order.forEach((node, pos) => later(() => { badges[node].t.textContent = pos + 1; squish(critters[node]); }, 300 + pos * 120));
    };
  },
  step(k) { if (k === 1) this.shuffle(); },
};

/* 5 · message passing */
hooks['s-mp'] = {
  enter(s) {
    const svg = $('#mp-svg', s);
    svg.innerHTML = '';
    $$('.mstep', s).forEach(m => m.classList.remove('on'));
    const ctr = { x: 450, y: 320 };
    const nb = [
      { x: 120, y: 100, color: C.coral }, { x: 780, y: 100, color: C.blue },
      { x: 120, y: 540, color: C.peach }, { x: 780, y: 540, color: C.lav },
    ];
    const nodes = [{ ...ctr, color: C.gray, label: 'you', mouth: 'flat', r: 74 }, ...nb.map(n => ({ ...n, r: 60 }))];
    const { critters } = drawGraph(svg, nodes, nb.map((_, i) => [0, i + 1]), { r: 60, edgeDelay: 300, nodeDelay: 300 });
    const blend = avgColor(nb.map(n => n.color));
    const dotLayer = el('g', {}, svg);
    let dots = [], merged = null, meanLabel = null;
    this.go = k => {
      $$('.mstep', s).forEach(m => m.classList.toggle('on', +m.dataset.k === k));
      if (k === 1) {
        dots = nb.map((n, i) => {
          const d = el('circle', { cx: n.x, cy: n.y, r: 20, fill: n.color, stroke: C.maroon, 'stroke-width': 4 }, dotLayer);
          const dx = n.x - ctr.x, dy = n.y - ctr.y, L = Math.hypot(dx, dy);
          critters[i + 1].setMouth('open');
          anime({
            targets: d, cx: ctr.x + dx / L * 130, cy: ctr.y + dy / L * 130,
            duration: 1100, delay: i * 120, easing: 'easeInOutCubic',
            complete: () => critters[i + 1].setMouth('smile'),
          });
          return d;
        });
      } else if (k === 2) {
        const mx = ctr.x, my = 150;
        anime({ targets: dots, cx: mx, cy: my, r: 12, duration: 900, easing: 'easeInOutCubic' });
        later(() => {
          dots.forEach(d => d.remove());
          merged = el('circle', { cx: mx, cy: my, r: 32, fill: blend, stroke: C.maroon, 'stroke-width': 4 }, dotLayer);
          meanLabel = el('text', { x: mx + 52, y: my + 12, class: 'clabel', style: 'text-anchor:start' }, dotLayer);
          meanLabel.textContent = 'mean';
          anime({ targets: [merged, meanLabel], opacity: [0, 1], duration: 500, easing: 'linear' });
        }, 950);
      } else if (k === 3 && merged) {
        if (meanLabel) anime({ targets: meanLabel, opacity: 0, duration: 300, easing: 'linear' });
        anime({
          targets: merged, cy: ctr.y, r: 0, duration: 800, easing: 'easeInCubic',
          complete: () => {
            anime({ targets: critters[0].body, fill: [C.gray, blend], duration: 700, easing: 'easeOutQuad' });
            critters[0].setMouth('smile');
            squish(critters[0]);
          },
        });
      }
    };
  },
  steps: 4,
  step(k) { this.go(k); },
};

/* 7 · live GCN demo */
hooks['s-demo'] = {
  steps: 4,
  enter(s) {
    const svg = $('#demo-svg', s);
    svg.innerHTML = '';
    svg.classList.add('interactive');
    const P = [[110, 190], [330, 90], [250, 380], [500, 240], [420, 580], [650, 440],
      [790, 300], [950, 120], [960, 420], [1090, 260], [820, 610], [1080, 590]];
    const E = [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1], [3, 5], [4, 5], [1, 3],
      [6, 8], [7, 8], [8, 9], [8, 10], [6, 7], [9, 11], [10, 11], [7, 9], [5, 6], [4, 10]];
    const N = P.length;
    const A = [...Array(N)].map((_, i) => [...Array(N)].map((_, j) => (i === j ? 1 : 0)));
    E.forEach(([a, b]) => { A[a][b] = A[b][a] = 1; });
    const d = A.map(r => r.reduce((x, y) => x + y, 0));
    const labels = Array(N).fill(0);
    labels[2] = 1; labels[8] = 2;

    const ringLayer = el('g', {}, svg);
    const { critters } = drawGraph(svg, P.map(([x, y]) => ({ x, y, color: C.gray })), E, { r: 52, edgeDelay: 200, nodeDelay: 300 });
    svg.insertBefore(ringLayer, svg.querySelector('.nodes'));

    const prop = H => H.map((_, i) => {
      let p = 0, b = 0;
      for (let j = 0; j < N; j++) if (A[i][j]) { const w = 1 / Math.sqrt(d[i] * d[j]); p += w * H[j][0]; b += w * H[j][1]; }
      return [p, b];
    });
    const compute = k => {
      let H = labels.map(l => (l === 1 ? [1, 0] : l === 2 ? [0, 1] : [0, 0]));
      for (let t = 0; t < k; t++) H = prop(H);
      return H;
    };
    let shownK = 0;
    const render = k => {
      shownK = k;
      compute(k).forEach(([p, b], i) => {
        const m = p + b;
        const col = m < 1e-6 ? C.gray : mix(C.gray, mix(C.coral, C.blue, b / m), Math.min(1, m / 0.2));
        critters[i].setColor(col);
        critters[i].setMouth(k >= 8 ? 'flat' : 'smile');
      });
      ringLayer.innerHTML = '';
      labels.forEach((l, i) => {
        if (!l) return;
        el('circle', {
          cx: P[i][0], cy: P[i][1], r: 70, fill: 'none', stroke: C.maroon,
          'stroke-width': 4, 'stroke-dasharray': '12 9',
        }, ringLayer);
      });
      $('#demo-k', s).textContent = k;
    };
    const status = $('#demo-status', s);
    const MSG = {
      0: 'Can the graph fill in the rest?',
      1: 'Friends get a hint',
      2: '<span class="good">Teams emerge ✓</span><br>bridges stay unsure',
      8: 'The teams start to blur…',
      64: '<span class="bad">Over-smoothing ✗</span><br>everyone looks the same',
    };
    const say = k => {
      anime({
        targets: status, opacity: [1, 0], duration: 150, easing: 'linear',
        complete: () => { status.innerHTML = MSG[k] ?? `${k} layers`; anime({ targets: status, opacity: [0, 1], duration: 300, easing: 'linear' }); },
      });
    };
    status.innerHTML = MSG[0];
    render(0);

    critters.forEach((c, i) => c.root.addEventListener('click', e => {
      e.stopPropagation();
      labels[i] = (labels[i] + 1) % 3;
      render(shownK);
      squish(c);
    }));

    const K = [0, 1, 2, 8, 64];
    this.go = idx => {
      const from = shownK, to = K[idx];
      const o = { k: from };
      anime({
        targets: o, k: to, duration: to - from > 10 ? 2600 : 700, easing: 'easeInOutSine',
        update: () => { const r = Math.round(o.k); if (r !== shownK) render(r); },
        complete: () => render(to),
      });
      say(to);
      critters.forEach((c, i) => later(() => squish(c), i * 30));
    };
  },
  step(k) { this.go(k); },
};

/* 8 · GAT attention weights */
hooks['s-gat'] = {
  steps: 3,
  enter(s) {
    const svg = $('#gat-svg', s);
    svg.innerHTML = '';
    const mode = $('#gat-mode', s);
    mode.textContent = 'GCN: weights fixed by the graph';
    mode.classList.remove('gat');
    const ctr = { x: 430, y: 300 };
    const nb = [
      { x: 110, y: 90, color: C.coral, label: 'best friend' }, { x: 750, y: 90, color: C.peach, label: 'lab partner' },
      { x: 110, y: 500, color: C.lav, label: 'gym buddy' }, { x: 750, y: 500, color: C.gray, label: 'spam bot' },
    ];
    const lines = el('g', {}, svg), pills = el('g', {}, svg), ng = el('g', {}, svg);
    const width = w => 6 + 56 * w;
    const w0 = [0.25, 0.25, 0.25, 0.25], w1 = [0.55, 0.25, 0.15, 0.05];
    const L = nb.map(n => el('line', {
      x1: ctr.x, y1: ctr.y, x2: n.x, y2: n.y, stroke: C.maroon, 'stroke-width': width(0.25), 'stroke-linecap': 'round', opacity: 0.85,
    }, lines));
    const T = nb.map(n => {
      const g = el('g', { transform: `translate(${(ctr.x + n.x) / 2},${(ctr.y + n.y) / 2})` }, pills);
      el('rect', { x: -62, y: -28, width: 124, height: 56, rx: 28, fill: C.cream, stroke: C.maroon, 'stroke-width': 3 }, g);
      const t = el('text', { class: 'wlabel' }, g);
      t.textContent = '0.25';
      return t;
    });
    const me = makeCritter(ng, { ...ctr, r: 70, color: C.blue, label: 'you' });
    const cs = nb.map(n => makeCritter(ng, { ...n, r: 54 }));
    [me, ...cs].forEach(c => { c.pop.style.transform = 'scale(0)'; });
    popIn([me, ...cs], 300);
    anime({ targets: [...L, ...pills.children], opacity: [0, 0.9], duration: 600, delay: 200, easing: 'linear' });

    this.go = k => {
      if (k !== 1) return;
      mode.textContent = 'GAT: weights learned from features';
      mode.classList.add('gat');
      const o = { t: 0 };
      anime({
        targets: o, t: 1, duration: 1400, easing: 'easeInOutCubic',
        update: () => nb.forEach((_, i) => {
          const w = w0[i] + (w1[i] - w0[i]) * o.t;
          L[i].setAttribute('stroke-width', width(w));
          T[i].textContent = w.toFixed(2);
        }),
      });
      cs[0].setMouth('open'); squish(cs[0]);
      cs[3].setMouth('sad');
      later(() => cs[0].setMouth('smile'), 1500);
    };
  },
  step(k) { this.go(k); },
};

/* 9 · code: bars + GCN → GAT swap */
const CODE0 = {
  'c-imp': 'GCNConv',
  'c-l1': 'GCNConv(<span class="nu">1433</span>, <span class="nu">16</span>)',
  'c-l2': 'GCNConv(<span class="nu">16</span>, <span class="nu">7</span>)',
};
const CODE1 = {
  'c-imp': 'GATConv',
  'c-l1': 'GATConv(<span class="nu">1433</span>, <span class="nu">8</span>, heads=<span class="nu">8</span>)',
  'c-l2': 'GATConv(<span class="nu">8</span> * <span class="nu">8</span>, <span class="nu">7</span>)',
};
const plain = html => html.replace(/<[^>]+>/g, '');
function retype(span, html, done) {
  span.classList.add('hl');
  let text = span.textContent;
  const target = plain(html);
  const caret = '<span class="caret"></span>';
  const del = () => {
    if (text.length) { text = text.slice(0, -1); span.innerHTML = text + caret; later(del, 22); }
    else typ(0);
  };
  const typ = n => {
    if (n <= target.length) { span.innerHTML = target.slice(0, n) + caret; later(() => typ(n + 1), 45); }
    else { span.innerHTML = html; done && done(); }
  };
  del();
}
hooks['s-code'] = {
  steps: 2,
  enter(s) {
    for (const id in CODE0) { const e = $('#' + id, s); e.innerHTML = CODE0[id]; e.classList.remove('hl'); }
    $$('.fill', s).forEach(f => { f.style.width = '0%'; });
  },
  step(k, s) {
    const grow = row => anime({ targets: $('.fill', row), width: ['0%', row.querySelector('.fill').dataset.v + '%'], duration: 1300, delay: 250, easing: 'easeOutCubic' });
    $$(`.bar-row[data-step="${k}"]`, s).forEach((r, i) => later(() => grow(r), i * 350));
    if (k === 2) {
      const ids = ['c-imp', 'c-l1', 'c-l2'];
      const run = i => { if (i < ids.length) retype($('#' + ids[i], s), CODE1[ids[i]], () => run(i + 1)); };
      run(0);
    }
  },
};

/* 11 · questions crowd */
hooks['s-end'] = {
  steps: 1,
  enter(s) { $('#q-svg', s).innerHTML = ''; },
  step(k, s) {
    const svg = $('#q-svg', s);
    const nodes = [
      { x: 100, y: 390, color: C.coral }, { x: 280, y: 410, color: C.blue }, { x: 460, y: 390, color: C.peach },
      { x: 190, y: 200, color: C.lav }, { x: 370, y: 200, color: C.orange },
    ];
    const edges = [[0, 1], [1, 2], [0, 3], [3, 4], [4, 2], [1, 3], [1, 4]];
    const { critters } = drawGraph(svg, nodes, edges, { r: 64, edgeDelay: 0, nodeDelay: 200 });
    critters.forEach((c, i) => {
      c.setMouth('open');
      later(() => anime({
        targets: c.pop, translateY: [0, -26], direction: 'alternate', loop: true,
        duration: 420, delay: i * 140, easing: 'easeOutQuad',
      }), 1200);
    });
  },
};

/* ---------- boot ---------- */
const start = Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
  go(start);
  const help = $('#help');
  help.classList.add('show');
  setTimeout(() => help.classList.remove('show'), 4500);
});
})();
