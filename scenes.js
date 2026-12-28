// 八门手艺各自的场景。每个场景画两张图：
//   col 颜色；map 的 R 是这一笔出现的先后（0..1），G 是高低，B 是光泽（1 为金属，约 .5 为螺钿）
// 坐标统一为 1600 x 900，器物立在 (1024, 684)。都写成生成器，分段绘制，不卡页面。
const WX = 1600, WY = 900, OX = 1024, OY = 420;
function sheet(S) {
  const col = cv(Math.round(WX * S), Math.round(WY * S)), map = cv(col.width, col.height), c = col.getContext('2d'), m = map.getContext('2d');
  for (const x of [c, m]) { x.scale(S, S); x.lineJoin = x.lineCap = 'round'; }
  const q = (t, h, g = 0) => `rgb(${Math.round(clamp(t) * 255)},${Math.round(clamp(h) * 255)},${Math.round(clamp(g) * 255)})`;
  const run = (x, P, a = 0, b = P.length - 1) => { x.beginPath(); x.moveTo(P[a][0], P[a][1]); for (let i = a + 1; i <= b; i++) x.lineTo(P[i][0], P[i][1]); x.stroke(); };
  const A = {
    col, map, c, m, q, run,
    // 一根线：沿走向依次出现，中间高两边低
    line(P, w, color, t0, t1 = t0, h = .85, g = 1) { c.strokeStyle = color; c.lineWidth = w; run(c, P); const n = P.length - 1, st = Math.max(1, Math.ceil(n / Math.max(1, Math.ceil(Math.abs(t1 - t0) * 170)))); for (const [W, H] of [[w, h * .62], [w * .45, h]]) { m.lineWidth = W; for (let i = 0; i < n; i += st) { m.strokeStyle = q(lerp(t0, t1, i / n), H, g); run(m, P, i, Math.min(n, i + st)); } } },
    rad(x, y, r0, r1, t0, t1, h0, h1 = h0, g = 0) { const G = m.createRadialGradient(x, y, r0, x, y, r1); G.addColorStop(0, q(t0, h0, g)); G.addColorStop(1, q(t1, h1, g)); return G; },
    lin(x, y, X, Y, t0, t1, h0, h1 = h0, g = 0) { const G = m.createLinearGradient(x, y, X, Y); G.addColorStop(0, q(t0, h0, g)); G.addColorStop(1, q(t1, h1, g)); return G; },
    shape(p, color, how) { c.fillStyle = color; c.fill(p); m.fillStyle = how; m.fill(p); },
    edge(p, w, color, how) { c.strokeStyle = color; c.lineWidth = w; c.stroke(p); m.strokeStyle = how; m.lineWidth = w; m.stroke(p); },
    bg(color, how) { c.fillStyle = color; c.fillRect(0, 0, WX, WY); m.fillStyle = how; m.fillRect(0, 0, WX, WY); },
    both(f) { for (const x of [c, m]) f(x); }
  };
  return A;
}
/* 线形 */
const bez = (a, b, c, d, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = 1 - t; return [0, 1].map(k => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * c[k] + t * t * t * d[k]); });
const curlAt = (x, y, th, r, dir, turns = 1.5, n = 40) => { const f = th - dir * Math.PI / 2, cx = x - r * Math.cos(f), cy = y - r * Math.sin(f); return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = f + dir * t * turns * TAU, q = r * (1 - .88 * t); return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; }); };
const ringP = (x, y, r, n = 90, a0 = 0, a1 = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
const polyP = P => { const p = new Path2D(); P.forEach((v, i) => i ? p.lineTo(...v) : p.moveTo(...v)); return p; };
function wave1(seed) { const R = rng(seed), k = Array.from({ length: 6 }, (_, i) => [.0016 * 1.9 ** i, R() * 9, .52 ** i]); return x => k.reduce((s, [f, o, a], i) => s + a * (i < 3 ? 1 - 2 * Math.abs(Math.sin(x * f * 2 + o)) : Math.sin(x * f * 3 + o)), 0) / 1.6; }
// 如意云：两个卷头带长尾
const cloudP = (x, y, s, d) => [curlAt(x, y, d > 0 ? 0 : Math.PI, s, -d, 1.6), curlAt(x - d * s * .4, y, d > 0 ? Math.PI * .92 : .08 * Math.PI, s * .7, d, 1.5), bez([x, y + 2], [x - d * s * 1.5, y + s * .5], [x - d * s * 3, y - s * .3], [x - d * s * 5.2, y + s * .3]), bez([x + d * s * .9, y - s * .1], [x + d * s * 1.6, y + s * .7], [x - d * s * 1.4, y + s * .9], [x - d * s * 3.6, y + s * .72])];

const SCENES = {
  /* 首屏：一根金线勾出老北京的天际线 */
  *hero(A) {
    A.bg('#000', A.q(0, .3)); const G = '#c79c55', D = '#7d6237', L = (P, w, t0, t1, k = G) => A.line(P, w, k, t0, t1, .8, 1);
    for (let j = 0; j < 3; j++) { const f = wave1(31 + j), P = []; for (let x = -10; x <= WX + 10; x += 6) P.push([x, 330 + j * 26 - 58 * (.5 + .5 * f(x)) * (1 - j * .16)]); L(P, 1.2, .02 + j * .05, .5 + j * .05, j < 2 ? '#4e3e26' : '#66512f'); yield; }
    const roof = (x, y, w, h, t, up = .3) => { for (const s of [-1, 1]) { L(bez([x, y - h], [x + s * w * .16, y - h * .5], [x + s * w * .3, y - h * .12], [x + s * w * .56, y - h * up * .2], 16), 1.6, t, t + .06); L([[x + s * w * .56, y - h * up * .2], [x + s * w * .5, y + 5], [x, y + 5]], 1.3, t + .05, t + .09); for (let k = 1; k < 7; k++) L(bez([x + s * w * .02 * k, y - h * .92], [x + s * w * .04 * k, y - h * .5], [x + s * w * .06 * k, y - h * .2], [x + s * w * .078 * k, y + 3], 8), .7, t + .06, t + .1, D); } };
    const cols = (x, y, w, h, n, t) => { for (let k = 0; k <= n; k++) L([[x + (k / n - .5) * w, y], [x + (k / n - .5) * w, y + h]], 1.1, t, t + .03, D); L([[x - w / 2 - 6, y + h], [x + w / 2 + 6, y + h]], 1.4, t, t + .04); };
    // 祈年殿
    let x = 800, y = 318, t = .16; A.shape(circle(x, y - 6, 4.5), G, A.q(t, .9, 1)); L([[x, y - 2], [x, y + 5]], 3, t, t);
    for (const [w, h, o, b] of [[96, 34, 36, 8], [128, 17, 60, 8], [160, 17, 84, 30]]) { roof(x, y + o, w, h, t); cols(x, y + o + 5, w * .74, b, 10, t + .05); t += .05; yield; } for (let k = 0; k < 3; k++) { const w = 190 + k * 52, Y = y + 122 + k * 9; L([[x - w / 2, Y], [x + w / 2, Y], [x + w / 2, Y + 8], [x - w / 2, Y + 8], [x - w / 2, Y]], 1.1, t + k * .02, t + .06, D); for (let j = 1; j < 18 + k * 4; j++) { const X = x - w / 2 + w * j / (18 + k * 4); L([[X, Y], [X, Y + 8]], .6, t + .05, t + .06, D); } }
    // 白塔
    x = 306; y = 280; L([[x, y - 34], [x, y - 12]], 2, .3, .32); L([[x - 15, y - 10], [x + 15, y - 10]], 2, .31, .33); L([[x - 8, y - 8], [x - 15, y + 40], [x + 15, y + 40], [x + 8, y - 8]], 1.4, .32, .38); for (let k = 1; k < 9; k++) L([[x - 8 - k * .8, y - 8 + k * 5.3], [x + 8 + k * .8, y - 8 + k * 5.3]], .8, .36, .38, D); L([[x - 15, y + 42], ...bez([x - 46, y + 48], [x - 56, y + 84], [x - 40, y + 104], [x - 34, y + 124], 14)], 1.6, .38, .43); L([[x + 15, y + 42], ...bez([x + 46, y + 48], [x + 56, y + 84], [x + 40, y + 104], [x + 34, y + 124], 14)], 1.6, .38, .43); L(ringP(x, y + 80, 13, 24), 1.1, .43, .46); L([[x - 60, y + 126], [x + 60, y + 126], [x + 68, y + 142], [x - 68, y + 142], [x - 60, y + 126]], 1.3, .44, .48); yield;
    // 角楼与城楼
    x = 1290; y = 316; roof(x, y - 34, 76, 30, .36); roof(x, y, 128, 26, .4); cols(x, y + 6, 92, 26, 7, .45); roof(x, y + 40, 176, 24, .46); cols(x, y + 46, 128, 30, 9, .5); L([[x - 100, y + 80], [x + 100, y + 80], [x + 112, y + 130]], 1.3, .52, .55); L([[x - 100, y + 80], [x - 112, y + 130]], 1.3, .52, .55); yield;
    x = 552; y = 372; roof(x, y - 28, 128, 26, .42); cols(x, y - 22, 98, 18, 8, .46); roof(x, y + 8, 164, 24, .47); cols(x, y + 14, 128, 22, 10, .5); x = 1062; y = 392; roof(x, y - 6, 120, 24, .44); cols(x, y, 92, 20, 7, .48); yield;
    for (const [X, Y, s, d, T0] of [[168, 262, 13, 1, .5], [452, 306, 11, -1, .55], [1086, 318, 11, 1, .55], [1496, 250, 14, -1, .6]]) { for (const P of cloudP(X, Y, s, d)) L(P, 1.4, T0, T0 + .16, '#a07c43'); yield; }
    // 雨燕
    for (const [X, Y, s, a] of [[1176, 214, .46, -.3], [1214, 190, .34, -.2], [1140, 186, .28, -.4], [486, 222, .36, .25]]) { const p = (u, v) => [X + s * (u * Math.cos(a) - v * Math.sin(a)), Y + s * (u * Math.sin(a) + v * Math.cos(a))]; for (const d of [-1, 1]) { L(bez(p(0, 0), p(d * 14, -12), p(d * 32, -10), p(d * 46, 8), 14), 2.2 * s, .76, .84); L(bez(p(0, 4), p(d * 2, 14), p(d * 5, 22), p(d * 10, 32), 8), 1.5 * s, .84, .88); } L([p(0, -8), p(0, 6)], 4 * s, .76, .8); } yield;
  },

  /* 景泰蓝：金丝先走，釉色再一格格漫进来 */
  *lan(A) {
    const { c, m, q } = A, P = ENAMEL[1], W = '#c99f52', g = c.createRadialGradient(OX, OY, 60, OX, OY, 1150); g.addColorStop(0, '#2a7486'); g.addColorStop(.42, '#1a4c70'); g.addColorStop(1, '#0d2246'); A.bg(g, A.rad(OX, OY, 60, 1150, .5, .88, .2, .2, .3)); patina(c, WX, WY, 5, 240, .2); yield;
    const N = [[150, 640, 74], [330, 235, 78], [628, 652, 94], [676, 196, 92], [1010, 92, 66], [1362, 182, 112], [1512, 468, 82], [1350, 726, 118], [990, 836, 62], [420, 850, 62]], R = rng(6), took = N.map(n => [n[0], n[1], n[2] * 1.12]), free = (x, y, r) => took.every(k => Math.hypot(k[0] - x, k[1] - y) > k[2] + r) && Math.hypot((x - OX) / 1, (y - 440) / 1.3) > 60;
    const pals = [[P.r, P.p, P.w, P.y, P.l], [P.y, P.w, P.r, P.r, P.y], [P.w, '#4f7fa6', P.y, P.r, P.y], [P.l, P.w, P.p, P.y, P.r]];
    const leaf = (x, y, a, L, col, t) => { const p = petal(x, y, a, 0, L, L * .24); A.shape(p, col, A.rad(x, y, 0, L, .56 + t * .3, .62 + t * .3, .22, .22, .35)); A.edge(p, 2.2, W, q(.08 + t * .4, .95, 1)); };
    const curl = (x, y, th, r, d, t) => { const f = th - d * Math.PI / 2, cx = x - r * Math.cos(f), cy = y - r * Math.sin(f); if (!free(cx, cy, r * .96)) return false; took.push([cx, cy, r]); A.line(curlAt(x, y, th, r, d, 1.7), 3.2, W, .05 + t * .4, .1 + t * .4, .95); leaf(x, y, th + d * .9, r * 1.2, R() > .4 ? P.l : P.r, t); const e = [cx, cy]; A.shape(circle(...e, r * .15), R() > .5 ? P.r : P.y, q(.6 + t * .3, .3, .4)); return true; };
    // 主藤从左侧的线头进来，依次穿过每一朵
    let prev = [-20, 450]; for (let i = 0; i < N.length; i++) { const n = N[i], dx = n[0] - prev[0], dy = n[1] - prev[1], k = (i % 2 ? .34 : -.34), t = i / N.length, B = bez(prev, [prev[0] + dx * .3 - dy * k, prev[1] + dy * .3 + dx * k], [prev[0] + dx * .7 - dy * k, prev[1] + dy * .7 + dx * k], n, 60); A.line(B, 4, W, .04 + t * .4, .08 + t * .4, .95); for (let j = 6; j < 56; j += 7) { const a = Math.atan2(B[j + 1][1] - B[j][1], B[j + 1][0] - B[j][0]); for (const d of [1, -1]) for (const r of [58, 42, 30]) if (curl(B[j][0], B[j][1], a, r, d, t)) break; } prev = n; yield; }
    // 地子上补满小卷草
    let n = 0; for (let j = 0; j < 38; j++) for (let i = 0; i < 60; i++) { const x = i * 28 + (j % 2) * 14 - 10 + (R() - .5) * 5, y = j * 24.6 - 4 + (R() - .5) * 5; if (free(x, y, 9)) { const t = Math.hypot(x - OX, y - OY) / 1200, d = (i + j) % 2 ? 1 : -1, a = ((i * 2 + j * 3) % 4) * TAU / 4 + (R() - .5) * .5; A.line(curlAt(x + Math.cos(a) * 10, y + Math.sin(a) * 10, a + d * Math.PI / 2, 10, d, 1.25, 20), 1.8, W, .2 + t * .3, .26 + t * .3, .85); } if (++n % 50 === 0) yield; }
    for (let i = 0; i < N.length; i++) { const [x, y, r] = N[i], t = i / N.length; for (const [p, col] of lotusCells(x, y, r, pals[i % 4])) { A.shape(p, col, A.rad(x, y, 0, r, .52 + t * .3, .62 + t * .32, .16, .3, .35)); A.edge(p, 2.8, W, A.rad(x, y, 0, r, .08 + t * .38, .14 + t * .38, 1, 1, 1)); } yield; }
  },

  /* 玉雕：从石皮里磨出一座玉山 */
  *yu(A) {
    const { c, m, q } = A, R = rng(12), g = c.createRadialGradient(OX, 330, 40, OX, 330, 1000); g.addColorStop(0, '#8fa585'); g.addColorStop(.35, '#4d6a53'); g.addColorStop(1, '#14231b'); A.bg(g, A.rad(OX, 330, 0, 1100, .1, .3, .3, .3, .25)); yield;
    // 玉料的絮纹
    for (let i = 0; i < 160; i++) { const x = R() * WX, y = R() * WY, r = 40 + R() * 160; c.save(); c.translate(x, y); c.rotate(-.35 + R() * .3); c.scale(1, .16 + R() * .16); const G = c.createRadialGradient(0, 0, 0, 0, 0, r), k = R() > .5 ? '220,232,205' : '8,22,14'; G.addColorStop(0, `rgba(${k},.16)`); G.addColorStop(1, `rgba(${k},0)`); c.fillStyle = G; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); } yield;
    const cloud = (x, y, s, d, t, k) => { for (const P of cloudP(x, y, s, d)) { A.line(P, s * .3, k, t, t + .08, .95, .5); } };
    const pine = (x, y, s, t, k) => { A.line(bez([x, y], [x + 16 * s, y - 40 * s], [x - 20 * s, y - 70 * s], [x + 8 * s, y - 130 * s], 14), 7 * s, k[0], t, t + .03, .8, .3); for (let j = 0; j < 9; j++) { const a = j / 9, X = x + (j % 2 ? 1 : -1) * (46 - a * 26) * s, Y = y - (48 + a * 92) * s, p = new Path2D(); p.ellipse(X, Y, 30 * s, 11 * s, 0, 0, TAU); A.shape(p, k[1], A.rad(X, Y - 5 * s, 0, 30 * s, t + .02, t + .06, .95, .45, .4)); for (let u = 0; u < 9; u++) { const z = Math.PI + u / 8 * Math.PI; A.line([[X, Y + 5 * s], [X + Math.cos(z) * 28 * s, Y + Math.sin(z) * 12 * s]], 1.1 * s, k[0], t + .05, t + .06, .3, .2); } } };
    const pal = [['#7c9576', '#42604a'], ['#6f8c6c', '#38543f'], ['#86a07e', '#36523d'], ['#6b8a69', '#2c4635'], ['#7f9b78', '#263d2f'], ['#5d7d5e', '#1c3025'], ['#4b6a50', '#13221a']];
    for (let i = 0; i < 7; i++) {
      const f = wave1(50 + i * 7), base = 392 + i * 84, amp = 250 - i * 14, t = .14 + i * .095, crest = []; for (let x = -20; x <= WX + 20; x += 5) { const s = clamp(Math.abs(x - OX) / 620); crest.push([x, base - amp * (.16 + .84 * s ** 1.3) * (.55 + .5 * f(x)) - 26 * f(x * 2.3)]); }
      const p = polyP([...crest, [WX + 20, WY + 20], [-20, WY + 20]]), G = c.createLinearGradient(0, base - amp, 0, base + 190); G.addColorStop(0, pal[i][0]); G.addColorStop(1, pal[i][1]); const l = i % 2; A.shape(p, G, A.lin(l ? WX : 0, 0, l ? 0 : WX, 0, t, t + .16, .34, .34, .35)); yield;
      A.both(x => { x.save(); x.clip(p); }); // 山脊倒棱
      for (let e = 0; e < 16; e++) { const z = 1 - e / 15, w = 3 + 74 * z, h = .34 + .6 * (1 - z) ** 1.6, k = `rgba(255,255,240,${.008 + .05 * (1 - z) ** 3})`; c.strokeStyle = k; c.lineWidth = w; A.run(c, crest); m.strokeStyle = A.lin(l ? WX : 0, 0, l ? 0 : WX, 0, t, t + .16, h, h, .4); m.lineWidth = w; A.run(m, crest); }
      for (let j = 4; j < crest.length - 4; j += 2) { const [x, y] = crest[j], u = x / WX, T0 = t + .16 * (l ? 1 - u : u) + .02, sl = (crest[j + 4][1] - crest[j - 4][1]) / 40, d = sl > 0 ? 1 : -1, y0 = y + 26 + R() ** 1.5 * 150, L = 16 + R() * 34, P = bez([x, y0], [x + d * L * .25, y0 + L * .4], [x + d * L * .5, y0 + L * .75], [x + d * L * .9, y0 + L], 5); A.line(P, 1.2 + R() * 1.6, 'rgba(12,30,20,.16)', T0, T0 + .02, .24, .3); } A.both(x => x.restore()); yield;
      for (const [k, X, Y, s, d] of [[1, 640, 446, 26, 1], [1, 1420, 420, 30, -1], [3, 1240, 580, 26, 1], [3, 420, 566, 28, -1], [4, 760, 716, 24, 1], [5, 1510, 726, 34, -1], [5, 180, 760, 32, 1]]) if (k === i) cloud(X, Y, s, d, t + .12, '#b9c7a6');
      for (const [k, X, s] of [[2, 1330, 1.05], [2, 1392, .8], [4, 560, 1.2], [4, 1500, 1.35], [6, 1240, 1.1], [6, 330, 1.3]]) if (k === i) { const Y = crest[Math.round((X + 20) / 5)][1]; pine(X, Y + 8, s, t + .1, ['#26402f', '#5f8060']); } yield;
    }
  },

  /* 牙雕：一瓣一瓣从花心舒开 */
  *ya(A) {
    const { c, m, q } = A, R = rng(9), g = c.createRadialGradient(OX, OY, 60, OX, OY, 1000); g.addColorStop(0, '#3c2b1c'); g.addColorStop(1, '#120b07'); A.bg(g, q(0, .25)); yield;
    // 冰裂纹棂格做底
    const S = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 13; x++) S.push([(x + .5 + (R() - .5) * .8) * 124 - 6, (y + .5 + (R() - .5) * .8) * 114]);
    for (let i = 0; i < S.length; i++) { const [x, y] = S[i], N = S.map((s, k) => [k, Math.hypot(s[0] - x, s[1] - y)]).sort((a, b) => a[1] - b[1]).slice(1, 20); let P = [[x - 200, y - 200], [x + 200, y - 200], [x + 200, y + 200], [x - 200, y + 200]]; for (const [k] of N) { const [X, Y] = S[k], mx = (x + X) / 2, my = (y + Y) / 2, nx = X - x, ny = Y - y, f = p => (p[0] - mx) * nx + (p[1] - my) * ny, O = []; P.forEach((p, j) => { const n = P[(j + 1) % P.length], a = f(p), b = f(n); if (a <= 0) O.push(p); if (a * b < 0) { const t = a / (a - b); O.push([lerp(p[0], n[0], t), lerp(p[1], n[1], t)]); } }); P = O; } const T0 = .03 + .22 * Math.hypot(x - OX, y - OY) / 1200; A.line([...P, P[0]], 5, '#54402a', T0, T0 + .06, .62, .25); if (i % 8 === 0) yield; }
    // [花心 x, y, 半径, 俯仰, 朝向, 开放, 先后, 枝脚 x, 叶]
    const F = [[742, 148, 104, .75, -.25, 1, .4, 640], [470, 236, 74, .95, -.5, 1, .56, 560], [1398, 118, 112, .7, .3, 1, .36, 1480], [1546, 356, 142, .6, .45, 1, .4, 1590], [560, 590, 118, .7, -.35, 1, .46, 640], [1500, 712, 158, .55, .2, 1, .46, 1560], [730, 830, 150, .5, -.15, 1, .42, 740], [1262, 850, 126, .6, .15, 1, .5, 1290], [330, 780, 120, .6, -.3, 1, .56, 380], [622, 398, 40, 1.05, -.6, .42, .6, 650], [1330, 470, 46, 1.05, .5, .42, .6, 1500], [250, 480, 52, 1, -.5, .5, .62, 330]];
    const stems = F.map(([x, y, r, ti, ro, op, t, fx]) => { const dx = Math.sin(ro), P = bez([x - dx * r * .1, y + r * .1], [x - dx * r * 1.2, y + r * 1.5], [fx + (x - fx) * .5, lerp(y, 960, .6)], [fx, 960], 44); return P; });
    for (let i = 0; i < F.length; i++) { const [x, y, r, , , , t] = F[i], P = stems[i], w = 4.5 + r * .034; A.line(P, w + 4, 'rgba(10,5,2,.55)', t - .16, t - .04, .15, .05); A.line(P, w, '#7d613f', t - .16, t - .04, .78, .3); A.line(P.map(p => [p[0] - w * .22, p[1]]), w * .24, '#cbb083', t - .16, t - .04, .9, .35); } yield;
    for (let i = 0; i < F.length; i++) { const [x, y, r, , , op, t] = F[i], P = stems[i]; let d = i % 2 ? 1 : -1; for (let k = op < 1 ? 8 : 11; k < 42; k += 7 + (k % 3)) { const p = P[k], n = P[k + 1], a = Math.atan2(p[1] - n[1], p[0] - n[0]), L = (op < 1 ? 42 : 62) + r * .42 * (.75 + R() * .5); if (p[1] > 930) break; mumLeaf(A, p[0], p[1], a + d * (.95 + R() * .4), L, d * (.5 + R() * .5), t - .08 + k * .001, .25 + R() * .4); d = -d; } yield; }
    for (const k of F.map((f, i) => i).sort((a, b) => F[a][2] - F[b][2])) { const [x, y, r, ti, ro, op, t] = F[k]; yield* mumArt(A, x, y, r, ti, ro, op, t, R); }
  },

  /* 雕漆：先一层层髹红，再把牡丹刻出来 */
  *zhu(A) {
    const { c, m, q } = A, S = A.col.width / WX, H = cv(A.col.width, A.col.height), T = cv(A.col.width, A.col.height), h = H.getContext('2d'), t = T.getContext('2d'); h.scale(S, S); t.scale(S, S); diaper(h, WX, WY, 25); yield;
    const red = (a, b, x, y, r) => { const G = t.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, q(a, 0)); G.addColorStop(1, q(b, 0)); return G; }; t.fillStyle = red(.46, .74, OX, OY, 1150); t.fillRect(0, 0, WX, WY);
    const R = rng(21), F = [[1370, 210, 190, .5], [1350, 700, 210, .54], [660, 690, 190, .58], [690, 200, 160, .62], [1010, 60, 120, .68], [1010, 850, 130, .68], [300, 440, 160, .7], [1590, 455, 130, .66], [330, 90, 110, .74], [130, 760, 150, .74]];
    // 枝叶
    h.strokeStyle = '#8a8a8a'; h.lineCap = 'round'; for (let i = 0; i < F.length - 1; i++) { const a = F[i], b = F[(i + 1) % F.length]; if (Math.abs(a[0] - b[0]) > 760) continue; h.lineWidth = 13; h.strokeStyle = '#1a1a1a'; const B = bez(a, [a[0] + 90, a[1] + 160], [b[0] - 90, b[1] - 120], b, 30); h.beginPath(); B.forEach((p, k) => k ? h.lineTo(...p) : h.moveTo(...p)); h.stroke(); h.lineWidth = 8; h.strokeStyle = '#8a8a8a'; h.stroke(); }
    for (const [x, y, r, k] of F) { for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + R() * .3, L = r * (.62 + R() * .3), X = x + Math.cos(a) * r * .72, Y = y + Math.sin(a) * r * .72; leafH(h, X, Y, a + (R() - .5) * .9, L, 120 + R() * 50); t.fillStyle = red(k + .06, k + .16, x, y, r * 1.7); t.fill(petal(X, Y, a, 0, L * 1.1, L * .4)); } yield; }
    for (const [x, y, r, k] of F) { peonyH(h, x, y, r, 80, 250); t.fillStyle = red(k, k + .2, x, y, r); t.fill(circle(x, y, r * .97)); yield; }
    c.setTransform(1, 0, 0, 1, 0, 0); m.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(tint(H, '#220303', '#9a1d13'), 0, 0); yield;
    m.drawImage(H, 0, 0); m.globalCompositeOperation = 'multiply'; m.fillStyle = '#00ff00'; m.fillRect(0, 0, 1e4, 1e4); m.globalCompositeOperation = 'lighter'; m.drawImage(T, 0, 0); m.fillStyle = 'rgb(0,0,82)'; m.fillRect(0, 0, 1e4, 1e4); m.globalCompositeOperation = 'source-over'; yield;
  },

  /* 金漆镶嵌：螺钿嵌出月亮，金线勾出山水 */
  *jin(A) {
    const { c, m, q } = A, R = rng(15), g = c.createLinearGradient(0, 0, 0, WY); g.addColorStop(0, '#0a0706'); g.addColorStop(1, '#1b100a'); A.bg(g, q(0, .3, .16)); const G = '#c99b4c', G2 = '#8a6630';
    const sx = OX + 110, sy = 300, sr = 252; // 月
    for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const X = sx + x * 26 + (y & 1) * 13, Y = sy + y * 22.6, d = Math.hypot(X - sx, Y - sy); if (d > sr - 9) continue; const p = new Path2D(); for (let k = 0; k < 6; k++) p.lineTo(X + Math.cos(k / 6 * TAU + .524) * 14.2, Y + Math.sin(k / 6 * TAU + .524) * 14.2); p.closePath(); const T0 = .04 + R() * .24; A.shape(p, `hsl(${70 + R() * 130},${10 + R() * 12}%,${50 + R() * 22}%)`, q(T0, .4 + R() * .35, .5)); A.edge(p, 1.3, '#1a120d', q(T0, .15, 0)); }
    A.line(ringP(sx, sy, sr + 2), 5, G, .22, .34, .95); A.line(ringP(sx, sy, sr + 11), 1.6, G, .26, .38, .9); yield;
    const cloud = (x, y, s, d, t) => { for (const P of cloudP(x, y, s, d)) { A.line(P, 6.5, '#120b08', t, t + .1, .3, .1); A.line(P, 2.6, G, t, t + .1, .95); } };
    // 层山：洒金
    for (let i = 0; i < 4; i++) { const f = wave1(80 + i * 5), base = 560 + i * 84, amp = 210 - i * 20, T0 = .32 + i * .09, C = []; for (let x = -20; x <= WX + 20; x += 5) { const s = clamp(Math.abs(x - OX - 60) / 640); C.push([x, base - amp * (.12 + .88 * s) * (.5 + .55 * f(x)) - 16 * f(x * 2.6)]); } const p = polyP([...C, [WX + 20, WY + 20], [-20, WY + 20]]), K = c.createLinearGradient(0, base - amp, 0, base + 120); K.addColorStop(0, ['#4a3417', '#5e421c', '#73501f', '#7f5a24'][i]); K.addColorStop(.75, '#130c08'); A.shape(p, K, A.lin(0, 0, WX, 0, T0, T0 + .2, .32, .32, .35)); yield;
      A.both(x => { x.save(); x.clip(p); }); for (let j = 0; j < 2600; j++) { const k = Math.floor(R() * C.length), y = C[k][1] + R() ** 2.4 * 170, T1 = T0 + .2 * k / C.length + .02, r = .6 + R() * 1.1, X = C[k][0] + R() * 5; c.fillStyle = `rgba(222,176,96,${.25 + R() * .5})`; c.fillRect(X, y, r, r); m.fillStyle = q(T1, .8, .9); m.fillRect(X, y, r, r); } for (let j = 2; j < C.length; j += 4) { const [x, y] = C[j], L = 24 + R() * 90, T1 = T0 + .2 * x / WX + .02; A.line(bez([x, y + 3], [x + 8, y + L * .3], [x + 4, y + L * .7], [x + (R() - .3) * 34, y + L], 5), 1.2, G2, T1, T1 + .02, .7, .8); } A.both(x => x.restore()); A.line(C, 2.8, G, T0, T0 + .2, .98); yield; }
    // 楼阁
    const pav = (x, y, s, n, t) => { for (let i = 0; i < n; i++) { const Y = y - i * 62 * s, w = (118 - i * 24) * s; A.shape(polyP([[x - w * .6, Y - 38 * s], [x + w * .6, Y - 38 * s], [x + w * .6, Y], [x - w * .6, Y]]), '#5e1f15', q(t + i * .02, .45, .2)); for (let k = -3; k <= 3; k++) A.line([[x + k * w * .18, Y - 36 * s], [x + k * w * .18, Y]], 2.4 * s, G2, t + i * .02, t + i * .02 + .02, .8); const p = new Path2D(`M${x - w - 16 * s},${Y - 38 * s}Q${x - w * .5},${Y - 44 * s} ${x - w * .4},${Y - 64 * s}L${x + w * .4},${Y - 64 * s}Q${x + w * .5},${Y - 44 * s} ${x + w + 16 * s},${Y - 38 * s}Z`); A.shape(p, '#3a2712', q(t + .02 + i * .02, .6, .5)); A.edge(p, 2.6 * s, G, q(t + .02 + i * .02, .98, 1)); for (let k = -4; k <= 4; k++) A.line([[x + k * w * .09, Y - 62 * s], [x + k * w * .2, Y - 41 * s]], 1.3 * s, G, t + .04 + i * .02, t + .05 + i * .02, .9); } }; pav(1412, 640, 1.15, 3, .66); pav(1530, 690, .8, 2, .7); pav(612, 660, 1, 2, .7); yield;
    // 松
