// 纹样：器物贴图的绘制函数。带 k 参数的函数，k 是款式序号
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 1831565813 | 0), ((s ^ s >>> 13) >>> 0) / 4294967296);
function cv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); if (draw) draw(x, w, h); return c; }
function mix(a, b, t) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(clamp(lerp(v, B[i], t), 0, 255)).toString(16).padStart(2, '0')).join(''); }

// 尖瓣（莲瓣、叶）
function petal(cx, cy, a, r0, r1, w) {
  const d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], P = (r, s) => [cx + d[0] * r + n[0] * s, cy + d[1] * r + n[1] * s], L = r1 - r0, p = new Path2D();
  const b = P(r0, 0), t = P(r1, 0);
  p.moveTo(...b); p.bezierCurveTo(...P(r0 + L * .15, w), ...P(r0 + L * .72, w * .95), ...t); p.bezierCurveTo(...P(r0 + L * .72, -w * .95), ...P(r0 + L * .15, -w), ...b); p.closePath(); return p;
}
function circle(x, y, r) { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; }

// 番莲：返回一组可填色的格子
function lotusCells(x, y, r, pal) {
  const o = [];
  for (let i = 0; i < 8; i++) o.push([petal(x, y, i / 8 * TAU + TAU / 16, r * .3, r, r * .24), pal[0]]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; o.push([petal(x, y, a, r * .22, r * .8, r * .23), pal[1]]); o.push([petal(x, y, a, r * .3, r * .62, r * .11), pal[2]]); }
  for (let i = 0; i < 6; i++) o.push([petal(x, y, i / 6 * TAU, r * .05, r * .4, r * .15), pal[3]]);
  o.push([circle(x, y, r * .13), pal[4]]); return o;
}

