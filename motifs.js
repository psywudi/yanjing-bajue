// 场景里的大件纹样：仙鹤（螺钿嵌）与菊花（牙雕）。都画在 sheet() 给的两张图上
const ribbon = (C, W) => { // 沿中线 C 张开宽度 W，返回左右两边
  const l = [], r = []; for (let i = 0; i < C.length; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], k = W[i] / (Math.hypot(dx, dy) || 1); l.push([C[i][0] - dy * k, C[i][1] + dx * k]); r.push([C[i][0] + dy * k, C[i][1] - dx * k]); } return [l, r];
};
const closeP = (l, r) => { const Q = [...l, ...[...r].reverse()], n = Q.length, p = new Path2D(), M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...M(Q[n - 1], Q[0])); for (let i = 0; i < n; i++) p.quadraticCurveTo(Q[i][0], Q[i][1], ...M(Q[i], Q[(i + 1) % n])); p.closePath(); return p; };

/* 仙鹤。x,y 身体中心；s 大小；f 朝向；rot 仰俯；pose 0 双翅高举、1 一扬一落、2 滑翔 */
function* craneArt(A, x, y, s, f, rot, pose, t, R) {
  const { c, m, q } = A, G = '#d2a452', DK = '#0f0906', cr = Math.cos(rot), sr = Math.sin(rot), T = (u, v) => [x + f * s * (u * cr - v * sr), y + s * (u * sr + v * cr)], lw = Math.max(.8, 1.05 * Math.sqrt(s));
  const lay = (p, col, T0, h, g) => { A.edge(p, lw * 3, DK, q(T0, .12, .05)); A.shape(p, col, q(T0, h, g)); };
  // 一根羽：中线微弯，圆尖，带羽轴和羽枝
  const feather = (u, v, a, L, w, bend, kind, T0, dim = 1, barb = 1) => {
    const n = 11, C = [], W = []; let X = u, Y = v; for (let i = 0; i <= n; i++) { const k = i / n; C.push(T(X, Y)); W.push(s * w * Math.min(1, .5 + k * 1.6) * Math.sqrt(Math.max(0, 1 - Math.max(0, (k - .66) / .34) ** 2.2))); const z = a + bend * k; X += Math.cos(z) * L / n; Y += Math.sin(z) * L / n; }
    const [l, r] = ribbon(C, W), p = closeP(l, r), b = C[0], e = C[n], g = c.createLinearGradient(...b, ...e), blk = kind === 1;
    const k3 = blk ? ['#0d0807', '#1d130e', '#33231a'] : ['#77725f', '#c6c1ad', '#efeadb'].map(v => mix('#1a1512', v, dim)); g.addColorStop(0, k3[0]); g.addColorStop(.45, k3[1]); g.addColorStop(1, k3[2]);
    const h = blk ? .42 : .52 + R() * .07, gl = blk ? .22 : .42; lay(p, g, T0, h, gl);
    // 羽枝：一侧亮一侧暗，才有薄厚
    c.fillStyle = blk ? 'rgba(255,205,130,.05)' : 'rgba(40,28,20,.16)'; c.fill(closeP(C, r)); m.fillStyle = q(T0, h - .05, gl); m.fill(closeP(C, r));
    if (barb) { const N = Math.round(L / 5); c.lineWidth = .7; c.strokeStyle = blk ? 'rgba(210,164,82,.34)' : 'rgba(70,52,34,.34)'; c.beginPath(); for (let j = 2; j < N; j++) { const k = j / N * (n - 1.4), i = Math.floor(k), o = k - i, P = (Q, d = 0) => { const w = Math.min(n, i + d); return [lerp(Q[w][0], Q[Math.min(n, w + 1)][0], o), lerp(Q[w][1], Q[Math.min(n, w + 1)][1], o)]; }; c.moveTo(...P(C)); c.lineTo(...P(l, 1)); c.moveTo(...P(C)); c.lineTo(...P(r, 1)); } c.stroke(); }
    A.edge(p, lw, blk ? G : mix('#6a4d22', G, dim), q(T0 + .02, .95, 1)); A.line(C.slice(0, n - 1), lw * .9, blk ? G : mix('#6a4d22', '#b98b41', dim), T0 + .02, T0 + .02, .9, 1);
  };
  // 一只翅：S 肩、W 腕、H 翼尖骨；羽毛沿骨架排开，再压三层覆羽
  const wing = function* (S, E, W, H, a, b, Lp, Ls, d, T0, dim) {
    const at = (P, k) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(k * n)), o = k * n - i; return [lerp(P[i][0], P[i + 1][0], o), lerp(P[i][1], P[i + 1][1], o)]; }, arm = [S, E, W], hand = [W, H], all = [S, E, W, H];
    for (let i = 0; i < 13; i++) { const k = i / 12, P = at(arm, k); feather(...P, lerp(b[0], b[1], k), Ls * (.86 + .2 * Math.sin(k * 2.6)), 6.6, -d * .3, 1, T0 + .01 * k, dim); }
    for (let i = 0; i < 11; i++) { const k = i / 10, P = at(hand, k); feather(...P, lerp(a[0], a[1], k), Lp * (.8 + .32 * Math.sin(.5 + k * 1.9)), 6.4 - k * 1.4, d * (.12 + .2 * k), 0, T0 + .02 + .02 * k, dim); } yield;
    const dir = k => k < .62 ? lerp(b[0], b[1], k / .62) : lerp(a[0], a[1], (k - .62) / .38);
    for (const [n, L, w, o] of [[19, .47, 6.2, 0], [21, .29, 5.2, .5], [23, .16, 4.2, 0]]) for (let i = 0; i < n; i++) { const k = (i + o * .9) / n, P = at(all, k); feather(...P, dir(k), lerp(Ls, Lp, k) * L * (1 - .3 * k), w * (1 - .3 * k), 0, 0, T0 + .04, dim, L > .4); }
    const C = bez(S, [lerp(S[0], E[0], 1.1), lerp(S[1], E[1], 1.1)], [W[0] + (W[0] - E[0]) * .2, W[1] - (H[1] - W[1]) * .4], H, 16), wd = C.map((_, i) => s * lerp(3.4, 1.1, i / 16)), [l, r] = ribbon(C.map(p => T(...p)), wd); lay(closeP(l, r), mix('#1a1512', '#e9e3d2', dim), T0 + .05, .62, .42); A.edge(closeP(l, r), lw, G, q(T0 + .05, .95, 1)); yield;
  };
  const up = [[12, -7], [4, -36], [30, -72], [34, -104], [-2.42, -1.62], [-3.02, -2.5], 128, 92, 1], upF = [[22, -6], [30, -34], [62, -60], [76, -88], [-1.95, -1.05], [-2.6, -2.0], 118, 82, 1];
  const dn = [[10, 2], [0, 28], [22, 62], [22, 92], [2.5, 1.72], [3.0, 2.55], 118, 84, -1], gl = [[14, -8], [-4, -30], [6, -66], [-8, -96], [-2.75, -2.05], [-3.12, -2.75], 126, 88, 1];
  const [far, near] = [[upF, up], [up, dn], [upF, gl]][pose];
  yield* wing(...far, t, .62);
  // 腿：细长向后伸直，末端收趾
  for (const e of [0, 1]) { const P = bez([-34, 6 + e * 3], [-70, 12 + e * 5], [-96, 12 + e * 8], [-148, 24 + e * 10], 18).map(p => T(...p)); A.line(P, 4.4 * s, DK, t + .04, t + .06, .2, .1); A.line(P, 2.5 * s, '#6d5230', t + .04, t + .06, .8, .5); A.line(P, .9 * s, G, t + .04, t + .06, .95); A.shape(circle(...T(-92, 13 + e * 7), 2.6 * s), '#8a6a3a', q(t + .05, .9, .7)); for (const k of [-.12, .05, .24]) A.line([T(-147, 24 + e * 10), T(-147 - 24 * Math.cos(k), 24 + e * 10 + 24 * Math.sin(k + .16))], 1.5 * s, '#8a6a3a', t + .06, t + .07, .85, .8); }
  for (let i = 0; i < 6; i++) feather(-30, -3 + i * 1.6, Math.PI + .2 - i * .1, 50 - Math.abs(i - 2.5) * 4, 6, .05, 0, t + .05, .85); // 尾
  // 身：胸圆尾收，覆鳞羽
  const bT = [[58, -3], [50, -13], [26, -19], [0, -17], [-24, -11], [-46, -3], [-42, 4], [-18, 12], [10, 16], [36, 14], [54, 7]].map(p => T(...p)), body = new Path2D(), M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; body.moveTo(...M(bT[bT.length - 1], bT[0])); bT.forEach((p, i) => body.quadraticCurveTo(...p, ...M(p, bT[(i + 1) % bT.length]))); body.closePath();
  const bg = c.createLinearGradient(...T(0, -20), ...T(0, 17)); bg.addColorStop(0, '#f1ecde'); bg.addColorStop(.55, '#cfcab7'); bg.addColorStop(1, '#7f7866'); const mg = m.createLinearGradient(...T(0, -20), ...T(0, 17)); mg.addColorStop(0, q(t + .05, .5, .42)); mg.addColorStop(.45, q(t + .05, .64, .42)); mg.addColorStop(1, q(t + .05, .4, .42)); A.edge(body, lw * 3.4, DK, q(t + .05, .12, .05)); A.shape(body, bg, mg);
  A.both(z => { z.save(); z.clip(body); }); for (let i = 0; i < 15; i++) for (let j = -3; j <= 3; j++) { const u = 52 - i * 7 - (j & 1) * 3.5, v = j * 5.4 - 1, P = Array.from({ length: 7 }, (_, k) => { const z = 1.9 + k / 6 * 2.5; return T(u + Math.cos(z) * 5.6, v + Math.sin(z) * 3.9); }); A.line(P, .8, 'rgba(120,88,44,.62)', t + .06, t + .06, .5, .42); } A.both(z => z.restore()); A.edge(body, lw * 1.1, G, q(t + .06, .96, 1)); yield;
  // 颈：白颈，喉前一道黑
  const N = bez([42, -4], [74, 10], [90, -20], [131, -19], 26), nw = N.map((_, i) => s * lerp(11.5, 4.1, Math.min(1, (i / 26) ** .62))), [nl, nr] = ribbon(N.map(p => T(...p)), nw), neck = closeP(nl, nr), ng = c.createLinearGradient(...T(42, 0), ...T(131, -19)); ng.addColorStop(0, '#e6e0cf'); ng.addColorStop(1, '#f3eee1'); for (const S of [nl, nr]) A.line(S.slice(5), lw * 3.2, DK, t + .07, t + .07, .12, .05); A.shape(neck, ng, q(t + .07, .6, .42)); for (const S of [nl, nr]) A.line(S.slice(4), lw, G, t + .07, t + .08, .95);
  { const lo = f > 0 ? nl : nr, k0 = 7, C = N.map(p => T(...p)), a = lo.slice(k0), b = C.slice(k0).map((p, i) => { const k = Math.min(1, i / 6) * .95; return [lerp(lo[i + k0][0], p[0], k * .95), lerp(lo[i + k0][1], p[1], k * .95)]; }), p = closeP(a, b); A.shape(p, '#2b1b12', q(t + .08, .46, .2)); A.line(b.slice(2), lw * .7, '#8a6a3a', t + .08, t + .09, .8, .8); }
  A.both(z => { z.save(); z.clip(neck); }); for (let i = 0; i < 7; i++) for (let j = -3; j <= 3; j++) { const u = 73 - i * 6 - (j & 1) * 3, v = j * 4.6 - 1, P = Array.from({ length: 7 }, (_, k) => { const z = 1.9 + k / 6 * 2.5; return T(u + Math.cos(z) * 4.8, v + Math.sin(z) * 3.4); }); A.line(P, .8, `rgba(120,88,44,${.14 + i * .07})`, t + .08, t + .08, .54, .42); } A.both(z => z.restore());
  // 头：喙、眼、丹顶
  const beak = polyP([T(138, -22.5), T(158, -19.5), T(177, -14.6), T(157, -15.6), T(138, -15.4)]); beak.closePath(); A.edge(beak, lw * 2.6, DK, q(t + .08, .12, .05)); A.shape(beak, '#a88a4e', q(t + .08, .72, .8)); A.line([T(139, -18.6), T(174, -14.9)], .9 * s, '#2a1a0e', t + .09, t + .09, .3, .2);
  const hd = closeP([[121, -18.5], [124, -22.4], [129, -24.4], [134, -24], [139, -21.6]].map(p => T(...p)), [[122, -13.2], [127, -12.6], [132, -13], [136, -14.2], [140, -16.4]].map(p => T(...p))); A.edge(hd, lw * 2.4, DK, q(t + .08, .12, .05)); A.shape(hd, '#efe9da', q(t + .08, .66, .42)); A.edge(hd, lw * .8, G, q(t + .08, .95, 1));
  A.shape(closeP([[118, -15.2], [125, -17.4], [131, -18.6], [138, -19]].map(p => T(...p)), [[118, -12.4], [125, -12.9], [131, -13.6], [138, -16.2]].map(p => T(...p))), '#2b1b12', q(t + .08, .5, .2));
  const cap = polyP(Array.from({ length: 13 }, (_, i) => { const k = i / 12; return T(124.5 + k * 14.5, -21.9 + k * 1.2 - Math.sin(k * Math.PI) * 3.4); })); cap.closePath(); A.shape(cap, '#c23222', q(t + .09, .86, .35)); A.edge(cap, lw * .7, '#e08a4c', q(t + .09, .95, .8)); A.shape(circle(...T(134.4, -18.7), 1.25 * s), '#e8bd68', q(t + .09, .95, 1)); A.shape(circle(...T(134.6, -18.7), .7 * s), '#120a07', q(t + .09, .6, .3)); yield;
  // 近翅压在身上，肩羽盖住翅根
  yield* wing(...near, t + .05, 1); const v = Math.sign(near[2][1]); for (let i = 0; i < 9; i++) feather(near[0][0] + 12 - i * 2.4, near[0][1] + (i % 3 - 1) * 4 + v * 3, Math.PI - .12 + (i % 3 - 1) * .2, 30 - i, 5, 0, 0, t + .1, 1, 0);
}

