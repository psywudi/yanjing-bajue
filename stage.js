// 展厅：一座固定的展台。换展品时灯暗、换件、灯亮；器物不随滚动移动。
function createStage(canvas) {
  const T = THREE, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(22, 1, .5, 80); scene.background = new T.Color('#0b0908');

  /* 棚灯环境，只给器物反光用 */
  const env = new T.Scene(); env.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: '#151211', side: T.BackSide })));
  const soft = (x, y, z, w, h, k, col = '#fff3e2') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  soft(-8, 3, 3, 2, 10, 6); soft(8, 3, 0, 1.2, 10, 6, '#ffdcb0'); soft(0, 9, 1, 6, 3, 4); soft(4, 1, -9, 6, 5, 1.6, '#ffcf9c'); soft(-3, 2, 9, 1.6, 3, 1.4);
  scene.environment = new T.PMREMGenerator(r).fromScene(env, .03).texture;

  /* 灯 */
  const key = new T.SpotLight('#fff0db', 2.5, 0, .3, .95, 0); key.position.set(-4.2, 8, 6.5); key.target.position.set(0, .8, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0003; key.shadow.normalBias = .012; key.shadow.radius = 3.5; key.shadow.camera.near = 4; key.shadow.camera.far = 22;
  const wash = new T.SpotLight('#ffe2bd', 1.15, 0, .62, 1, 0); wash.position.set(0, 9, 1.5); wash.target.position.set(0, 1.6, -5);
  const rim = new T.DirectionalLight('#ffe6c8', .55); rim.position.set(4, 3, -5); scene.add(key, key.target, wash, wash.target, rim);

  /* 背墙与地面：一整面弧墙，灰泥质感 */
  const plaster = cv(1024, 1024, (c, W, H) => { c.fillStyle = '#8c8c8c'; c.fillRect(0, 0, W, H); const R = rng(2); for (let i = 0; i < 2600; i++) { const v = R() > .5 ? 255 : 0, w = 30 + R() * 130, h = 20 + R() * 70; c.fillStyle = `rgba(${v},${v},${v},${.005 + R() * .009})`; c.save(); c.translate(R() * W, R() * H); c.rotate(R() * 3.14); c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, TAU); c.fill(); c.restore(); } for (let i = 0; i < 30000; i++) { c.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,0,0'},.03)`; c.fillRect(R() * W, R() * H, 1.5, 1.5); } });
  const pt = new T.CanvasTexture(plaster); pt.wrapS = pt.wrapT = T.MirroredRepeatWrapping; pt.repeat.set(5, 4); pt.anisotropy = 4;
  const wallM = new T.MeshStandardMaterial({ color: '#2a2420', map: pt, bumpMap: pt, bumpScale: .012, roughness: 1, envMapIntensity: 0 }), hole = { value: 1.47 };
  wallM.onBeforeCompile = s => { s.uniforms.uHole = hole; s.vertexShader = 'varying vec2 vXZ;varying float vYY;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ=position.xz;vYY=position.y;'); s.fragmentShader = 'uniform float uHole;varying vec2 vXZ;varying float vYY;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vYY<0.&&length(vXZ)<uHole)discard;').replace('#include <dithering_fragment>', 'gl_FragColor.rgb+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5)/200.;'); };
  const PH = .13, cyc = (() => { const P = []; for (let z = 24; z > -3; z -= 1) P.push([z, -PH]); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI / 2; P.push([-3 - Math.sin(a) * 3.4, -PH + 3.4 * (1 - Math.cos(a))]); } for (let y = 4.4; y < 15; y += 1.2) P.push([-6.4, y]); const n = P.length - 1, p = [], uv = [], ix = []; for (let i = 0; i <= 20; i++) for (let j = 0; j <= n; j++) { p.push((i / 20 - .5) * 44, P[j][1], P[j][0]); uv.push(i / 20, j / n); } for (let i = 0; i < 20; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
  const wall = new T.Mesh(cyc, wallM); wall.receiveShadow = true; wall.renderOrder = -2; scene.add(wall);

  /* 手艺场景 */
  const W = createWorld(r, scene, still), craft = v => v.world >= 0 && v.world < 8;

  /* 单件展台：黑漆圆台，台面能映出器物 */
  const disc = new T.Group(), lacq = o => new T.MeshPhysicalMaterial({ color: '#0a0706', roughness: .3, clearcoat: .25, clearcoatRoughness: .1, envMapIntensity: .12, ...o });
  const topM = lacq({ transparent: true, opacity: .8 }), top = new T.Mesh(new T.CircleGeometry(1.5, 128), topM); top.rotation.x = -Math.PI / 2; top.receiveShadow = true;
  const side = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, PH, 128, 1, true), lacq({ roughness: .35 })); side.position.y = -PH / 2; side.castShadow = true;
  const brass = new T.MeshStandardMaterial({ color: '#8c6a35', metalness: 1, roughness: .35 }), edge = new T.Mesh(new T.TorusGeometry(1.5, .005, 8, 200), brass); edge.rotation.x = Math.PI / 2; disc.add(top, side, edge); scene.add(disc);
  // 有场景时没有地面，用一圈只写深度的环挡住台外的倒影
  const mask = new T.Mesh(new T.RingGeometry(1.47, 60, 96), new T.MeshBasicMaterial({ colorWrite: false })); mask.rotation.x = -Math.PI / 2; mask.position.y = -PH; mask.renderOrder = -.5; disc.add(mask);
  const shelves = new T.Group(); scene.add(shelves);

  // 换款时染哪里：釉的蓝绿地子 / 整件玉 / 牙色（避开木座）/ 红漆 / 黑漆 / 藏青缎地；q 是原色，l 是明度
  const MASK = { blue: 'smoothstep(.015,.09,min(q.g,q.b*1.15)-q.r)*smoothstep(-.02,.05,q.g-q.b*.42)', all: '1.', pale: 'smoothstep(.05,.14,l)', red: 'smoothstep(.012,.05,q.r-max(q.g,q.b)*1.9)', black: '(1.-smoothstep(.1,.26,max(q.r,max(q.g,q.b))))*(1.-smoothstep(.014,.04,max(q.r,max(q.g,q.b))-min(q.r,min(q.g,q.b))))', navy: '(smoothstep(.002,.012,q.b-q.r*1.25)*(1.-smoothstep(.03,.07,q.g)))' };
  /* 材质补丁：颗粒溶解、压暗、换款时自下而上过渡、玉的透光 */
  function patch(mat, m, tex) {
    if (mat.userData.p) return mat; mat.userData.p = 1; const B = tex ? (mat.userData.B = { value: mat.map }) : null, G = mat.userData.ground, S = { value: mat.userData.sss || 0 };
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uFade: m.u.fade, uDim: m.u.dim, uMix: m.u.mix, uSSS: S }); if (B) s.uniforms.mapB = B; if (G) { s.uniforms.gA = G.a; s.uniforms.gB = G.b; }
      s.fragmentShader = 'uniform float uFade,uDim,uMix,uSSS;\n' + (B ? 'uniform sampler2D mapB;\n' : '') + (G ? 'uniform vec4 gA,gB;varying float vH;\n' : '') + s.fragmentShader
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=uFade)discard;')
        .replace('#include <map_fragment>', B ? 'diffuseColor*=mix(texture2D(map,vUv),texture2D(mapB,vUv),smoothstep(-.16,.16,uMix*1.4-.2-vUv.y));' : G ? '#include <map_fragment>\n{vec3 q=diffuseColor.rgb;float l=dot(q,vec3(.2,.5,.3)),w='+ MASK[G.mask[0]] +',e=smoothstep(-.12,.12,uMix*1.24-.12-vH),k=.35+.65*min(l/'+ G.mask[1].toFixed(4) +','+ (G.mask[2] || 2.6).toFixed(2) +');diffuseColor.rgb=mix(mix(q,gA.rgb*k,w*gA.a),mix(q,gB.rgb*k,w*gB.a),e);}' : '#include <map_fragment>')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uSSS*(.35+pow(1.-abs(dot(normalize(vViewPosition),normal)),1.6));')
        .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb*=uDim;\n#include <tonemapping_fragment>');
      if (G) s.vertexShader = 'varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position.y;');
    };
    mat.customProgramCacheKey = () => 'exhibit' + (B ? 1 : 0) + (G ? 'g' + G.mask : ''); return mat;
  }

  /* 器物 */
  const models = [], FLAT = { ya: .5, zhu: .3, jin: .3, tan: .28, xiu: .34 }, DW = { lan: .92, yu: .84, ya: .82, zhu: .62, jin: .78, si: .86, tan: .92, xiu: .8 };
  const flat = m => m.user ? 0 : m.own ? CRAFTS[m.i].sway || 0 : FLAT[m.id] || 0;
  function mount(m, obj) { // 落地、居中、统一尺度
    const b = new T.Box3().setFromObject(obj, true), s = b.getSize(new T.Vector3()), c = m.own ? b.getCenter(new T.Vector3()) : new T.Vector3(); if (!m.own) s.x = 2 * Math.max(-b.min.x, b.max.x); const k = Math.min(2.05 / s.y, 2.45 / Math.max(s.x, m.own ? s.z : 0)); obj.position.x -= c.x; obj.position.z -= c.z; obj.position.y -= b.min.y;
    const w = new T.Group(); w.add(obj); w.scale.setScalar(k); m.h = s.y * k; m.w = s.x * k; m.pivot.clear(); m.pivot.add(w);
    obj.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
    const f = w.clone(true); f.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); m.mirror.clear(); m.mirror.add(f); m.root.traverse(o => { if (o.isMesh) o._m = [].concat(o._m || o.material).length > 1 ? o.material : o._m || o.material; });
  }
  function get(i) {
    if (models[i]) return models[i]; const c = CRAFTS[i], m = { i, id: c.id, u: { fade: { value: 0 }, dim: { value: 1 }, mix: { value: 0 } }, pivot: new T.Group(), mirror: new T.Group(), ry: 0, vy: 0, k: 0, want: 0 };
    m.root = new T.Group(); m.root.add(m.pivot); m.flip = new T.Group(); m.flip.scale.y = -1; m.flip.add(m.mirror); m.root.add(m.flip); m.root.visible = false; scene.add(m.root);
    const b = BUILD[c.id](); m.vary = b.vary; m.stock = b.g; const tx = new Set(b.vary.filter(v => v.tex).map(v => v.mat)); b.g.traverse(o => { if (o.isMesh) patch(o.material, m, tx.has(o.material)); }); mount(m, b.g); models[i] = m;
    if (c.model) m.coming = fetch(c.model).then(q => { if (!q.ok) throw Error(q.status); return q.arrayBuffer(); }).then(q => parse(q, m, c)).then(g => { m.def = g; if (!m.own) { m.own = c.model; seat(m, g); if (m.root.visible && !still && t0 && fade > 0) fade = Math.min(fade, .15); } }).catch(e => console.warn('模型读取失败：' + c.model, e));
    return m;
  }
  // 内置模型换上带清漆层的材质：釉面有玻璃光，金丝是金属；c.ground 是各款式的地子颜色
  function glaze(q, c) {
    const p = new T.MeshPhysicalMaterial({ map: q.map, normalMap: q.normalMap, roughnessMap: q.roughnessMap, metalnessMap: q.metalnessMap, metalness: 1, roughness: 1.25, clearcoat: .5, clearcoatRoughness: .16, envMapIntensity: .85, side: T.DoubleSide, ...c.finish }); p.normalScale.set(1.25, 1.25);
    p.userData.sss = c.sss || 0; if (c.ground) p.userData.ground = { mask: c.mask, a: { value: new T.Vector4(0, 0, 0, 0) }, b: { value: new T.Vector4(0, 0, 0, 0) } }; return p;
  }
  function lighter(t) { // 手机上把贴图缩到 2K，省显存
    if (!t || !t.image || t.image.width <= 2048 || Math.min(innerWidth, innerHeight) > 600) return; const im = t.image; t.image = cv(2048, 2048, x => x.drawImage(im, 0, 0, 2048, 2048)); t.needsUpdate = true;
  }
  function parse(buf, m, c) {
    return new Promise((ok, no) => { const f = self.createImageBitmap; try { self.createImageBitmap = undefined; new T.GLTFLoader().parse(buf, '', g => { g.scene.traverse(o => { if (!o.isMesh) return; if (c && !Array.isArray(o.material)) o.material = glaze(o.material, c); for (const q of [].concat(o.material)) { for (const k of ['map', 'normalMap', 'roughnessMap']) { lighter(q[k]); if (q[k]) q[k].anisotropy = 4; } if (q.userData.ground) { m.ground = q.userData.ground; m.ground.a.value.set(...groundOf(m, m.k)); } patch(q, m); } }); ok(g.scene); }, no); } catch (e) { no(e); } finally { self.createImageBitmap = f; } });
  }
  // 眼前这件换上 4K 贴图；最多留两件，其余退回 1K，省显存
  const sharpened = [];
  async function sharp(i) {
    const m = models[i], c = CRAFTS[i]; if (!m || !m.def || m.user || m.hi) return; m.hi = 'wait'; const phone = Math.min(innerWidth, innerHeight) <= 600;
    try {
      const mats = new Set(); m.root.traverse(o => o.isMesh && mats.add(o._m || o.material)); const mat = [...mats].find(q => q.isMeshPhysicalMaterial && q.map), old = { map: mat.map, normalMap: mat.normalMap }, hi = {};
      for (const [k, f] of [['map', '-c.webp'], ['normalMap', '-n.webp']]) {
        const b = await fetch(c.model.replace('.glb', f)).then(q => { if (!q.ok) throw Error(q.status); return q.blob(); }), im = await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none', ...(phone ? { resizeWidth: 2048, resizeHeight: 2048 } : {}) });
        const t = hi[k] = old[k].clone(); t.source = new T.Source(im); t.flipY = false; t.anisotropy = 8; t.needsUpdate = true; r.initTexture(t); await new Promise(q => setTimeout(q, 120));
      }
      Object.assign(mat, hi); dirty = 3; m.hi = () => { Object.assign(mat, old); for (const t of Object.values(hi)) { t.dispose(); t.image.close?.(); } m.hi = null; };
      sharpened.push(m); while (sharpened.length > (phone ? 1 : 2)) { const q = sharpened.findIndex(q => q !== models[view.i] && q !== m); sharpened.splice(Math.max(0, q), 1)[0].hi(); }
    } catch (e) { m.hi = null; console.warn('高清贴图读取失败：' + c.id, e); }
  }
  function seat(m, obj) { obj.removeFromParent(); obj.position.set(0, 0, 0); // 先离开旧的缩放组再量尺寸
    mount(m, obj); clay(isClay); if (view.kind === 'row') { layoutRow(); fit(); } dirty = 3; }
  function load(i, buf, name) { const m = get(i); return parse(buf, m).then(g => { m.own = m.user = name; seat(m, g); }); }
  function restore(i) { const m = get(i); m.user = null; m.own = m.def ? CRAFTS[i].model : null; seat(m, m.def || m.stock); }
  const groundOf = (m, k) => { const q = CRAFTS[m.i].ground?.[k]; if (!q) return [0, 0, 0, 0]; const c = new T.Color(q).convertSRGBToLinear(); return [c.r, c.g, c.b, 1]; };
  function style(i, k) { get(i).want = k; W.style(k); }
  const cache = {}, texOf = (m, v, k) => cache[m.id + m.vary.indexOf(v) + k] ||= Object.assign(BUILD.tex(v.tex(k)), {});
  function vary(m, dt) {
    if (m.busy) { m.u.mix.value = Math.min(1, m.u.mix.value + (still ? 1 : dt / 950)); const e = m.u.mix.value; for (const v of m.vary) if (v.set) v.set(m.from, m.busy.k, e); if (e >= 1) { for (const v of m.vary) if (v.tex) v.mat.map = v.mat.userData.B.value; m.k = m.busy.k; m.busy = null; m.u.mix.value = 0; if (m.ground) m.ground.a.value.copy(m.ground.b.value); } }
    else if (m.want !== m.k) { m.from = m.k; m.busy = { k: m.want }; if (m.ground) m.ground.b.value.set(...groundOf(m, m.want)); for (const v of m.vary) if (v.tex) v.mat.userData.B.value = texOf(m, v, m.want); }
  }
  let isClay = false; function clay(on) { isClay = on; for (const m of models) { if (!m) continue; m.clay ||= patch(new T.MeshStandardMaterial({ color: '#bdb5a8', roughness: .8, side: T.DoubleSide }), m); m.root.traverse(o => { if (o.isMesh && o._m) o.material = on && view.clay ? m.clay : o._m; }); } }

  /* 视图：single 单件 / row 全体 / none 空台 */
  let vw = 1, vh = 1, view = { kind: 'none' }, next = null, fade = 0, dark = 0, tint = new T.Color('#2a2420'), hover = -1, zoom = 1, lightA = 0, spin = true, elev = .15, elevT = .15, dirty = 3, onRow = () => { };
  const same = (a, b) => a && b && a.kind === b.kind && a.i === b.i && a.unit === b.unit && a.base === b.base && !!a.clay === !!b.clay;
  function show(v) { const now = next || view; if (same(now, v)) return; next = same(view, v) ? null : v; if (craft(v) && craft(view) && W.on && W.cur !== v.world) W.go(v.world, get(v.i).want); if (v.i >= 0) tint.set(CRAFTS[v.i].wall); else tint.set('#17130f'); tint.multiplyScalar(.78); dirty = 3; }
  function frameCam(unit, basePx, el) { // unit: 一个世界单位占多少像素；basePx: 台面在屏幕上的高度
    const d = vh / (2 * unit * Math.tan(11 * Math.PI / 180)); cam.clearViewOffset(); cam.aspect = vw / vh; cam.position.set(0, 1 + Math.sin(el) * d, Math.cos(el) * d); cam.lookAt(0, 1, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const y = (-new T.Vector3(0, 0, 0).project(cam).y * .5 + .5) * vh; cam.setViewOffset(vw, vh, (.5 - (view.cx || .5)) * vw, y - basePx, vw, vh); cam.updateMatrixWorld();
  }
  function apply(v) {
    view = v; const w = v.world ?? -1; if (w !== W.cur) W.set(w, craft(v) ? get(v.i).want : 0); wall.visible = !craft(v); mask.visible = craft(v); disc.scale.set(craft(v) ? .88 : 1, 1, craft(v) ? .88 : 1); topM.color.set(craft(v) ? '#040302' : '#0a0706'); for (const m of models) if (m) { m.root.visible = false; m.u.fade.value = 0; m.u.dim.value = 1; } shelves.visible = v.kind === 'row'; disc.visible = v.kind !== 'row'; hole.value = v.kind === 'row' ? 0 : 1.47; elev = elevT = .15; zoom = 1;
    if (v.kind === 'single') { const m = get(v.i); m.root.visible = true; m.root.position.set(0, 0, 0); m.root.scale.setScalar(1); m.flip.visible = true; m.ry = 0; m.vy = 0; m.born = performance.now(); }
    if (v.kind === 'row') layoutRow(); clay(isClay); fit(); dirty = 3;
  }
  function layoutRow() {
    const two = vw < 1000, rows = two ? [[0, 1, 2, 3], [4, 5, 6, 7]] : [[0, 1, 2, 3, 4, 5, 6, 7]], gap = two ? .22 : .3; shelves.clear(); let W = 0;
    const L = rows.map(q => { let x = 0; const o = q.map(i => { const m = get(i), w = Math.max(.7, m.w * DW[m.id]), p = x + w / 2; x += w + gap; return [m, p]; }); return [o, x - gap]; }); W = Math.max(...L.map(q => q[1])) + .5; view.W = W;
    L.forEach(([o, w], j) => { const y = two ? (1 - j) * 2.8 : 0; for (const [m, p] of o) { m.root.visible = true; m.flip.visible = false; m.root.position.set(p - w / 2, y, 0); m.root.scale.setScalar(DW[m.id]); m.ry = 0; m.vy = 0; } const s = new T.Mesh(new T.BoxGeometry(W, .09, 1.15), lacq({ color: '#0a0706', roughness: .5, clearcoat: .15 })); s.position.set(0, y - .045, 0); s.castShadow = s.receiveShadow = true; const e = new T.Mesh(new T.BoxGeometry(W, .006, .006), brass); e.position.set(0, y, .576); shelves.add(s, e); });
  }
  function fit() { W.resize(vw, vh, r.getPixelRatio(), view, vw < 1000); if (view.kind === 'row') { const two = vw < 1000, u = Math.min(vw * (two ? .94 : .9) / view.W, vh * (two ? .115 : .2)); frameCam(u, vh * (two ? .74 : .66), .1); onRow(models.map(m => { const p = m.root.position.clone(); p.z = .58; p.y -= .1; p.project(cam); return [(p.x * .5 + .5) * vw, (-p.y * .5 + .5) * vh]; })); } else frameCam((view.unit || .27) * vh * zoom, (view.base || .74) * vh, elev); }
  function resize(w, h) { vw = w; vh = h; r.setPixelRatio(Math.min(1.75, devicePixelRatio || 1)); r.setSize(w, h, false); if (view.kind === 'row') layoutRow(); fit(); dirty = 3; }

  let t0 = performance.now(), zoomS = 1; const live = () => view.kind === 'single' ? [models[view.i]] : view.kind === 'row' ? models.filter(Boolean) : [];
  function tick(now) {
    requestAnimationFrame(tick); const dt = clamp(now - t0, 0, 50); t0 = now; const swap = next && (next.kind !== view.kind || craft(next) !== craft(view)); if (W.on) dirty = Math.max(dirty, 2);
    if (next) { fade = still ? 0 : Math.max(0, fade - dt / 420); if (swap) dark = Math.max(0, dark - dt / 420); if (!fade && (!swap || !dark || still)) { apply(next); next = null; } dirty = 3; } else if (fade < 1 || dark < 1) { fade = still ? 1 : Math.min(1, fade + dt / 900); dark = still ? 1 : Math.min(1, dark + dt / 900); dirty = 3; }
    const s = fade * fade * (3 - 2 * fade), d = dark * dark * (3 - 2 * dark), L = live();
    for (const m of L) {
      m.u.fade.value = s >= 1 ? 1.01 : s; const on = view.kind !== 'row' || hover < 0 || hover === m.i, q = on ? 1 : .22; if (Math.abs(m.u.dim.value - q) > .004) { m.u.dim.value = lerp(m.u.dim.value, q, .1); dirty = 2; }
      if (m.busy || m.want !== m.k) { vary(m, dt); dirty = 3; }
      if (view.kind === 'single') { if (!m.drag) { m.ry += m.vy; m.vy *= .93; if (!still && spin && !flat(m)) m.ry += dt * .00016; if (flat(m) && spin && Math.abs(m.vy) < .001) m.ry = lerp(m.ry, Math.round(m.ry / TAU) * TAU, .01); } m.pivot.rotation.y = m.mirror.rotation.y = m.ry + (flat(m) && spin && !still ? Math.sin((now - m.born) * .00035) * flat(m) : 0); dirty = 2; }
    }
    if (Math.abs(zoomS - zoom) > .001 || Math.abs(elev - elevT) > .0005) { zoomS = lerp(zoomS, zoom, .15); elev = lerp(elev, elevT, .12); const z = zoom; zoom = zoomS; fit(); zoom = z; dirty = 2; }
    if (wallM.color.r !== tint.r) { wallM.color.lerp(tint, .035); if (Math.abs(wallM.color.r - tint.r) + Math.abs(wallM.color.b - tint.b) < .0006) wallM.color.copy(tint); dirty = 2; }
    if (dirty <= 0) return; dirty--; const a = (view.kind === 'row' ? -.3 : -.58) + lightA; key.position.set(Math.sin(a) * 7.7, 8, Math.cos(a) * 7.7); const wide = view.kind === 'row'; key.angle = wide ? .8 : .3; wash.intensity = wide ? .42 : .5; r.toneMappingExposure = 1.0 * (.02 + .98 * d); W.tick(dt, now, d); key.intensity = (wide ? 1.25 : 1.4) * (.35 + .65 * s); r.render(scene, cam);
  }
  // 先在黑场里画一遍并等显卡完成，灯亮时就不会卡
  const flush = () => { const e = r.toneMappingExposure, g = r.getContext(); r.toneMappingExposure = 0; r.render(scene, cam); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); r.toneMappingExposure = e; };
  function prime(i) { const m = get(i); m.root.visible = true; W.dust.visible = W.quad.visible = !i; m.u.fade.value = 1.01; flush(); m.root.visible = W.dust.visible = W.quad.visible = false; }
  function drag(on) { const m = view.kind === 'single' && models[view.i]; if (m) m.drag = on; return !!m; }
  function turn(dx, dy) { const m = models[view.i]; if (!m) return; m.vy = dx * .006; m.ry += m.vy; if (view.free) elevT = clamp(elevT + dy * .004, .03, .62); }
  return { r, models, world: W, get, prime, show, resize, style, load, restore, sharp, clay, drag, turn, start(v) { apply(v); tint.set('#17130f').multiplyScalar(.78); wallM.color.copy(tint); flush(); t0 = performance.now(); requestAnimationFrame(tick); }, set onRow(f) { onRow = f; }, set hover(i) { hover = i; dirty = 2; }, set zoom(z) { zoom = z; }, set light(a) { lightA = a; dirty = 3; }, get spin() { return spin; }, set spin(v) { spin = v; }, warm(i, k) { const m = get(i); if (m.own) return; for (const v of m.vary) if (v.tex) r.initTexture(texOf(m, v, k)); } };
}