// 贴图做旧：细微的釉色深浅与气孔
function patina(c, W, H, seed, n = 900, a = .05) { const R = rng(seed); for (let i = 0; i < n; i++) { const r = 20 + R() * R() * W * .07, x = R() * W, y = R() * H, v = R() > .55 ? '255,250,235' : '0,0,0', g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${v},${a * R()})`); g.addColorStop(1, `rgba(${v},0)`); c.fillStyle = g; for (const o of [0, x < r ? W : x > W - r ? -W : 0]) { if (o) c.translate(o, 0); c.fillRect(x - r, y - r, r * 2, r * 2); if (o) c.translate(-o, 0); else if (x >= r && x <= W - r) break; } } }

// 景泰蓝瓶身。metal 为真时输出金属度图（丝为白，釉为黑）
const ENAMEL = [
  { g: '#2f6f80', d: '#1a2f5c', r: '#7c2a20', y: '#b98f3e', w: '#d6cfba', l: '#2d5b45', p: '#a8685a' },
  { g: '#152a5e', d: '#0e1a3c', r: '#7f2c21', y: '#bb913f', w: '#d2ccb9', l: '#2f7a78', p: '#a8685a' },
  { g: '#c4c5b6', d: '#24407a', r: '#7c2a20', y: '#b1863a', w: '#e6e0cf', l: '#33614b', p: '#a8685a' }
];
function vaseMap(k, metal) {
  const P = ENAMEL[k], F = c => metal ? '#000' : c, G = metal ? '#fff' : '#c39a4c';
  return cv(4096, 2048, (c, W0, H0) => {
    c.scale(2, 2); const W = 2048, H = 1024; c.lineJoin = c.lineCap = 'round';
    const cells = (list, lw) => { c.lineWidth = lw; c.strokeStyle = G; for (const [p, col] of list) { c.fillStyle = F(col); c.fill(p); c.stroke(p); } };
    const band = (y, h, col) => { c.fillStyle = F(col); c.fillRect(0, y, W, h); c.fillStyle = G; c.fillRect(0, y - 2, W, 4); c.fillRect(0, y + h - 2, W, 4); };
    const curl = (x, y, r, d, up) => { c.beginPath(); for (let i = 0; i <= 44; i++) { const t = i / 44, a = t * 9.6 + (up ? 0 : Math.PI), q = r * (1 - t * .9); c.lineTo(x + Math.cos(a) * q * d, y + Math.sin(a) * q); } c.stroke(); };
    c.fillStyle = F(P.g); c.fillRect(0, 0, W, H);
    // 口沿
    band(0, 34, P.d); c.strokeStyle = G; c.lineWidth = 1.8; for (let i = 0; i < 64; i++) { const x = (i + .5) * W / 64; curl(x, 17, 10, i % 2 ? 1 : -1, i % 2); }
    // 颈：蕉叶
    for (let i = 0; i < 20; i++) { const x = (i + .5) * W / 20, up = -Math.PI / 2; cells([[petal(x + W / 40, 356, up, 0, 150, 34), P.d], [petal(x, 356, up, 0, 268, 42), P.l], [petal(x, 350, up, 0, 220, 28), P.g], [petal(x, 344, up, 0, 160, 16), P.r], [petal(x, 340, up, 0, 90, 8), P.y]], 2.4); }
    // 肩：如意云头
    band(352, 58, P.d); for (let i = 0; i < 32; i++) { const x = (i + .5) * W / 32; cells([[circle(x - 14, 376, 12), P.r], [circle(x + 14, 376, 12), P.r], [petal(x, 362, Math.PI / 2, 0, 40, 17), P.w], [circle(x, 376, 5), P.y]], 2.2); }
    band(410, 14, P.y);
    // 腹：两层交错的缠枝番莲
    const st = 256, rows = [[522, 0], [728, .5]];
    c.strokeStyle = G; for (const [y, o] of rows) for (let i = -1; i <= 8; i++) {
      const x = (i + .5 + o) * st, m = x + st / 2; c.strokeStyle = G; c.lineWidth = 2.6;
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y + s * 62); c.bezierCurveTo(x + 40, y + s * 112, m - 60, y + s * 96, m - 34, y + s * 40); c.stroke(); curl(m - 2 * s, y + s * 34, 32, -1, s > 0); curl(m + 58, y + s * 66, 19, 1, s < 0); curl(m - 62, y + s * 78, 17, -1, s < 0); cells([[petal(m - 4, y + s * 6, s * .5, 0, 40, 9), s > 0 ? P.l : P.y], [petal(m - 4, y + s * 6, s * .5 + Math.PI, 0, 34, 8), s > 0 ? P.r : P.l], [petal(m + 34, y + s * 92, s * .4, 0, 34, 8), P.l], [petal(m - 34, y + s * 96, Math.PI - s * .4, 0, 34, 8), P.w], [petal(x + 60, y + s * 84, s * .9, 0, 30, 8), P.l], [petal(x - 60, y + s * 84, Math.PI - s * .9, 0, 30, 8), P.l], [circle(m, y, 6), P.r]], 2); }
    }
    for (const [y, o] of rows) for (let i = -1; i <= 8; i++) { const q = ((i + 8) % 4 + (o ? 2 : 0)) % 4, pal = [[P.r, P.p, P.w, P.y, P.l], [P.y, P.w, P.r, P.r, P.y], [P.w, P.d, P.y, P.r, P.y], [P.d, P.w, P.p, P.y, P.r]][q]; cells(lotusCells((i + .5 + o) * st, y, 66, pal), 2.2); }
    // 胫：莲瓣
    band(838, 14, P.y); band(852, 112, P.d); for (let i = 0; i < 40; i++) { const x = (i + .5) * W / 40, up = -Math.PI / 2; cells([[petal(x, 966, up, -8, 108, 27), i % 2 ? P.r : P.l], [petal(x, 966, up, -8, 80, 17), P.w], [petal(x, 966, up, -8, 50, 8), P.y]], 2.2); }
    c.fillStyle = G; c.fillRect(0, 966, W, 58); c.setTransform(1, 0, 0, 1, 0, 0); if (!metal) patina(c, W0, H0, 7, 1400, .13);
  });
}
// 玉料：底色、云絮、偶有深色絮纹
const JADE = [['#7d8f74', '#a0ae8f', '#586c54'], ['#b3b09a', '#cfcab3', '#8f8d74'], ['#33553f', '#4d7055', '#1d3526'], ['#2b302d', '#474d47', '#141716']];
function jadeMap(k) { const [a, l, d] = JADE[k]; return cv(1024, 512, (c, W, H) => { c.fillStyle = a; c.fillRect(0, 0, W, H); const R = rng(20 + k); for (let i = 0; i < 520; i++) { const x = R() * W, y = R() * H, r = 12 + R() * 90, g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, (R() > .5 ? l : d) + '2e'); g.addColorStop(1, a + '00'); c.save(); c.translate(x, y); c.rotate(.5 + (R() - .5) * .8); c.scale(1, .22 + R() * .3); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); } }); }
// 牙料：瓣根深、瓣尖浅，代替环境遮蔽
const IVORY = [['#3c2817', '#8f7350', '#bfa87f', '#d2c09a'], ['#1f120a', '#5e3f22', '#94703f', '#b08a52'], ['#33100c', '#7c3a2a', '#b77a62', '#d0b092']];
function ivoryMap(k) { return cv(512, 64, (c, w, h) => { const q = c.createLinearGradient(0, 0, w, 0); IVORY[k].forEach((v, i) => q.addColorStop([0, .3, .64, 1][i], v)); c.fillStyle = q; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(50,30,10,${R() * .08})`; c.fillRect(0, R() * h, w, .6 + R()); } }); }
const LACQ = [['#1c0202', '#7e1610'], ['#231003', '#98691f'], ['#060404', '#2a211e']];
const lacquer = (h, k) => tint(h, ...LACQ[k]);