/* 菊花。每瓣先在立体里走一条弧线，再投影：外层下垂，里层内抱。tilt 俯仰，roll 朝向，open 开放程度 */
function* mumArt(A, x, y, r, tilt, roll, open, t, R) {
  const { c, m, q } = A, ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll), NL = 10, L0 = Math.round((1 - open) * NL);
  const proj = (X, Y, Z) => { const v = Y * ct - Z * st; return [x + r * (X * cr - v * sr), y + r * (X * sr + v * cr), Y * st + Z * ct]; };
  const shade = c.createRadialGradient(x, y, r * .2, x, y, r * 1.12); shade.addColorStop(0, `rgba(8,4,2,${open < 1 ? .25 : .75})`); shade.addColorStop(1, 'rgba(8,4,2,0)'); c.fillStyle = shade; c.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
  for (let L = L0; L < NL; L++) {
    const u = L / (NL - 1), n = Math.round(lerp(23, 9, u ** 1.15)), P = [];
    for (let i = 0; i < n; i++) {
      const th0 = (i + (L % 2) * .5) / n * TAU + (R() - .5) * .16, len = lerp(.98, .3, u ** .85) * (.9 + R() * .18), a0 = lerp(.5, 1.25, u) + (R() - .5) * .12, a1 = lerp(-.75, 2.3, u ** .9) + (R() - .5) * .4, hook = u < .6 && R() < .5 ? 1.6 + R() * 1.6 : 0, tw = (R() - .5) * lerp(.42, .2, u), wd = lerp(.076, .05, u ** 1.6) * (.9 + R() * .22), K = 12;
      let ro = lerp(.1, .035, u), z = lerp(-.08, .06, u); const C = [], l = [], rr = []; let dep = 0;
      for (let j = 0; j <= K; j++) { const k = 1 - (1 - j / K) ** 1.45, dk = (1 - (1 - (j + 1) / K || 0) ** 1.45) - k, th = th0 + tw * k * k, X = ro * Math.cos(th), Y = ro * Math.sin(th), w = wd * (.42 + .58 * Math.min(1, k * 1.7)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (k - .74) / .26) ** 2.4)); C.push(proj(X, Y, z)); l.push(proj(X - Math.sin(th) * w, Y + Math.cos(th) * w, z)); rr.push(proj(X + Math.sin(th) * w, Y - Math.cos(th) * w, z)); dep += C[j][2] / (K + 1); const al = lerp(a0, a1, k) + hook * Math.max(0, k - .72) * 3; if (j < K) { ro += Math.cos(al) * len * dk; z += Math.sin(al) * len * dk; } }
      P.push({ C, l, rr, dep, th0 });
    }
    P.sort((a, b) => a.dep - b.dep);
    for (const { C, l, rr, dep } of P) {
      const p = closeP(l, rr), b = C[0], e = C[12], T0 = t + .03 + .16 * (1 - u), T1 = T0 + .04, lit = clamp(.2 + dep * .55 + u * .3), D = (Math.hypot(e[0] - b[0], e[1] - b[1]) < 2 ? [b[0], b[1], b[0], b[1] - 4] : [b[0], b[1], e[0], e[1]]), g = c.createLinearGradient(...D);
      const h0 = clamp(.24 + dep * .3 + u * .12, .16, .7), h1 = clamp(h0 + .2, .3, .95), H = (o, gl = .35) => A.lin(...D, T0, T1, clamp(h0 + o), clamp(h1 + o), gl);
      g.addColorStop(0, mix('#24160c', '#7a5b39', lit)); g.addColorStop(.42, mix('#7c5f3f', '#c4a67c', lit)); g.addColorStop(.86, mix('#b7986c', '#efdfc0', lit)); g.addColorStop(1, mix('#cbb084', '#fbf1da', lit));
      A.edge(p, r * .03, 'rgba(14,7,3,.55)', H(-.2, .1)); A.shape(p, g, H(-.05)); // 压在下层上的影
      const mid = k => closeP(C.map((v, i) => [lerp(v[0], l[i][0], k), lerp(v[1], l[i][1], k)]), C.map((v, i) => [lerp(v[0], rr[i][0], k), lerp(v[1], rr[i][1], k)])); m.fillStyle = H(0); m.fill(mid(.74)); m.fillStyle = H(.05); m.fill(mid(.46));
      c.fillStyle = 'rgba(48,28,12,.17)'; c.fill(closeP(C, rr)); // 背光的半边
      const vein = (k, w, col, o) => { const Q = C.slice(1, 11).map((v, i) => { const S = k > 0 ? l : rr, z = Math.abs(k); return [lerp(v[0], S[i + 1][0], z), lerp(v[1], S[i + 1][1], z)]; }); c.strokeStyle = col; c.lineWidth = w; A.run(c, Q); m.strokeStyle = H(o, .2); m.lineWidth = w; A.run(m, Q); };
      vein(.001, Math.max(.8, r * .009), 'rgba(58,34,16,.5)', -.12); vein(.52, .7, 'rgba(70,44,22,.32)', -.05); vein(-.52, .7, 'rgba(70,44,22,.32)', -.05); vein(.93, .9, `rgba(255,246,222,${.2 + .4 * lit})`, .1);
    }
    if (L % 2) yield;
  }
}
// 菊叶：三对裂片，叶脉通到每个裂尖；叶身沿中脉折成一明一暗
function mumLeaf(A, x, y, a, L, bend, t, lit = .4) {
  const { c, m, q } = A, n = 48, C = []; let X = x, Y = y; for (let i = 0; i <= n; i++) { C.push([X, Y]); const z = a + bend * (i / n); X += Math.cos(z) * L / n; Y += Math.sin(z) * L / n; }
  const side = d => C.map((p, i) => { const k = i / n, z = a + bend * k, lobe = Math.abs(Math.sin(Math.PI * (k * 3.5 + .02))) ** .55, w = L * .36 * Math.sin(Math.PI * Math.min(1, k * .93 + .07) ** .85) * (.42 + .58 * lobe) * (1 + .05 * Math.sin(k * 80)), fw = w * .42; return [p[0] + Math.cos(z) * fw - Math.sin(z) * w * d, p[1] + Math.sin(z) * fw + Math.cos(z) * w * d]; });
  const l = side(1), r = side(-1), p = closeP(l, r), e = C[n]; A.edge(p, 5, 'rgba(10,5,2,.6)', q(t, .14, .05));
  for (const [S, k, h] of [[l, 0, .5], [r, .28, .38]]) { const g = c.createLinearGradient(x, y, ...e); g.addColorStop(0, mix('#2c1c10', '#6d5133', lit - k * .5)); g.addColorStop(1, mix('#7d6041', '#d2b78d', lit - k)); A.shape(closeP(C, S), g, A.lin(x, y, ...e, t, t + .06, h, h + .16, .3)); }
  A.edge(p, 1.2, `rgba(236,214,174,${.25 + lit * .35})`, A.lin(x, y, ...e, t, t + .06, .55, .8, .35)); A.line(C, 2.2, '#c3a479', t, t + .06, .85, .35);
  for (const S of [l, r]) for (const k of [.14, .43, .715]) { const i = Math.round(k * n), j = Math.max(1, i - 5), E = S[i], o = C[j]; A.line([o, [lerp(o[0], E[0], .5) + (C[i][0] - o[0]) * .1, lerp(o[1], E[1], .5) + (C[i][1] - o[1]) * .1], [lerp(o[0], E[0], .9), lerp(o[1], E[1], .9)]], 1.2, 'rgba(202,172,128,.8)', t + .03, t + .06, .75, .3); }
}

