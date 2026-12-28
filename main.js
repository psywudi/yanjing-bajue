// 页面组装：滚到哪一屏，展台上就换哪一件
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  /* ---------- 内容 ---------- */
  $('#chapters').innerHTML = CRAFTS.map(c => `
  <section id="${c.id}" class="craft"><div class="in">
    <div class="col">
      <div class="title"><h2>${c.name}</h2><p lang="en">${c.en}</p></div>
      <p class="say">${c.say}</p>
      <div class="make"><h3>${c.kind}</h3><div class="steps">${c.steps.map(s => `<button type="button" aria-pressed="false">${s[0]}</button>`).join('')}</div><p class="tell">${c.steps[0][1]}</p></div>
      <p class="note"><span>${c.year}</span>${c.item ? `<span>国家博物馆藏 <a href="${MUSEUM + c.item[2]}">${c.item[0]}</a>，${c.item[1]}</span>` : ''}</p>
    </div>
    <div class="styles" role="group" aria-label="款式">${c.styles.map((s, k) => `<button type="button" aria-pressed="${!k}">${s}</button>`).join('')}</div>
  </div></section>`).join('');
  $('#index').innerHTML = CRAFTS.map(c => `<a href="#${c.id}">${c.name}</a>`).join('');
  $('#labels').innerHTML = CRAFTS.map(c => `<a href="#${c.id}">${c.name}</a>`).join('');
  $('#vtabs').innerHTML = CRAFTS.map(c => `<button type="button" aria-pressed="false">${c.name}</button>`).join('');

  const secs = $$('main section'), ids = secs.map(s => s.id);
  let stage = null, cur = -1, viewI = 0, vw = innerWidth, vh = innerHeight, ready = false, down = null;
  if (BUILD) try { stage = createStage($('#gl')); } catch (e) { console.warn('WebGL 不可用', e); }

  /* ---------- 换屏 ---------- */
  const slim = () => vw < 1000;
  function viewOf(id) {
    if (id === 'top' || id === 'end') return { kind: 'row', world: 8 };
    if (id === 'zhantai') return { kind: 'single', i: viewI, free: true, clay: true, ...(slim() ? { unit: Math.min(.15, vw * .92 / 3 / vh), base: .5 } : { unit: Math.min(.24, (.7 * vh - 150) / 2.1 / vh, (vw - 440) / 3 / vh), base: .7 }) };
    const i = ids.indexOf(id) - 1; return { kind: 'single', i, world: i, ...(slim() ? { unit: Math.min(.155, vw * .92 / 3 / vh), base: .5 } : { cx: .64, base: .76, unit: Math.min(.25, (.76 * vh - 110) / 2.1 / vh, (vw * .64 - 400) / 1.5 / vh) }) };
  }
  function go(n) {
    if (n === cur) return; guides[cur - 1]?.off(); cur = n; const id = ids[n], ci = CRAFTS.findIndex(c => c.id === id);
    secs.forEach((s, i) => s.classList.toggle('on', i === n)); $('#bar .go').toggleAttribute('data-on', id === 'zhantai'); document.body.classList.toggle('row', id === 'top' || id === 'end');
    $$('#index a').forEach((a, i) => { if (i === ci) { a.setAttribute('aria-current', 'true'); const p = a.parentNode; p.scrollTo({ left: a.offsetLeft - p.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth' }); } else a.removeAttribute('aria-current'); });
    if (!stage || !ready) return; stage.hover = -1; stage.show(viewOf(id));
    const v = id === 'zhantai'; stage.light = v ? $('#light').value * Math.PI / 180 : 0; stage.spin = v ? $('#spin').getAttribute('aria-pressed') === 'true' : true; if (v) { $('#zoom').value = 100; $('#zhantai').classList.remove('near'); }
  }
  // 画面静下来时，再逐张备好其余款式的贴图：先备眼前这件，再备别的
  const styles = CRAFTS.flatMap((c, i) => c.styles.map((_, k) => [i, k])).filter(q => q[1]); let calm = 0;
  setInterval(() => { if (!ready || !stage || !styles.length) return; calm = stage.world.busy || down ? 0 : calm + 1; if (calm < 3) return; const n = styles.findIndex(q => q[0] === cur - 1); if (n < 0 && cur) return; stage.warm(...styles.splice(Math.max(0, n), 1)[0]); calm = 1; }, 220);
  // 停在哪件，就给哪件换 4K 贴图
  let seen = -1; setInterval(() => { if (!ready || !stage) return; const i = ids[cur] === 'zhantai' ? viewI : cur - 1; if (i === seen && i >= 0 && i < 8) stage.sharp(i); seen = i; }, 700);
  const onScroll = () => go(Math.max(0, Math.min(secs.length - 1, Math.round(scrollY / secs[0].offsetHeight)))); addEventListener('scroll', onScroll, { passive: true });

  /* ---------- 划过换款式、看工序 ---------- */
  const press = (bs, k) => bs.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
  function pick(bs, f) { bs.forEach((b, k) => { const on = () => { press(bs, k); f(k); }; b.addEventListener('click', on); b.addEventListener('focus', on); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && on()); }); }
  const guides = CRAFTS.map((c, i) => {
    pick($$(`#${c.id} .styles button`), k => ready && stage?.style(i, k));
    const box = $(`#${c.id} .make`), t = $(`#${c.id} .tell`), bs = $$(`#${c.id} .steps button`), g = { k: -1, held: false, set(k) { if (k === g.k) return; g.k = k; press(bs, k); bs.forEach((b, j) => b.classList.toggle('done', j < k)); t.textContent = c.steps[k][1]; } };
    pick(bs, k => { g.held = true; g.set(k); if (cur - 1 === i) stage?.world.grow(c.at[k] ?? 1.05); });
    const off = () => { g.held = false; if (cur - 1 === i) stage?.world.grow(1.05); }; box.addEventListener('pointerleave', e => e.pointerType === 'mouse' && off()); box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) off(); }); g.off = off; return g;
  });
  // 场景做到哪一步，工序就亮到哪一步
  setInterval(() => { const i = cur - 1, g = guides[i]; if (!g || g.held || !ready || !stage || stage.world.cur !== i) return; const p = stage.world.p, at = CRAFTS[i].at; let k = at.findIndex(a => a !== null && a >= p - .002); g.set(k < 0 ? at.length - 1 : k); if (p >= 1.049) $$(`#${CRAFTS[i].id} .steps button`).forEach((b, j) => b.classList.add('done')); }, 120);
  addEventListener('pointermove', e => stage?.world.point(e.clientX / vw, 1 - e.clientY / vh), { passive: true });

  /* ---------- 八件一列 ---------- */
  const labs = $$('#labels a'); if (!stage) $('#labels').style.display = 'none'; labs.forEach((a, i) => { const h = v => () => { if (stage) stage.hover = v; }; a.onpointerenter = h(i); a.onpointerleave = h(-1); a.onfocus = h(i); a.onblur = h(-1); });
  if (stage) stage.onRow = ps => ps.forEach(([x, y], i) => { const a = labs[i], n = ps.filter(q => Math.abs(q[1] - y) < 4).map(q => Math.abs(q[0] - x)).filter(Boolean); a.style.transform = `translate(${x}px,${y}px) translateX(-50%)`; a.style.width = Math.min(...n) + 'px'; });

  /* ---------- 拖动 ---------- */
  addEventListener('pointerdown', e => { if (e.button || !stage || e.target.closest('a,button,input,label')) return; if (Math.abs(e.clientX - vw * (viewOf(ids[cur]).cx || .5)) > Math.max(vw * .25, 190) || !stage.drag(true)) return; down = [e.clientX, e.clientY]; document.body.classList.add('grab'); if (e.pointerType === 'mouse') e.preventDefault(); });
  addEventListener('pointermove', e => { if (!down) return; stage.turn(e.clientX - down[0], e.pointerType === 'mouse' ? e.clientY - down[1] : 0); down = [e.clientX, e.clientY]; }, { passive: true });
  for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, () => { if (!down) return; down = null; stage.drag(false); document.body.classList.remove('grab'); });

  /* ---------- 3D 展台 ---------- */
  function label() { const own = stage?.models[viewI]?.user, def = stage?.models[viewI]?.def; $('#vname').textContent = own ? `${CRAFTS[viewI].name}：${own}` : CRAFTS[viewI].name; $('#restore').hidden = !own; $('#vmsg').textContent = !stage ? '这个浏览器没有打开 WebGL，暂时看不到 3D 模型。' : own ? '已换成你的模型，对应的章节也会使用它。刷新页面后恢复。' : (def ? '' : '台上是占位模型。') + '把 .glb 文件拖到这里，就会换成你的模型。'; }
  const tabs = $$('#vtabs button'); tabs.forEach((b, i) => b.onclick = () => { viewI = i; press(tabs, i); $('#zoom').value = 100; near(); label(); if (ready) stage?.show(viewOf('zhantai')); }); press(tabs, 0);
  const modes = $$('#mode button'); modes.forEach((b, k) => b.onclick = () => { press(modes, k); stage?.clay(!!k); if (stage) stage.light = $('#light').value * Math.PI / 180; });
  const near = () => $('#zhantai').classList.toggle('near', $('#zoom').value > 106); // 放大时标题让开
  $('#zoom').oninput = e => { if (stage) stage.zoom = e.target.value / 100; near(); }; $('#light').oninput = e => { if (stage) stage.light = e.target.value * Math.PI / 180; };
  $('#spin').onclick = e => { const v = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', v); if (stage) stage.spin = v; };
  async function take(file) { if (!file || !stage || !ready) return; if (!/\.glb$/i.test(file.name)) { $('#vmsg').textContent = '这里只认 .glb 文件。请在建模软件里导出为 glTF Binary。'; return; } $('#vmsg').textContent = '正在读取模型'; try { await stage.load(viewI, await file.arrayBuffer(), file.name); label(); } catch (e) { console.warn(e); $('#vmsg').textContent = '这个模型打不开。导出时请关掉 Draco 或 Meshopt 压缩，再试一次。'; } }
  $('#glb').onchange = e => { take(e.target.files[0]); e.target.value = ''; }; $('#restore').onclick = () => { stage.restore(viewI); label(); };
  for (const n of ['dragover', 'drop', 'dragleave']) addEventListener(n, e => { e.preventDefault(); if (ids[cur] !== 'zhantai') return; $('.frame').classList.toggle('over', n === 'dragover'); if (n === 'drop') take(e.dataTransfer.files[0]); });

  /* ---------- 启动：逐件布展 ---------- */
  function resize() { vw = document.documentElement.clientWidth; vh = innerHeight; if (!stage) return; stage.resize(vw, vh); if (ready && cur >= 0) stage.show(viewOf(ids[cur])); }
  addEventListener('resize', resize); resize(); onScroll(); label();
  const done = () => { ready = true; document.body.classList.add('ready'); const n = cur; cur = -1; go(n); label(); };
  if (stage) {
    // 八件器物和九幅场景都在这里备好，进场以后不再卡顿
    let i = 0, came = false; const W = stage.world, next = () => {
      if (i < 8) { stage.prime(i++); $('#load').textContent = `正在布展 ${i} / 8`; return setTimeout(next, 16); }
      if (W.work(40, [])) { $('#load').textContent = `正在布景 ${WORLD_IDS.filter((_, k) => W.has(k)).length} / ${WORLD_IDS.length}`; return setTimeout(next, 0); }
      if (!came) { came = true; const wait = stage.models.filter(m => m.coming); let n = 0; const say = () => { $('#load').textContent = `正在请出器物 ${n} / ${wait.length}`; }; say(); wait.forEach(m => m.coming.then(() => { n++; say(); })); Promise.race([Promise.all(wait.map(m => m.coming)), new Promise(r => setTimeout(r, 15000))]).then(() => { wait.forEach(m => m.def && stage.prime(m.i)); label(); next(); }); return; }
      stage.start(viewOf(ids[cur])); requestAnimationFrame(() => requestAnimationFrame(done));
    };
    setTimeout(next, 60);
  } else done();
}