// 牡丹浮雕高度图
function peonyH(c, x, y, r, lo = 70, hi = 255) {
  [[1, 9], [.8, 8], [.6, 7], [.4, 5], [.22, 4]].forEach(([k, n], L) => {
    const b = lerp(lo, hi, L / 5), t = lerp(lo, hi, (L + 1.6) / 5.6);
    for (let i = 0; i < n; i++) {
      const a = (i + L * .5) / n * TAU, d = r * k * .58, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      const g = c.createRadialGradient(-d, 0, r * k * .1, -d, 0, r * k); g.addColorStop(0, `rgb(${b * .5},${b * .5},${b * .5})`); g.addColorStop(.75, `rgb(${b},${b},${b})`); g.addColorStop(1, `rgb(${t},${t},${t})`);
      c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.ellipse(0, 0, r * k * .43, r * k * .4 * Math.min(1, 5.4 / n + .3), 0, 0, TAU); c.fillStyle = '#1c1c1c'; c.fill(); c.beginPath(); c.ellipse(0, 0, r * k * .405, r * k * .372 * Math.min(1, 5.4 / n + .3), 0, 0, TAU); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = Math.max(1, r * .012); for (let j = -2; j <= 2; j++) { c.beginPath(); c.moveTo(-r * k * .3, j * r * k * .04); c.quadraticCurveTo(0, j * r * k * .1, r * k * .34, j * r * k * .11); c.stroke(); }
      c.restore();
    }
  });
  c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) c.fill(circle(x + Math.cos(i * 2.4) * r * .02 * i ** .7, y + Math.sin(i * 2.4) * r * .02 * i ** .7, r * .028));
}
function leafH(c, x, y, a, L, v = 150) {
  const p = petal(x, y, a, 0, L, L * .3), g = c.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L); g.addColorStop(0, `rgb(${v * .55},${v * .55},${v * .55})`); g.addColorStop(1, `rgb(${v},${v},${v})`);
  c.fillStyle = g; c.fill(p); c.strokeStyle = '#1c1c1c'; c.lineWidth = Math.max(1.5, L * .03); c.stroke(p); c.save(); c.clip(p); c.lineWidth = Math.max(1, L * .025); c.strokeStyle = 'rgba(0,0,0,.45)';
  const d = [Math.cos(a), Math.sin(a)]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + d[0] * L, y + d[1] * L); for (let i = 1; i < 7; i++) for (const s of [-1, 1]) { const q = i / 7.5 * L, X = x + d[0] * q, Y = y + d[1] * q; c.moveTo(X, Y); c.lineTo(X + Math.cos(a + s * .8) * L * .3, Y + Math.sin(a + s * .8) * L * .3); } c.stroke(); c.restore();
}
function diaper(c, w, h, s) { // 锦地
  c.fillStyle = '#262626'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4c4c4c'; c.lineWidth = s * .12;
  for (let y = 0; y < h + s; y += s) for (let x = 0; x < w + s; x += s) { c.beginPath(); c.moveTo(x, y - s / 2); c.lineTo(x + s / 2, y); c.lineTo(x, y + s / 2); c.lineTo(x - s / 2, y); c.closePath(); c.stroke(); c.fillStyle = '#5a5a5a'; c.fillRect(x - s * .1, y - s * .1, s * .2, s * .2); }
}
const lidH = cv(1024, 1024, (c, W) => {
  diaper(c, W, W, 26); const m = W / 2;
  for (let i = 0; i < 40; i++) { const a = i * 2.399, r = 120 + i * 9.6; leafH(c, m + Math.cos(a) * r, m + Math.sin(a) * r, a + (i % 3 - 1) * .8, 130, 120 + i % 4 * 14); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; peonyH(c, m + Math.cos(a) * 330, m + Math.sin(a) * 330, 118, 70, 215); }
  for (let i = 0; i < 12; i++) leafH(c, m + Math.cos(i / 12 * TAU) * 150, m + Math.sin(i / 12 * TAU) * 150, i / 12 * TAU + .2, 120, 150);
  peonyH(c, m, m, 208, 85, 255);
  c.lineWidth = 34; c.strokeStyle = '#a8a8a8'; c.beginPath(); c.arc(m, m, 490, 0, TAU); c.stroke(); c.lineWidth = 5; c.strokeStyle = '#333'; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; c.beginPath(); c.moveTo(m + Math.cos(a) * 476, m + Math.sin(a) * 476); c.lineTo(m + Math.cos(a + .03) * 504, m + Math.sin(a + .03) * 504); c.stroke(); }
});
const sideH = cv(2048, 256, (c, W, H) => {
  diaper(c, W, H, 25.6); for (let i = 0; i < 24; i++) leafH(c, (i + .5) * W / 24, 128 + (i % 2 ? 50 : -50), i * 1.7, 100, 140);
  for (let i = 0; i < 8; i++) peonyH(c, (i + .5) * W / 8, 128, 92, 75, 235);
  c.fillStyle = '#b4b4b4'; c.fillRect(0, 0, W, 16); c.fillRect(0, H - 16, W, 16);
});
function normalFrom(src, k) {
  const w = src.width, h = src.height, s = src.getContext('2d').getImageData(0, 0, w, h).data, H = (x, y) => s[(((y + h) % h) * w + (x + w) % w) * 4] / 255;
  return cv(w, h, c => { const d = c.createImageData(w, h); let i = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = (H(x - 1, y) - H(x + 1, y)) * k, b = (H(x, y + 1) - H(x, y - 1)) * k, l = 1 / Math.hypot(a, b, 1); d.data[i++] = (a * l * .5 + .5) * 255; d.data[i++] = (b * l * .5 + .5) * 255; d.data[i++] = (l * .5 + .5) * 255; d.data[i++] = 255; } c.putImageData(d, 0, 0); });
}
function tint(src, a, b) { const w = src.width, h = src.height, s = src.getContext('2d').getImageData(0, 0, w, h), lut = Array.from({ length: 256 }, (_, i) => { const q = mix(a, b, clamp(i / 170)); return [1, 3, 5].map(j => parseInt(q.slice(j, j + 2), 16)); }); for (let i = 0; i < s.data.length; i += 4) { const q = lut[s.data[i]]; s.data[i] = q[0]; s.data[i + 1] = q[1]; s.data[i + 2] = q[2]; } return cv(w, h, c => c.putImageData(s, 0, 0)); }