/* 松：干有鳞，枝托着一层层针扇 */
function* pineArt(A, x, y, s, d, t, R) {
  const { c, m, q } = A, G = '#cb9c4c', T = (u, v) => [x + d * s * u, y + s * v], bough = (P, w0, w1, T0) => { const n = P.length - 1, W = P.map((_, i) => s * lerp(w0, w1, (i / n) ** .7) * (1 + .13 * Math.sin(i * 1.9) + .1 * R())), [l, r] = ribbon(P, W), p = closeP(l, r), g = c.createLinearGradient(...l[n >> 1], ...r[n >> 1]); g.addColorStop(0, '#6e4e27'); g.addColorStop(.5, '#46301a'); g.addColorStop(1, '#1d130b'); A.edge(p, 4, '#0d0805', q(T0, .12, .05)); A.shape(p, g, q(T0 + .01, .55, .4)); A.edge(p, 1.2, G, q(T0 + .03, .95, 1));
    if (w0 > 8) { A.both(z => { z.save(); z.clip(p); }); for (let i = 1; i < n; i++) for (let j = -1; j < 2; j++) { const k = P[i], o = j * W[i] * .62 + (i & 1) * 3 * s, a = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]); A.line(Array.from({ length: 7 }, (_, e) => { const z = a - 1.4 + e / 6 * 2.8; return [k[0] - Math.sin(a) * o + Math.cos(z) * 7 * s, k[1] + Math.cos(a) * o + Math.sin(z) * 6 * s]; }), 1, '#a67c3c', T0 + .03, T0 + .03, .82, .8); } A.both(z => z.restore()); } };
  const tr = bez([0, 0], [70, -150], [-80, -270], [36, -440], 34).map(p => T(...p));
  const pads = [[.34, -128, -196, 58], [.42, 132, -224, 66], [.56, -120, -292, 62], [.68, 118, -330, 56], [.8, -76, -384, 50], [.9, 96, -424, 46], [1, 8, -472, 58]];
  for (const [k, u, v] of pads) { const P = tr[Math.round(k * 34)], E = T(u, v + 10), mx = (P[0] + E[0]) / 2; bough(bez(P, [mx, P[1] + 12 * s], [mx + (E[0] - P[0]) * .1, E[1] + 26 * s], E, 12), 5.4, 2, t + .02); } bough(tr, 15, 5, t); yield;
  const fan = (u, v, r, T0, lit) => { const [X, Y] = T(u, v), p = new Path2D(), N = 25, a0 = Math.PI * .97, a1 = Math.PI * 2.03, k = r * s; p.moveTo(X, Y + k * .1); for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N), z = k * (i % 2 ? .93 : 1.02); p.lineTo(X + Math.cos(a) * z, Y + Math.sin(a) * z * .74); } p.closePath(); const g = c.createRadialGradient(X, Y, 0, X, Y, k); g.addColorStop(0, '#0b1512'); g.addColorStop(.55, mix('#14241d', '#2a4a3c', lit)); g.addColorStop(1, mix('#22392f', '#517a64', lit)); A.edge(p, 3.4, '#080503', q(T0, .14, .05)); A.shape(p, g, A.rad(X, Y, 0, k, T0, T0 + .03, .32, .6, .4));
    for (let i = 0; i <= N; i++) { const a = lerp(a0, a1, i / N), z = i % 2 ? .9 : 1, o = i % 2 ? .3 : .12; A.line([[X + Math.cos(a) * k * o, Y + Math.sin(a) * k * o * .74], [X + Math.cos(a) * k * z, Y + Math.sin(a) * k * z * .74]], i % 2 ? .8 : 1.15, i % 2 ? '#6f5a2e' : mix('#94713a', '#e0b25e', lit), T0 + .03, T0 + .04, .92, .95); } A.shape(circle(X, Y, 2.4 * s), G, q(T0 + .04, .95, 1)); };
  for (let i = 0; i < pads.length; i++) { const [, u, v, r] = pads[i], T0 = t + .05 + i * .008; for (const [n, dy, w, k, lit] of [[3, -30, .58, .72, .25], [4, -14, .74, .72, .55], [5, 4, .84, .66, .9]]) for (let j = 0; j < n; j++) { const e = (j - (n - 1) / 2); fan(u + e * r * w * .84 + (R() - .5) * 7, v + dy + Math.abs(e) * 5 + (R() - .5) * 5, r * k * (1 - Math.abs(e) * .1), T0, lit * (.75 + R() * .25)); } yield; }
}