yield* pineArt(A, 1530, 912, 1.02, 1, .72, R); yield* pineArt(A, 372, 912, .98, -1, .74, R);
    for (const [x, y, k, f, rot, pose, t] of [[470, 172, .42, 1, -.1, 2, .5], [1446, 268, .92, -1, -.05, 1, .54], [634, 350, 1.12, 1, -.13, 0, .56]]) yield* craneArt(A, x, y, k, f, rot, pose, t, R);
    for (const [x, y, s, d, t] of [[560, 480, 30, 1, .6], [1500, 420, 34, -1, .62], [300, 180, 28, 1, .68], [1240, 560, 24, 1, .66], [160, 560, 30, -1, .72]]) cloud(x, y, s, d, t); yield;
    for (let r = 0; r < 6; r++) { for (let x = -40; x < WX + 60; x += 62) for (let k = 0; k < 4; k++) { const P = ringP(x + (r % 2) * 31, 806 + r * 22, 31 - k * 7.5, 12, Math.PI, TAU), T0 = .78 + .16 * x / WX; if (!k) A.shape(polyP(P), '#120b08', q(T0, .3, .1)); A.line(P, 2.2, k ? G2 : G, T0, T0 + .03, .95); } yield; }
  },

  /* 花丝：细丝掐成轮廓，填进卷丝，最后缀上金珠 */
  *si(A) {
    const { c, m, q } = A, G = '#cda052', D = '#8d6a32', g = c.createRadialGradient(OX, OY, 60, OX, OY, 1000); g.addColorStop(0, '#13261f'); g.addColorStop(1, '#060c0a'); A.bg(g, q(0, .25)); const cy = OY, W = (P, w, a, b, k = G) => A.line(P, w, k, a, b, .95), rope = (P, w, a, b) => { W(P, w, a, b, '#9a7436'); const n = P.length - 1; for (let i = 0; i < n; i++) { const [x, y] = P[i], [X, Y] = P[i + 1], l = Math.hypot(X - x, Y - y) || 1, nx = -(Y - y) / l * w * .5, ny = (X - x) / l * w * .5, t = lerp(a, b, i / n); A.line([[x + nx, y + ny], [X - nx, Y - ny]], w * .34, '#e2bb6c', t, t, 1); } };
    const coil = (x, y, r, a, t) => { const n = Math.round(r * 3.4), turns = r / 5.4, P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, z = a + u * turns * TAU; return [x + Math.cos(z) * r * (1 - u * .95), y + Math.sin(z) * r * (1 - u * .95)]; }); W(P, 1.7, t, t + .07); };
    const bead = (x, y, r, t) => A.shape(circle(x, y, r), '#d9ae5e', A.rad(x, y, 0, r, t, t, 1, .35, 1)), gem = (x, y, r, k, t) => { const S = c.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); S.addColorStop(0, mix(k, '#ffffff', .4)); S.addColorStop(.5, k); S.addColorStop(1, mix(k, '#000000', .5)); A.shape(circle(x, y, r), S, A.rad(x, y, 0, r, t, t, 1, .3, .7)); rope(ringP(x, y, r + 3, 26), 3.6, t, t + .02); };
    // 宝相花：三重花瓣
    for (const [n, r0, r1, w, t, o] of [[8, 60, 240, 92, .04, 0], [16, 214, 350, 62, .1, .5], [16, 330, 470, 74, .16, 0]]) { for (let i = 0; i < n; i++) { const a = (i + o) / n * TAU - Math.PI / 2, d = [Math.cos(a), Math.sin(a)], u = [-d[1], d[0]], at = (r, s) => [OX + d[0] * r + u[0] * s, cy + d[1] * r + u[1] * s], L = r1 - r0; for (const k of [1, .84]) for (const s of [-1, 1]) { const P = bez(at(r0, 0), at(r0 + L * .1, s * w * .62 * k), at(r0 + L * .72, s * w * .68 * k), at(r1 - (1 - k) * L * .8, 0), 26); k === 1 ? rope(P, 5, t, t + .16) : W(P, 1.6, t + .04, t + .18); }
      const T0 = .28 + t * .9 + i * .003; coil(...at(r0 + L * .62, 0), w * .22, a, T0); coil(...at(r0 + L * .36, w * .13), w * .13, a + 1, T0 + .03); coil(...at(r0 + L * .36, -w * .13), w * .13, a + 4, T0 + .03); coil(...at(r0 + L * .84, 0), w * .09, a, T0 + .05); gem(...at(r1 + 9, 0), n === 8 ? 9 : 6.5, ['#7c1020', '#1c3f86', '#14645a'][(i + n) % 3], .7 + t * .5); if (i % 4 === 3) yield; } }
    for (const [r, k, t] of [[250, 6, .44], [362, 5, .48], [486, 7, .52], [500, 3, .55]]) { rope(ringP(OX, cy, r, 240), k, t, t + .12); const n = Math.round(r / 7); for (let i = 0; i < n; i++) bead(OX + Math.cos(i / n * TAU) * (r + 9), cy + Math.sin(i / n * TAU) * (r + 9), 2.8, .66 + .1 * i / n); yield; }
    // 外圈编网
    for (let i = 0; i < 120; i++) for (const s of [-1, 1]) { const a = i / 120 * TAU; W(Array.from({ length: 15 }, (_, j) => { const z = a + s * j / 14 * .3, r = 512 + j / 14 * 78; return [OX + Math.cos(z) * r, cy + Math.sin(z) * r]; }), 1.4, .8, .92, D); } rope(ringP(OX, cy, 594, 260), 6, .84, .96); yield;
    // 四周卷草，从画边长进来
    const took = [], R = rng(4), ok = (x, y, r) => Math.hypot(x - OX, y - cy) > 606 + r && took.every(k => Math.hypot(k[0] - x, k[1] - y) > k[2] + r); for (let i = 0; i < 1500; i++) { const r = i < 200 ? 62 : i < 600 ? 40 : 22, x = R() * WX, y = R() * WY; if (ok(x, y, r)) { took.push([x, y, r]); const t = .1 + .4 * clamp((Math.hypot(x - OX, y - cy) - 600) / 500), a = R() * TAU, d = R() > .5 ? 1 : -1; rope(curlAt(x + r * Math.cos(a), y + r * Math.sin(a), a + d * Math.PI / 2, r, d, 1.6, 46), r > 30 ? 4 : 2.8, .5 - t * .6, .62 - t * .6); if (r > 30) for (let k = 0; k < 3; k++) coil(x + Math.cos(a + 2 + k) * r * .72, y + Math.sin(a + 2 + k) * r * .72, r * .17, a, .45); bead(x, y, r * .1, .76); } if (i % 50 === 0) yield; }
  },

  /* 宫毯：经线绷好，一行一行织上来 */
  *tan(A) {
    const { c, m, q } = A, K = 5, W = WX / K, H = WY / K, P = { n: '#182440', f: '#a07b41', r: '#6f291f', c: '#cdbd98', s: '#6c8399', g: '#3f5a4a', d: '#0e1628' }, X = Math.round(OX / K), Y = Math.round(OY / K);
    const k = cv(W, H, x => {
      x.fillStyle = P.n; x.fillRect(0, 0, W, H); const F = (p, col) => { x.fillStyle = col; x.fill(p); }, lot = (a, b, r, pal) => { for (const [p, col] of lotusCells(a, b, r, pal)) F(p, col); };
      // 地子：折枝与小云
      const R = rng(5); for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) { const a = i * 26 + (j % 2) * 13 + 4, b = j * 26 + 8; if (Math.hypot(a - X, b - Y) < 84 || b > H - 46) continue; if ((i + j) % 2) lot(a, b, 7.5, [P.r, P.f, P.c, P.r, P.c]); else { for (let u = 0; u < 4; u++) F(petal(a, b, u / 4 * TAU + TAU / 8, 0, 6, 2.4), P.s); F(circle(a, b, 1.3), P.f); } }
      // 团花
      for (const [r, col] of [[79, P.f], [77, P.d], [74, P.c], [72.5, P.r], [61, P.c], [59.5, P.n]]) F(circle(X, Y, r), col); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; F(petal(X, Y, a, 62, 72, 3.2), i % 2 ? P.f : P.c); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; F(petal(X, Y, a, 30, 58, 9), P.f); F(petal(X, Y, a, 32, 54, 5.5), i % 2 ? P.r : P.g); lot(X + Math.cos(a + .26) * 49, Y + Math.sin(a + .26) * 49, 6, [P.s, P.c, P.r, P.f, P.r]); } lot(X, Y, 36, [P.s, P.c, P.r, P.f, P.r]);
      // 海水江崖
      const y0 = H - 40; x.fillStyle = P.d; x.fillRect(0, y0, W, 40); const S = [P.s, P.c, P.n, P.f, P.r, P.c, P.g, P.n]; for (let i = -40; i < W + 40; i++) { x.fillStyle = S[((Math.floor((i + 400) / 3)) % 8)]; for (let j = 0; j < 26; j++) x.fillRect(Math.round(i + 8 * Math.sin(j * .16 + Math.floor(i / 24)) - j * .5), H - 26 + j, 1, 1); } for (let r = 0; r < 2; r++) for (let i = -6; i < W + 10; i += 14) for (const [q0, col] of [[8, P.c], [6.6, P.n], [5, P.s], [3.4, P.n], [2, P.c]]) F(circle(i + r * 7, y0 + 6 + r * 7, q0), col); for (const [a, s] of [[X - 118, 1], [X + 88, 1.1], [30, .8]]) for (let i = -2; i <= 2; i++) { const h0 = (34 - Math.abs(i) * 9) * s; F(petal(a + i * 7 * s, H - 14, -Math.PI / 2, 0, h0 + 14, 6 * s), [P.g, P.s, P.r][Math.abs(i)]); F(petal(a + i * 7 * s, H - 14, -Math.PI / 2, 0, h0 + 8, 3 * s), P.c); }
      // 上缘回纹边
      x.fillStyle = P.r; x.fillRect(0, 0, W, 13); x.fillStyle = P.f; x.fillRect(0, 13, W, 2); x.fillStyle = P.c; for (let i = 1; i < W; i += 11) { x.fillRect(i, 2, 9, 1); x.fillRect(i, 2, 1, 9); x.fillRect(i, 10, 7, 1); x.fillRect(i + 6, 5, 1, 6); x.fillRect(i + 3, 5, 4, 1); }
    }); yield;
    c.imageSmoothingEnabled = false; c.drawImage(k, 0, 0, WX, WY); const R = rng(8); for (let y = 0; y < H; y++) { c.fillStyle = `rgba(${R() > .5 ? '255,236,200' : '0,0,0'},${R() * .09})`; c.fillRect(0, y * K, WX, K); for (let x = 0; x < W; x++) { const t = .05 + .84 * (1 - y / H) + R() * .035; m.fillStyle = q(t, 0, 0); m.fillRect(x * K, y * K, K, K); c.fillStyle = `rgba(0,0,0,${R() * .22})`; c.fillRect(x * K, y * K, K, K); } if (y % 6 === 0) yield; }
    // 每个结鼓起一点
    const S = A.col.width / WX, n = K * S, dome = cv(Math.round(n * 20), Math.round(n * 20), x => { x.scale(S, S); for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { const a = (i + .5) * K, b = (j + .5) * K, G = x.createRadialGradient(a, b, 0, a, b, K * .62); G.addColorStop(0, 'rgb(0,190,30)'); G.addColorStop(1, 'rgb(0,60,0)'); x.fillStyle = G; x.fillRect(i * K, j * K, K, K); } }); m.globalCompositeOperation = 'lighter'; for (let y = 0; y < WY; y += 100) { for (let x = 0; x < WX; x += 100) m.drawImage(dome, x, y, 100, 100); yield; } m.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(0,0,0,.24)'; for (let x = 0; x < W; x++) c.fillRect(x * K + K - .8, 0, .8, WY); for (let y = 0; y < H; y++) c.fillRect(0, y * K + K - .8, WX, .8);
  },

  /* 京绣：一针一针，最后盘上金线 */
  *xiu(A) {
    const { c, m, q } = A, R = rng(33), g = c.createLinearGradient(0, 0, WX, WY); g.addColorStop(0, '#101a34'); g.addColorStop(.5, '#1a2748'); g.addColorStop(1, '#0c142a'); A.bg(g, q(0, .3, .12)); for (let x = 0; x < WX; x += 2) { c.fillStyle = `rgba(150,170,215,${.02 + .035 * R()})`; c.fillRect(x, 0, .8, WY); } yield;
    const st = (x, y, X, Y, k, w, t, h) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); m.strokeStyle = q(t, h ?? .4 + R() * .45, .42); m.lineWidth = w; m.beginPath(); m.moveTo(x, y); m.lineTo(X, Y); m.stroke(); }, v = (k, a = .1) => mix(k, R() > .5 ? '#f0e6d2' : '#160a10', R() * a), GO = '#cfa251';
    const gold = (P, w, t0, t1) => { A.line(P, w, '#a57c36', t0, t1, .95); for (let i = 0; i < P.length - 1; i++) { const [x, y] = P[i], [X, Y] = P[i + 1]; if (i % 2) st(x, y, lerp(x, X, .6), lerp(y, Y, .6), '#ecc676', w * .5, lerp(t0, t1, i / P.length), 1); } };
    const leaf = (x, y, a, L, k, t) => { const n = Math.round(L * 1.7), tip = [x + Math.cos(a) * L, y + Math.sin(a) * L], bend = .16, at = u => { const z = a + (u - .5) * bend; return [x + Math.cos(z) * L * u, y + Math.sin(z) * L * u]; }; for (let i = 0; i < n; i++) { const u = i / n, w = Math.sin(Math.PI * u ** .8) * L * .24, [X, Y] = at(u); for (const s of [-1, 1]) { const z = a + s * .72; st(X, Y, X + Math.cos(z) * w * 1.25, Y + Math.sin(z) * w * 1.25, v(mix(k[0], k[1], s > 0 ? .2 + R() * .3 : .55 + R() * .4)), 2, t + u * .06); } } gold(Array.from({ length: 15 }, (_, i) => at(i / 14)), 2.4, .8 + t * .2, .84 + t * .2); };
    const peony = function* (x, y, r, pal, t) {
      for (const [L, [k, n]] of [[1, 8], [.83, 7], [.65, 7], [.47, 6], [.3, 5]].entries()) { for (let i = 0; i < n; i++) { const a0 = (i + L * .47) / n * TAU + .2, sp = TAU / n * .64, N = Math.round((900 * k + 90) * (r / 190) ** 1.3), E = u => r * k * (1 - .08 * u * u - .34 * u ** 4 - .05 * Math.exp(-u * u * 50) + .012 * Math.sin(u * 17 + i)); for (let j = 0; j < N; j++) { const u = R() * 2 - 1, row = clamp(1 - j / N + (R() - .5) * .2), e = E(u), r1 = lerp(r * k * .22, e, .28 + .72 * row), len = r * k * .3, A0 = a0 + u * sp, A1 = a0 + u * sp * .86; st(x + Math.cos(A1) * (r1 - len), y + Math.sin(A1) * (r1 - len), x + Math.cos(A0) * r1, y + Math.sin(A0) * r1, v(mix(pal[0], pal[1], clamp((r1 / (r * k)) ** 2.4 - .28 * u ** 4 + (R() - .5) * .08))), 1.9, t + L * .035 + .03 * (1 - row)); } gold(Array.from({ length: 27 }, (_, j) => { const u = j / 13 - 1, e = E(u) + 1; return [x + Math.cos(a0 + u * sp) * e, y + Math.sin(a0 + u * sp) * e]; }), 2.2, .84 + L * .01 + i * .004, .87 + L * .01 + i * .004); if (i % 2) yield; } }
      for (let i = 0; i < 70; i++) { const a = i * 2.4, d = r * .02 * Math.sqrt(i), X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; A.shape(circle(X, Y, r * .022 + 1), i % 3 ? '#c79c46' : '#e6d6a6', A.rad(X, Y, 0, r * .022 + 1, .7 + i * .001, .7 + i * .001, 1, .3, .6)); } };
    // 枝
    const br = (P, w, t0, t1) => { const n = P.length - 1; for (let i = 0; i < n; i++) for (let k = -3; k <= 3; k++) st(P[i][0] + k * w / 3, P[i][1], P[i + 1][0] + k * w / 3, P[i + 1][1] + 2, v(k < 0 ? '#4e3320' : '#8d6238', .14), 2.4, lerp(t0, t1, i / n)); }; br(bez([1640, 860], [1440, 760], [1530, 520], [1370, 380], 60), 8, .02, .14); br(bez([1450, 640], [1380, 560], [1480, 300], [1300, 150], 46), 6, .08, .18); br(bez([-20, 820], [240, 780], [460, 640], [640, 690], 60), 7, .02, .14); br(bez([420, 690], [520, 560], [560, 380], [700, 250], 50), 5, .08, .2); yield;
    const g1 = ['#1f3d36', '#8d9f78'], g2 = ['#28483f', '#a5ac82']; for (const [x, y, a, L, k, t] of [[1430, 620, .2, 190, g1, .14], [1470, 480, -.5, 170, g2, .16], [1330, 540, 2.6, 160, g1, .16], [1400, 300, -.2, 190, g2, .18], [1230, 250, 2.7, 150, g1, .2], [1370, 110, -.9, 150, g2, .2], [1210, 90, -2.4, 130, g1, .22], [520, 640, -.9, 150, g2, .14], [600, 760, .7, 170, g1, .16], [430, 700, 2.4, 160, g1, .14], [560, 440, 2.9, 150, g2, .18], [700, 330, .4, 140, g1, .2], [660, 190, -2.2, 140, g2, .22], [780, 230, -.4, 130, g1, .22], [1530, 740, 1.2, 170, g2, .14], [230, 740, -1.4, 150, g1, .12], [120, 800, -2.2, 130, g2, .12]]) { leaf(x, y, a, L, k, t); yield; }
    yield* peony(1290, 172, 108, ['#6e4a63', '#d2bfce'], .36); yield* peony(1400, 400, 172, ['#651826', '#d9ab9d'], .4); yield* peony(1240, 640, 128, ['#87505a', '#e0d0c2'], .46); yield* peony(620, 640, 158, ['#7a2a34', '#ddb6a6'], .42); yield* peony(720, 268, 116, ['#3d4b74', '#bcc3cc'], .46); yield* peony(300, 720, 104, ['#87505a', '#e0d0c2'], .48);
    // 蝶
    const wing = (x, y, a, L, p, t) => { for (let i = 0; i < 420; i++) { const u = R() * 2 - 1, z = a + u * .55, l = L * (1 - .3 * u * u), e = .3 + R() * .7; st(x + Math.cos(z) * l * (e - .3), y + Math.sin(z) * l * (e - .3), x + Math.cos(z) * l * e, y + Math.sin(z) * l * e, v(mix(p[0], p[1], e)), 1.8, t + e * .04); } gold(Array.from({ length: 13 }, (_, j) => { const u = j / 6 - 1; return [x + Math.cos(a + u * .55) * L * (1 - .3 * u * u), y + Math.sin(a + u * .55) * L * (1 - .3 * u * u)]; }), 2, .92, .95); }; for (const [x, y, s, r] of [[1010, 92, 1, .2], [900, 190, .62, -.4]]) { for (const [a, L, p] of [[-2.3, 78, ['#2a4468', '#c0a468']], [-.7, 82, ['#2a4468', '#c0a468']], [2.6, 52, ['#84412a', '#d6c093']], [.5, 54, ['#84412a', '#d6c093']]]) wing(x, y, a + r, L * s, p, .62); gold([[x, y - 18 * s], [x, y + 26 * s]], 5 * s, .68, .7); yield; }
    // 海水江崖，盘金收尾
    for (let r = 0; r < 5; r++) { for (let x = -30; x < WX + 40; x += 54) { const X = x + (r % 2) * 27, Y = 812 + r * 24, T0 = .74 + .18 * clamp(Math.abs(X - OX) / 1000) + r * .008; A.shape(circle(X, Y, 27), '#14203e', q(T0, .3, .1)); for (const [k, w] of [['#b8954c', 26], ['#c9ccc0', 20], ['#6b8a8c', 14], ['#36546b', 8]].entries()) { const P = ringP(X, Y, w[1], 12, Math.PI, TAU); k ? P.slice(1).forEach((p, i) => st(...P[i], ...p, v(w[0]), 4.2, T0)) : gold(P, 3, T0 + .04, T0 + .06); } } yield; }
  }
};