// 金漆屏风画面
const screenArt = k => cv(2048, 1360, (c, W, H) => {
  const BG = ['#0b0807', '#4d100b', '#25100f'][k];
  c.fillStyle = BG; c.fillRect(0, 0, W, H); const R = rng(11);
  c.fillStyle = 'rgba(190,150,80,.35)'; for (let i = 0; i < 5000; i++) c.fillRect(R() * W, R() * H * .7, 1.6, 1.6);
  // 月：螺钿
  const mx = 1480, my = 330, mr = 190; c.save(); c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.clip();
  for (let y = -6; y < 7; y++) for (let x = -6; x < 7; x++) { const X = mx + x * 36 + (y % 2) * 18, Y = my + y * 32; c.fillStyle = `hsl(${40 + R() * 150},${8 + R() * 12}%,${66 + R() * 20}%)`; c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(X + Math.cos(k / 6 * TAU + .52) * 20, Y + Math.sin(k / 6 * TAU + .52) * 20); c.fill(); } c.restore();
  c.strokeStyle = '#b8934c'; c.lineWidth = 5; c.stroke(circle(mx, my, mr + 5));
  // 层山
  const ridge = (base, amp, seed, col, al) => {
    const pts = []; const q = rng(seed), f = [q() * 6, q() * 6, q() * 6]; for (let x = -20; x <= W + 20; x += 8) pts.push([x, base - amp * (Math.pow(Math.abs(Math.sin(x * .0021 + f[0])), 1.6) + .35 * Math.abs(Math.sin(x * .0067 + f[1])) + .09 * Math.sin(x * .031 + f[2]))]);
    const g = c.createLinearGradient(0, base - amp * 1.3, 0, base + 130); g.addColorStop(0, col); g.addColorStop(1, BG + '00'); c.beginPath(); c.moveTo(-20, base + 200); pts.forEach(p => c.lineTo(...p)); c.lineTo(W + 20, base + 200); c.closePath(); c.fillStyle = BG; c.fill(); c.globalAlpha = al; c.fillStyle = g; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = '#bd9850'; c.lineWidth = 3; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke();
    c.lineWidth = 1.4; c.strokeStyle = 'rgba(189,152,80,.5)'; for (let i = 0; i < pts.length; i += 2) { const [x, y] = pts[i], L = 30 + q() * 110; c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + 8, y + L * .5, x + (q() - .3) * 40, y + L); c.stroke(); }
  };
  ridge(760, 300, 3, '#6d5024', .55); ridge(930, 270, 8, '#866329', .7); ridge(1080, 190, 21, '#a17a35', .85);
  // 楼阁
  const pav = (x, y, s, n) => { for (let i = 0; i < n; i++) { const Y = y - i * 74 * s, w = (150 - i * 26) * s; c.fillStyle = '#6d2319'; c.fillRect(x - w * .62, Y - 44 * s, w * 1.24, 46 * s); c.fillStyle = BG; for (let k = -2; k < 3; k++) c.fillRect(x + k * w * .24 - 8 * s, Y - 36 * s, 16 * s, 38 * s); c.beginPath(); c.moveTo(x - w - 18 * s, Y - 46 * s); c.quadraticCurveTo(x - w * .5, Y - 52 * s, x - w * .42, Y - 76 * s); c.lineTo(x + w * .42, Y - 76 * s); c.quadraticCurveTo(x + w * .5, Y - 52 * s, x + w + 18 * s, Y - 46 * s); c.closePath(); c.fillStyle = '#b8934c'; c.fill(); } };
  pav(520, 1010, 1.15, 3); pav(760, 1070, .8, 2); pav(1690, 1110, .9, 2);
  // 松
  const pine = (x, y, s) => { c.strokeStyle = '#9b7836'; c.lineCap = 'round'; c.lineWidth = 20 * s; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 50 * s, y - 180 * s, x - 90 * s, y - 280 * s, x + 30 * s, y - 470 * s); c.stroke(); for (let i = 0; i < 13; i++) { const t = i / 13, X = x + (i % 2 ? 1 : -1) * (150 - t * 70) * s * (.5 + R() * .6), Y = y - (170 + t * 330) * s; c.lineWidth = 6 * s; c.beginPath(); c.moveTo(x + 5 * s, Y + 40 * s); c.lineTo(X, Y); c.stroke(); for (let k = 0; k < 3; k++) { const cx = X + (k - 1) * 40 * s, cy = Y - (k == 1 ? 14 : 0) * s; c.fillStyle = k % 2 ? '#233c33' : '#34513f'; c.beginPath(); c.ellipse(cx, cy, 44 * s, 20 * s, 0, 0, TAU); c.fill(); c.lineWidth = 2 * s; c.strokeStyle = '#bd9850'; for (let a = 0; a < 14; a++) { const q = Math.PI + a / 13 * Math.PI; c.beginPath(); c.moveTo(cx, cy + 6 * s); c.lineTo(cx + Math.cos(q) * 44 * s, cy + Math.sin(q) * 21 * s); c.stroke(); } } } };
  pine(200, 1240, 1.35); pine(1880, 1250, 1);
  // 鹤
  const crane = (x, y, s, f) => { c.save(); c.translate(x, y); c.scale(s * f, s); c.fillStyle = '#cfc7b2'; for (let k = 0; k < 8; k++) { c.fill(petal(0, 0, -2.5 + k * .1, 8, 150 - k * 8, 13)); c.fill(petal(8, 0, -1.05 - k * .1, 8, 140 - k * 8, 13)); } c.fillStyle = '#17100c'; for (let k = 0; k < 4; k++) c.fill(petal(-8, 6, 2.7 + k * .13, 8, 74, 8)); c.fillStyle = '#cfc7b2'; c.beginPath(); c.ellipse(8, 4, 46, 15, .1, 0, TAU); c.fill(); c.strokeStyle = '#cfc7b2'; c.lineWidth = 9; c.beginPath(); c.moveTo(44, 6); c.quadraticCurveTo(80, 14, 112, -10); c.stroke(); c.fillStyle = '#a92b1f'; c.fill(circle(114, -13, 8)); c.strokeStyle = '#b8934c'; c.lineWidth = 4; c.beginPath(); c.moveTo(118, -10); c.lineTo(146, -10); c.moveTo(-34, 8); c.lineTo(-120, 34); c.stroke(); c.restore(); };
  crane(860, 330, 1.2, 1); crane(1120, 520, .9, 1); crane(500, 480, .8, 1); crane(1700, 640, .75, -1);
  // 水
  c.strokeStyle = '#97763a'; for (let r = 0; r < 7; r++) for (let x = -40; x < W + 60; x += 76) for (let k = 0; k < 4; k++) { c.lineWidth = 2.6; c.beginPath(); c.arc(x + (r % 2) * 38, 1235 + r * 26, 38 - k * 9, Math.PI, TAU); c.fillStyle = BG; if (!k) c.fill(); c.stroke(); }
});

