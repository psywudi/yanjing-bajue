// 八件占位器物，全部由代码生成。真实模型到位后在 data.js 里填 model 路径即可替换。
// 每件返回 { g: 模型, vary: 可换款式的材质 }。款式名称在 data.js 的 styles 里，顺序与这里一致。
const BUILD = window.THREE ? (() => {
  const T = THREE, V = (x, y, z = 0) => new T.Vector3(x, y, z);
  const tex = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.encoding = T.sRGBEncoding; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const mat = o => new T.MeshPhysicalMaterial(o);
  const gold = (o = {}) => mat({ color: '#b98a3e', metalness: 1, roughness: .32, ...o }), wood = (o = {}) => mat({ color: '#120805', envMapIntensity: .4, roughness: .5, specularIntensity: .5, ...o });
  const spline = (pts, n) => new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getSpacedPoints(n);
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); return q; };
  const M = (p, r = [0, 0, 0], s = 1) => new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? V(...s) : V(s, s, s));
  function merge(list) {
    const gs = list.map(([g, m]) => { const q = g.index ? g.toNonIndexed() : g.clone(); if (m) q.applyMatrix4(m); return q; }), n = gs.reduce((a, g) => a + g.attributes.position.count, 0), out = new T.BufferGeometry();
    for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let o = 0; for (const g of gs) { if (g.attributes[k]) a.set(g.attributes[k].array, o); o += g.attributes.position.count * s; } out.setAttribute(k, new T.BufferAttribute(a, s)); }
    gs.forEach(g => g.dispose()); return out;
  }
  function surf(nu, nv, f) {
    const p = [], uv = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  function seam(g, nu, nv) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j, b = nu * (nv + 1) + j, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } return g; }
  const tube = (pts, r, n = 40, s = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, s);
  const turned = (pts, m, n = 80) => mesh(new T.LatheGeometry(spline(pts, 40), n), m); // 旋木底座
  const tone = (m, cols) => { const C = cols.map(c => new T.Color(c)); return { mat: m, set: (a, b, e) => m.color.copy(C[a]).lerp(C[b], e) }; };

  return {
    tex,
    lan() { // 掐丝珐琅双耳瓶
      const g = new T.Group(), pr = spline([[.4, 0], [.42, .05], [.37, .15], [.47, .34], [.72, .74], [.78, 1.06], [.62, 1.38], [.3, 1.62], [.21, 1.88], [.215, 2.14], [.37, 2.4]], 160);
      const m = mat({ map: tex(vaseMap(0)), metalnessMap: tex(vaseMap(0, true), false), metalness: 1, roughness: .4, clearcoat: .35, clearcoatRoughness: .25, side: T.DoubleSide }); g.add(mesh(new T.LatheGeometry(pr, 160), m));
      const G = gold(), ring = (r, y, t) => { const q = mesh(new T.TorusGeometry(r, t, 12, 110), G, 0, y); q.rotation.x = Math.PI / 2; g.add(q); }; ring(.37, 2.4, .017); ring(.405, .02, .024); ring(.212, 2.02, .009); ring(.575, 1.43, .009);
      for (const s of [-1, 1]) { g.add(mesh(tube([V(s * .21, 2.02), V(s * .34, 2.13), V(s * .49, 2.03), V(s * .5, 1.83), V(s * .42, 1.69), V(s * .43, 1.57), V(s * .53, 1.47)], .018, 90, 10), G)); g.add(mesh(tube([V(s * .34, 2.13), V(s * .345, 2.21), V(s * .4, 2.22), V(s * .415, 2.17), V(s * .385, 2.155)], .01, 40, 8), G)); g.add(mesh(tube([V(s * .5, 1.98), V(s * .575, 1.95), V(s * .575, 1.875), V(s * .535, 1.87), V(s * .535, 1.91)], .009, 40, 8), G)); }
      return { g, vary: [{ mat: m, tex: k => vaseMap(k) }] };
    },
    yu() { // 菊瓣盖瓶
      const g = new T.Group(), m = mat({ map: tex(jadeMap(0)), roughness: .3, clearcoat: .55, clearcoatRoughness: .14, envMapIntensity: .8, side: T.DoubleSide }); m.userData.sss = .2;
      const rib = (pts, n, d, amp) => { const P = spline(pts, 100), nu = 384; return mesh(seam(surf(nu, 100, (u, v) => { const q = P[Math.round(v * 100)], a = u * TAU, r = q.x * (1 - d * amp(v) * (1 - Math.pow(Math.cos(a * n / 2) ** 2 + .02, .42))); return [Math.cos(a) * r, q.y, -Math.sin(a) * r]; }), nu, 100), m); };
      g.add(rib([[.34, 0], [.36, .05], [.28, .15], [.36, .32], [.66, .78], [.72, 1.1], [.56, 1.4], [.32, 1.58], [.3, 1.76], [.35, 1.84]], 32, .1, v => Math.sin(Math.PI * clamp((v - .1) / .76)) ** .6));
      g.add(rib([[.37, 1.85], [.375, 1.88], [.31, 1.98], [.16, 2.07], [.055, 2.12], [.04, 2.17]], 24, .1, v => Math.sin(Math.PI * clamp((v - .1) / .85)))); g.add(rib([[.035, 2.15], [.085, 2.2], [.1, 2.27], [.055, 2.36], [.001, 2.41]], 8, .18, v => Math.sin(Math.PI * v)));
      g.add(turned([[.001, -.1], [.46, -.1], [.47, -.07], [.4, -.05], [.44, -.012], [.36, .004], [.001, .004]], wood())); return { g, vary: [{ mat: m, tex: k => jadeMap(k) }] };
    },
    ya() { // 牙雕菊花，插在木座上
      const g = new T.Group(), m = mat({ map: tex(ivoryMap(0)), roughness: .52, envMapIntensity: .55, clearcoat: .2, clearcoatRoughness: .4, side: T.DoubleSide }); m.userData.sss = .1;
      const P = (curl, w) => surf(20, 8, (t, v) => { const s = v * 2 - 1, W = w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(t * .94 + .03), .66)), .8), a = curl * t, x = Math.sin(a) / curl, y = (1 - Math.cos(a)) / curl; return [x - s * s * W * .3 * Math.sin(a), y + s * s * W * .6 * Math.cos(a) + .008 * Math.cos(s * 14) * t, s * W]; });
      const L = [], R = rng(4), kinds = [P(.5, .1), P(1.1, .1), P(1.8, .1), P(2.5, .1), P(3.1, .1)];
      for (let q = 0; q < 12; q++) { const t = q / 11, n = Math.round(27 - t * 17); for (let i = 0; i < n; i++) { const a = (i + q * .5) / n * TAU + (R() - .5) * .08, tilt = lerp(-.2, 1.2, t ** .8) + (R() - .5) * .09, s = lerp(1, .36, t) * (.94 + R() * .1); L.push([kinds[Math.min(4, Math.floor(t * 5))], new T.Matrix4().makeRotationY(a).multiply(M([.03, .022 * q, 0], [0, 0, tilt], s * .92))]); } }
      const f = mesh(merge(L), m, .08, 1.62, .1); f.rotation.set(1.02, 0, -.14); g.add(f);
      const leaf = surf(30, 16, (t, v) => { const s = v * 2 - 1, W = .2 * Math.sin(Math.PI * t ** .8) * (1 + .12 * Math.sin(t * 24)); return [t, .22 * Math.sin(t * 2.6) - .3 * s * s * W + .008 * Math.sin(t * 40 + Math.abs(s) * 9), s * W]; });
      g.add(mesh(merge([[leaf, M([.02, 1.0, -.02], [.6, -.5, -.05], .8)], [leaf, M([-.04, .82, -.02], [.5, Math.PI + .5, .1], .78)], [leaf, M([-.02, .5, .02], [.5, -.9, -.1], .62)]]), m)); g.add(mesh(tube([V(.06, 1.62, 0), V(.08, 1.2, -.12), V(-.06, .7, -.06), V(0, .1, 0)], .026, 70, 10), m));
      g.add(turned([[.001, -.02], [.44, -.02], [.46, .02], [.38, .05], [.42, .09], [.34, .13], [.14, .15], [.06, .2], [.001, .21]], wood())); return { g, vary: [{ mat: m, tex: k => ivoryMap(k) }] };
    },
    zhu() { // 剔红捧盒，斜倚木架
      const g = new T.Group(), b = new T.Group(), px = lidH.getContext('2d').getImageData(0, 0, 1024, 1024).data, H = (u, v) => px[((Math.round((1 - v) * 1023)) * 1024 + Math.round(u * 1023)) * 4] / 255, sx = sideH.getContext('2d').getImageData(0, 0, 2048, 256).data, HS = (u, v) => sx[(Math.round((1 - v) * 255) * 2048 + Math.round(u * 2047)) * 4] / 255;
      const lac = (h, k) => mat({ map: tex(lacquer(h, 0)), normalMap: tex(normalFrom(h, k), false), roughness: .52, envMapIntensity: .6, clearcoat: .1, clearcoatRoughness: .4, side: T.DoubleSide }), A = lac(lidH, 2.6), B = lac(sideH, 2.2);
      const top = surf(360, 170, (u, v) => { const a = u * TAU, x = Math.cos(a) * v, z = Math.sin(a) * v; return [x, .46 - .2 * v ** 2.4 + H(x * .5 + .5, -z * .5 + .5) * .07, z]; }), uv = top.attributes.uv, p = top.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * .5 + .5, -p.getZ(i) * .5 + .5); b.add(mesh(top, A));
      const side = (y0, y1, flip) => mesh(seam(surf(512, 48, (u, v) => { const a = -u * TAU, r = 1.0 + .08 * Math.sin(Math.PI * lerp(flip ? 0 : .5, flip ? .5 : 1, v)) + HS(u, v) * .04; return [Math.cos(a) * r, lerp(y0, y1, v), Math.sin(a) * r]; }), 512, 48), B); b.add(side(.015, .285, false), side(-.27, -.015, true));
      const D = wood({ color: '#0d0706' }), cyl = (a, c, h, y, m) => b.add(mesh(new T.CylinderGeometry(a, c, h, 110), m, 0, y)); cyl(1.07, 1.07, .035, 0, gold({ roughness: .45 })); cyl(1.0, .74, .14, -.33, D); cyl(.74, .78, .1, -.44, D);
      b.rotation.x = 1.08; b.position.set(0, 1.12, 0); g.add(b); const W = wood(), L = []; for (const s of [-1, 1]) L.push([tube([V(s * .5, .03, .78), V(s * .5, .1, .66), V(s * .5, .12, .3), V(s * .5, .06, -.2), V(s * .5, .03, -.78)], .036, 50, 10)], [tube([V(s * .5, .05, .72), V(s * .5, .22, .74), V(s * .5, .3, .66)], .034, 24, 10)], [tube([V(s * .5, .06, -.3), V(s * .5, .6, -.62), V(s * .5, 1.12, -.72)], .034, 40, 10)]); for (const [y, z] of [[.09, .3], [.06, -.5], [.8, -.68]]) L.push([tube([V(-.5, y, z), V(0, y, z), V(.5, y, z)], .024, 10, 8)]); g.add(mesh(merge(L), W));
      return { g, vary: [{ mat: A, tex: k => lacquer(lidH, k) }, { mat: B, tex: k => lacquer(sideH, k) }] };
    },
    jin() { // 六扇金漆屏风
      const g = new T.Group(), n = 6, w = .56, h = 2.05, A = .4, F = mat({ map: tex(screenArt(0)), roughness: .4, metalness: .45, envMapIntensity: .8, clearcoat: .3, clearcoatRoughness: .14 }), B = wood({ color: '#0e0806' }), G = gold({ roughness: .4 }); let x = -n * w * Math.cos(A) / 2;
      for (let i = 0; i < n; i++) {
        const q = new T.Group(), pl = new T.PlaneGeometry(w - .05, h - .3), uv = pl.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / n); q.add(mesh(new T.BoxGeometry(w - .006, h, .032), B)); q.add(mesh(pl, F, 0, .07, .0172)); const bk = mesh(pl, F, 0, .07, -.0172); bk.rotation.y = Math.PI; q.add(bk);
        for (const s of [1, -1]) { for (const e of [1, -1]) { q.add(mesh(new T.BoxGeometry(w - .05, .004, .003), G, 0, .07 + e * ((h - .3) / 2 + .006), s * .0175)); q.add(mesh(new T.BoxGeometry(.004, h - .29, .003), G, e * (w / 2 - .022), .07, s * .0175)); } } for (const e of [-1, 1]) q.add(mesh(new T.BoxGeometry(.045, .08, .04), B, e * (w / 2 - .035), -h / 2 - .02));
        q.position.set(x + w * Math.cos(A) / 2, 0, 0); q.rotation.y = i % 2 ? A : -A; x += w * Math.cos(A); g.add(q);
      }
      return { g, vary: [{ mat: F, tex: k => screenArt(k) }] };
    },
    si() { // 花丝葫芦
      const g = new T.Group(), G = gold({ color: '#c2923f', roughness: .28, side: T.DoubleSide }), pr = spline([[.3, 0], [.6, .14], [.76, .5], [.66, .88], [.32, 1.14], [.28, 1.22], [.42, 1.4], [.48, 1.6], [.35, 1.85], [.12, 2.04], [.08, 2.16]], 400), at = (a, v, o = 0) => { const p = pr[Math.round(clamp(v) * 400)]; return V(Math.cos(a) * (p.x + o), p.y, Math.sin(a) * (p.x + o)); };
      const L = []; for (let k = 0; k < 52; k++) for (const d of [-1, 1]) { const P = []; for (let j = 0; j <= 40; j++) P.push(at(k / 52 * TAU + d * j / 40 * 2.6, j / 40, d * .003)); L.push([new T.TubeGeometry(new T.CatmullRomCurve3(P), 84, .0042, 4)]); }
      const curl = (a0, v0, s, m) => { const P = []; for (let j = 0; j <= 34; j++) { const t = j / 34, r = s * (1 - t * .86), q = t * 11; P.push(at(a0 + m * (Math.cos(q) * r) / Math.max(.3, pr[Math.round(clamp(v0) * 400)].x), v0 + Math.sin(q) * r * .32, .018)); } L.push([new T.TubeGeometry(new T.CatmullRomCurve3(P), 64, .0082, 5)]); };
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; for (const m of [-1, 1]) { curl(a + m * .15, .15, .11, m); curl(a + m * .16, .28, .12, m); curl(a + m * .15, .68, .08, m); } }
      const bd = new T.SphereGeometry(.012, 8, 6), ring = (v, n, o = .011) => { for (let i = 0; i < n; i++) { const p = at(i / n * TAU, v, o); L.push([bd, M([p.x, p.y, p.z])]); } }; ring(.02, 90); ring(.4, 150); ring(.475, 90); ring(.51, 90); ring(.57, 100); ring(.84, 60);
      const band = (v, t) => { const p = pr[Math.round(v * 400)]; L.push([new T.TorusGeometry(p.x + .01, t, 8, 110), M([0, p.y, 0], [Math.PI / 2, 0, 0])]); };[.005, .038, .385, .415, .49, .555, .585, .83, .85].forEach(v => band(v, .0075));
      const cols = ['#4c0710', '#0c1c4c', '#0d4742'], put = (a, v, r, c) => { const p = at(a, v, .016), q = mesh(new T.SphereGeometry(r, 24, 16), mat({ color: c, roughness: .1, clearcoat: 1, envMapIntensity: .8 })); q.position.copy(p); q.scale.set(1, 1.2, .55); q.lookAt(p.x * 3, p.y, p.z * 3); g.add(q); const k = new T.Matrix4().compose(p, q.quaternion.clone(), V(1, 1.2, 1)); L.push([new T.TorusGeometry(r * 1.08, .008, 8, 34), k]); for (let i = 0; i < 16; i++) L.push([bd, k.clone().multiply(M([Math.cos(i / 16 * TAU) * r * 1.3, Math.sin(i / 16 * TAU) * r * 1.3, 0], [0, 0, 0], .8))]); };
      for (let i = 0; i < 10; i++) { put(i / 10 * TAU, .215, i % 2 ? .04 : .06, cols[i % 2]); put(i / 10 * TAU + TAU / 20, .69, .03, cols[2 - i % 2]); }
      L.push([new T.CylinderGeometry(.084, .088, .07, 32), M([0, 2.18, 0])], [new T.SphereGeometry(.045, 20, 14), M([0, 2.25, 0])], [tube([V(0, 2.28, 0), V(.015, 2.37, 0), V(.09, 2.42, 0), V(.14, 2.37, .02), V(.1, 2.33, .02)], .009, 40, 8)], [new T.TorusGeometry(.31, .014, 10, 90), M([0, .0, 0], [Math.PI / 2, 0, 0])]);
      g.add(mesh(merge(L), G)); g.add(turned([[.001, -.13], [.44, -.13], [.45, -.09], [.36, -.06], [.4, -.02], [.33, -.004], [.001, -.004]], wood())); return { g, vary: [tone(G, ['#c2923f', '#bcbab4'])] };
    },
    tan() { // 宫毯，搭在木架上
      const g = new T.Group(), W = 1.46, prof = [], top = 2.0; for (let i = 0; i <= 110; i++) { const y = .17 + i / 110 * (top - .17); prof.push([y, .05 + .022 * Math.sin(y * 3.4) * (1 - i / 110)]); } for (let i = 1; i <= 24; i++) { const a = i / 24 * Math.PI; prof.push([top + Math.sin(a) * .05, Math.cos(a) * .05]); } for (let i = 1; i <= 50; i++) prof.push([top - i / 50 * .8, -.05 - .01 * Math.sin(i * .1)]);
      const N = prof.length - 1, len = [0]; for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]));
      const s = surf(60, N, (u, v) => { const q = prof[Math.round(v * N)]; return [(u - .5) * W, q[0], q[1] + .018 * Math.sin(u * 9 + 1) * clamp((top - q[0]) * .8)]; }), uv = s.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, len[Math.round(uv.getY(i) * N)] / len[N]);
      const t = tex(carpetArt(0)), m = mat({ map: t, bumpMap: t, bumpScale: .008, roughness: .97, envMapIntensity: .35, side: T.DoubleSide }); g.add(mesh(s, m));
      const L = [], R = rng(3); for (let i = 0; i < 170; i++) { const x = (i + .5) / 170 * W - W / 2, z = .06 + .018 * Math.sin((x / W + .5) * 9 + 1); L.push([tube([V(x, .172, z), V(x + (R() - .5) * .012, .12, z + .004), V(x + (R() - .5) * .025, .055 + R() * .012, z + .006)], .0038, 4, 4)]); } g.add(mesh(merge(L), mat({ color: '#a8946d', roughness: 1, envMapIntensity: .3 })));
      const F = wood(), box = (w, h, d, x, y, z = 0) => g.add(mesh(new T.BoxGeometry(w, h, d), F, x, y, z)); const rod = mesh(new T.CylinderGeometry(.036, .036, 2.02, 24), F, 0, top); rod.rotation.z = Math.PI / 2; g.add(rod); for (const e of [-1, 1]) { box(.06, 2.02, .06, e * .9, 1.03); box(.075, .075, .72, e * .9, .037); g.add(mesh(new T.SphereGeometry(.045, 20, 14), F, e * 1.03, top)); } box(1.8, .05, .04, 0, .3, -.06); return { g, vary: [{ mat: m, tex: k => carpetArt(k) }] };
    },
    xiu() { // 京绣圆插屏
      const g = new T.Group(), t = tex(embroidery(0)), m = mat({ map: t, bumpMap: t, bumpScale: .007, roughness: .66, envMapIntensity: .45, side: T.DoubleSide }), W = wood(), G = gold({ roughness: .4 }), cy = 1.24, add = (geo, k, y = cy, z = 0) => g.add(mesh(geo, k, 0, y, z));
      add(new T.CircleGeometry(.9, 140), m); add(new T.TorusGeometry(.94, .045, 18, 180), W); add(new T.TorusGeometry(.892, .005, 8, 180), G, cy, .016); add(new T.TorusGeometry(.892, .005, 8, 180), G, cy, -.016);
      const arc = mesh(new T.TorusGeometry(1.03, .036, 14, 90, 1.5), W, 0, cy); arc.rotation.z = -Math.PI / 2 - .75; g.add(arc); const box = (w, h, d, x, y, z = 0) => g.add(mesh(new T.BoxGeometry(w, h, d), W, x, y, z)); box(1.5, .07, .2, 0, .155); box(1.62, .05, .3, 0, .095); for (const e of [-1, 1]) { box(.11, .07, .56, e * .66, .035); g.add(mesh(tube([V(e * .72, .18, 0), V(e * .74, .34, 0), V(e * .66, .46, 0), V(e * .7, .56, 0)], .028, 40, 10), W)); }
      return { g, vary: [{ mat: m, tex: k => embroidery(k) }] };
    }
  };
})() : null;