// ground 换款时只染蓝色的地子；g0 未做时的底色；mid 中间的一道（漆、开料面）；glow 正在做的那一线；relief 凹凸；grades 换款时的染色 [量, 染色, 垫底色]
const LOOKS = {
  hero: { g0: '#000000', glow: '#ffd58a', relief: 1.2, dust: '#d9b271' },
  lan: { g0: '#4a2a1a', glow: '#ff8a3c', relief: 3.2, dust: '#e0b45e', ground: 1, grades: [[0, '#ffffff', '#000000'], [.8, '#3450b4', '#000000'], [.85, '#c4c4b6', '#000000']] },
  yu: { g0: '#2c2117', mid: '#2e4335', midAt: .12, glow: '#cfe8c0', relief: 2.2, dust: '#c9dcb8', grades: [[0, '#ffffff', '#000000'], [.85, '#d8d2bb', '#000000'], [.55, '#3d8058', '#000000'], [.9, '#66706a', '#000000']] },
  ya: { g0: '#120c08', glow: '#fff0cc', relief: 3.1, res: 1.75, dust: '#e6d6b0', grades: [[0, '#ffffff', '#000000'], [.6, '#a87a45', '#000000'], [.55, '#c98672', '#000000']] },
  zhu: { g0: '#24160e', mid: '#741711', midAt: .36, glow: '#ff7a4a', relief: 4.2, dust: '#d2573c', grades: [[0, '#ffffff', '#000000'], [1, '#e0a03a', '#000000'], [.96, '#5e534c', '#000000']] },
  jin: { nacre: 1, g0: '#0a0706', glow: '#ffd98f', relief: 2.9, res: 1.75, dust: '#e6bd70', grades: [[0, '#ffffff', '#000000'], [0, '#ffffff', '#5a120b'], [0, '#ffffff', '#32142a']] },
  si: { g0: '#070d0b', glow: '#ffe0a0', relief: 2.6, dust: '#f0cc80', grades: [[0, '#ffffff', '#000000'], [.95, '#dcdedd', '#000000']] },
  tan: { g0: '#6f6148', warp: 1, glow: '#ffe7b8', relief: 1.5, dust: '#cdbd98', ground: 1, grades: [[0, '#ffffff', '#000000'], [.8, '#3f7a86', '#000000'], [.92, '#a8402f', '#000000']] },
  xiu: { g0: '#101a34', glow: '#ffe4b0', relief: 2.2, dust: '#cfd6ea', ground: 1, grades: [[0, '#ffffff', '#000000'], [.92, '#c9c8b8', '#24261f'], [.96, '#a8202e', '#25040a']] }
};