// 宫毯：先画成低分辨率的"结"，再放大。前片占下方 247 行，其余翻到架后
const KW = 200, KH = 372, WOOL = [
  { f: '#a67f42', b: '#1c2a45', c: '#d3c39c', r: '#6e2a20', s: '#73879a' }, { f: '#1f2d49', b: '#6b2a20', c: '#cdbd97', r: '#a67f42', s: '#7488a0' }, { f: '#5f211b', b: '#1a2740', c: '#cfbf99', r: '#a67f42', s: '#7488a0' }];
const carpetKnots = k => cv(KW, KH, (c, W, H) => {
  const P = WOOL[k], T0 = H - 247, B = 247; c.fillStyle = P.b; c.fillRect(0, 0, W, H); c.save(); c.translate(0, T0);
  const box = (i, col) => { c.fillStyle = col; c.fillRect(i, i, W - i * 2, B - i * 2); }; box(3, P.c); box(5, P.b); box(20, P.c); box(22, P.r); box(27, P.c); box(28, P.f);
  c.fillStyle = P.s; const key = (x, y) => { c.fillRect(x, y, 8, 1); c.fillRect(x, y, 1, 8); c.fillRect(x, y + 7, 6, 1); c.fillRect(x + 5, y + 3, 1, 5); c.fillRect(x + 2, y + 3, 4, 1); }; for (let x = 9; x < W - 14; x += 10) { key(x, 9); key(x, B - 17); } for (let y = 19; y < B - 22; y += 10) { key(9, y); key(W - 17, y); }
  // 角隅：阶梯回纹
  for (const [x, y, sx, sy] of [[28, 28, 1, 1], [W - 28, 28, -1, 1], [28, B - 28, 1, -1], [W - 28, B - 28, -1, -1]]) { c.save(); c.translate(x, y); c.scale(sx, sy); [[9, P.b], [8, P.c], [7, P.b], [4, P.r], [2, P.c]].forEach(([n, col]) => { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(0, i * 4, (n - i) * 4, 4); }); c.restore(); }
  const cx = W / 2, cy = B / 2, put = (x, y, r, pal) => { for (const [p, col] of lotusCells(x, y, r, pal)) { c.fillStyle = col; c.fill(p); } };
  // 地子上的折枝小花
  for (const [x, y] of [[cx, 44], [cx, B - 44], [46, cy], [W - 46, cy], [52, 82], [W - 52, 82], [52, B - 82], [W - 52, B - 82]]) { c.strokeStyle = P.b; c.lineWidth = 1.4; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * 13, y, 6, 0, 4.6); c.stroke(); } put(x, y, 9, [P.b, P.c, P.r, P.r, P.c]); }
  // 团花：细分的三圈
  c.fillStyle = P.b; c.fill(circle(cx, cy, 47)); c.fillStyle = P.c; c.fill(circle(cx, cy, 45)); c.fillStyle = P.r; c.fill(circle(cx, cy, 43.5)); for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? P.c : P.s; c.fill(petal(cx, cy, i / 24 * TAU, 30, 42, 4)); } c.fillStyle = P.b; c.fill(circle(cx, cy, 30)); put(cx, cy, 28, [P.s, P.c, P.b, P.f === '#1f2d49' ? P.r : P.f, P.r]); c.restore();
});
const carpetArt = k => cv(KW * 6, KH * 6, (c, W, H) => { c.imageSmoothingEnabled = false; c.drawImage(carpetKnots(k), 0, 0, W, H); const R = rng(9); for (let y = 0; y < KH; y++) { c.fillStyle = `rgba(${R() > .5 ? '255,240,210' : '0,0,0'},${R() * .07})`; c.fillRect(0, y * 6, W, 6); for (let x = 0; x < KW; x++) { c.fillStyle = `rgba(0,0,0,${R() * .2})`; c.fillRect(x * 6, y * 6, 6, 6); } } c.fillStyle = 'rgba(0,0,0,.26)'; for (let x = 0; x < KW; x++) c.fillRect(x * 6 + 5, 0, 1, H); for (let y = 0; y < KH; y++) c.fillRect(0, y * 6 + 5, W, 1); });

// 京绣：一幅牡丹由约九千针组成，每针 [x1,y1,x2,y2,色,宽]，坐标 0..1000
const STITCHES = (() => {
  const S = [], R = rng(77), put = (x, y, X, Y, c, w = 2.4) => S.push([x, y, X, Y, c, w]);
  const vary = c => mix(c, R() > .5 ? '#e8dcc8' : '#1c0c10', R() * .22);
  const leaf = (x, y, a, L, A, B) => { for (let i = 0; i < 210; i++) { const t = i / 210, s = i % 2 ? 1 : -1, w = Math.sin(Math.PI * Math.pow(t, .8)) * L * .27, X = x + Math.cos(a) * L * t, Y = y + Math.sin(a) * L * t, q = a + s * .75; put(X, Y, X + Math.cos(q) * w * 1.25, Y + Math.sin(q) * w * 1.25, vary(mix(A, B, s > 0 ? .25 + R() * .3 : .6 + R() * .4)), 3); } for (let i = 0; i < 16; i++) put(x + Math.cos(a) * L * i / 16, y + Math.sin(a) * L * i / 16, x + Math.cos(a) * L * (i + 1.1) / 16, y + Math.sin(a) * L * (i + 1.1) / 16, '#b8954c', 3.4); };
  const flower = (x, y, r, pal) => {
    [[1, 9], [.8, 8], [.6, 7], [.42, 6], [.25, 5]].forEach(([k, n], L) => { for (let i = 0; i < n; i++) { const a0 = (i + L * .47) / n * TAU, sp = TAU / n * .66, N = Math.round((620 * k + 60) * (r / 232) ** .7); for (let j = 0; j < N; j++) { const u = (R() * 2 - 1), edge = r * k * (1 - .07 * u * u - .36 * u ** 4 - .03 * Math.exp(-u * u * 60)), A = a0 + u * sp, row = clamp(1 - j / N + (R() - .5) * .22), r1 = lerp(r * k * .28, edge, .3 + .7 * row), len = r * k * .34; const c = mix(pal[0], pal[1], clamp(Math.pow((r1) / (r * k), 2.2) + (R() - .5) * .1 - .3 * u ** 4)); put(x + Math.cos(A) * (r1 - len), y + Math.sin(A) * (r1 - len), x + Math.cos(A) * r1, y + Math.sin(A) * r1, mix(c, R() > .5 ? '#e8dcc8' : '#1c0c10', R() * .09), 2.2); }
      for (let j = 0; j < 26; j++) { const u = j / 13 - 1, v = (j + 1.1) / 13 - 1, E = u => r * k * (1 - .07 * u * u - .36 * u ** 4 - .03 * Math.exp(-u * u * 60)) + 1; put(x + Math.cos(a0 + u * sp) * E(u), y + Math.sin(a0 + u * sp) * E(u), x + Math.cos(a0 + v * sp) * E(v), y + Math.sin(a0 + v * sp) * E(v), '#b8954c', 2.4); } } });
    for (let i = 0; i < 60; i++) { const a = i * 2.4, d = r * .017 * Math.sqrt(i) * 1.1, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; put(X, Y, X + 1, Y + 1, i % 3 ? '#c09a45' : '#e0cf9f', 8); } // 打籽
  };
  // 海水江崖
  for (let r = 0; r < 6; r++) for (let x = 40; x < 1000; x += 62) for (let k = 0; k < 4; k++) { const cx = x + (r % 2) * 31, cy = 846 + r * 27, q = 31 - k * 7; for (let j = 0; j < 9; j++) { const a = Math.PI + j / 9 * Math.PI, b = Math.PI + (j + 1.1) / 9 * Math.PI; put(cx + Math.cos(a) * q, cy + Math.sin(a) * q, cx + Math.cos(b) * q, cy + Math.sin(b) * q, ['#b8954c', '#c9ccc0', '#6b8a8c', '#36546b'][k], 4.4); } }
  // 枝
  const branch = (P, w) => { for (let j = 0; j < 90; j++) { const f = t => { const q = 1 - t; return [0, 1].map(i => q * q * q * P[0][i] + 3 * q * q * t * P[1][i] + 3 * q * t * t * P[2][i] + t * t * t * P[3][i]); }, a = f(j / 90), b = f((j + 1.6) / 90); for (let k = -2; k < 3; k++) put(a[0] + k * w, a[1], b[0] + k * w, b[1], vary(k < 0 ? '#5b3a20' : '#a06a34'), 3); } };
  branch([[300, 840], [360, 700], [520, 690], [480, 480]], 3); branch([[400, 740], [600, 740], [680, 640], [730, 610]], 2.4); branch([[340, 780], [230, 650], [280, 480], [250, 380]], 2);
  leaf(470, 640, 2.7, 210, '#24443a', '#8f9d78'); leaf(560, 690, .75, 170, '#24443a', '#a3aa82'); leaf(330, 500, -2.6, 180, '#2d5048', '#93a386'); leaf(640, 420, -.5, 230, '#24443a', '#8f9d78'); leaf(700, 700, .3, 190, '#2d5048', '#a3aa82'); leaf(380, 300, -1.9, 190, '#24443a', '#8f9d78'); leaf(560, 260, -1.2, 180, '#2d5048', '#93a386'); leaf(280, 640, 2.9, 150, '#24443a', '#a3aa82');
  flower(730, 620, 128, ['#87505a', '#dccabd']); flower(250, 350, 104, ['#4d3352', '#bfafbd']); flower(480, 440, 232, ['#651826', '#d3a598']);
  // 蝶
  const wing = (x, y, a, L, A, B) => { for (let i = 0; i < 160; i++) { const u = R() * 2 - 1, q = a + u * .55, l = L * (1 - .3 * u * u), t = .3 + R() * .7; put(x + Math.cos(q) * l * (t - .3), y + Math.sin(q) * l * (t - .3), x + Math.cos(q) * l * t, y + Math.sin(q) * l * t, vary(mix(A, B, t)), 2.6); } };
  wing(790, 250, -2.3, 100, '#2a4468', '#c0a468'); wing(790, 250, -.7, 105, '#2a4468', '#c0a468'); wing(790, 250, 2.6, 66, '#84412a', '#cdb788'); wing(790, 250, .5, 68, '#84412a', '#cdb788'); for (let i = 0; i < 12; i++) put(790 - 1, 222 + i * 5, 791, 228 + i * 5, '#2d0f2b', 9);
  return S;
})();
function sew(c, s, k) { c.strokeStyle = s[4]; c.lineWidth = s[5] * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(s[0] * k, s[1] * k); c.lineTo(s[2] * k, s[3] * k); c.stroke(); }
const SATIN = ['#16233f', '#c2c1b1', '#4d1720'];
const embroidery = k => cv(2048, 2048, (c, W, H) => { c.fillStyle = SATIN[k]; c.fillRect(0, 0, W, H); for (let i = 0; i < W; i += 4) { c.fillStyle = `rgba(${k === 1 ? '90,80,60' : '190,200,220'},${.03 + .03 * Math.sin(i * .013)})`; c.fillRect(i, 0, 1.4, H); } for (const s of STITCHES) sew(c, s, 2.048); });
