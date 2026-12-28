// 场景层：按 map 的先后把画面"做"出来，用高低图打光；两幅场景之间用离场那门手艺的方式转场
const WORLD_IDS = ['lan', 'yu', 'ya', 'zhu', 'jin', 'si', 'tan', 'xiu', 'hero'];
function createWorld(r, scene, still) {
  const T = THREE, C = h => new T.Color(h).convertLinearToSRGB(), small = Math.min(innerWidth, innerHeight) < 600, S = small ? .8 : 1.28, art = {}, blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const raw = h => { const n = parseInt(h.slice(1), 16); return new T.Vector3(n >> 16, n >> 8 & 255, n & 255).multiplyScalar(1 / 255); };
  /* 备画：分段绘制，画完送进显卡并释放画布 */
  const jobs = {};
  function* build(id) { const A = sheet(small ? S : LOOKS[id].res || S); yield* SCENES[id](A); const tx = k => { const t = new T.CanvasTexture(k); t.anisotropy = 4; t.minFilter = T.LinearMipmapLinearFilter; return t; }, a = { c: tx(A.col), m: tx(A.map) }; yield; r.initTexture(a.c); yield; r.initTexture(a.m); A.col.width = A.map.width = 1; art[id] = a; }
  function ensure(id) { if (art[id]) return; const g = jobs[id] ||= build(id); while (!g.next().done); }
  function work(ms, first) { const t = performance.now(), L = [...first, ...WORLD_IDS]; for (const id of L) { if (art[id] || !id) continue; const g = jobs[id] ||= build(id); while (!g.next().done) if (performance.now() - t > ms) return true; if (performance.now() - t > ms) return true; } return false; }

  const U = { cA: { value: blank }, mA: { value: blank }, cB: { value: blank }, mB: { value: blank }, res: { value: new T.Vector2(1, 1) }, anc: { value: new T.Vector2() }, sc: { value: new T.Vector2(1, 1) }, par: { value: new T.Vector2() }, lp: { value: new T.Vector2() }, p: { value: [0, 0] }, tt: { value: 1 }, type: { value: 0 }, time: { value: 0 }, light: { value: 1 }, add: { value: 0 }, mob: { value: 0 }, px: { value: 1 }, grow: { value: 0 },
    g0: { value: [raw('#000000'), raw('#000000')] }, mid: { value: [raw('#000000'), raw('#000000')] }, glow: { value: [raw('#000000'), raw('#000000')] }, tint: { value: [raw('#ffffff'), raw('#ffffff')] }, gnd: { value: [raw('#000000'), raw('#000000')] }, k: { value: [new T.Vector4(), new T.Vector4()] }, only: { value: [new T.Vector2(), new T.Vector2()] } };
  const mat = new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, glslVersion: T.GLSL3,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `precision highp float;out vec4 O;
uniform sampler2D cA,mA,cB,mB;uniform vec2 res,anc,sc,par,lp;uniform float p[2];uniform float tt,time,light,add,mob,px,grow;uniform int type;uniform vec3 g0[2],mid[2],glow[2],tint[2],gnd[2];uniform vec4 k[2];uniform vec2 only[2];
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 v){return ns(v)*.55+ns(v*2.1+7.)*.28+ns(v*4.3+3.)*.17;}
vec3 world(sampler2D C,sampler2D M,vec2 F,int i){
  vec2 uv=vec2(.64,.24)+(F-anc)/sc+par;float P=p[i];vec4 q=texture(M,uv);vec3 a=texture(C,uv).rgb;vec2 e=1.1/vec2(textureSize(M,0));
  float rv=smoothstep(q.r-.012,q.r+.022,P),hx=texture(M,uv+vec2(e.x,0.)).g-texture(M,uv-vec2(e.x,0.)).g,hy=texture(M,uv+vec2(0.,e.y)).g-texture(M,uv-vec2(0.,e.y)).g;
  vec2 w=uv*vec2(1600.,900.);float n0=fbm(w*.012),n1=ns(w*.45);vec3 b=g0[i]*(.55+.6*n0+.25*n1);
  if(k[i].y>.5){float s=abs(fract(w.x/5.)-.5)*2.;b=mix(g0[i]*.12,g0[i]*1.35,smoothstep(.75,.2,s))*(.8+.3*n1);}
  if(k[i].x>.001){float s=smoothstep(0.,.05,P/k[i].x*1.15-uv.x-.12*ns(vec2(w.y*.05,1.))-.02*ns(vec2(w.y*.6,2.)));b=mix(b,mid[i]*(.82+.22*n0+.1*ns(vec2(w.x*.01,w.y*.5))),s);}
  vec3 col=mix(b,a,rv);vec3 n=normalize(vec3(-hx*k[i].z*rv,-hy*k[i].z*rv,1.));
  float lum=dot(col,vec3(.35,.5,.15));float g=q.b*rv,tw=k[i].w*(1.-only[i].x*smoothstep(.6,.85,g))*mix(1.,smoothstep(.02,.16,col.b-col.r),only[i].y);col=mix(col,lum*tint[i]*1.7,tw);float mx=max(col.r,max(col.g,col.b));col+=gnd[i]*pow(1.-clamp(mx*1.6,0.,1.),1.5);
  vec2 lv=(lp-F)/res.y;float ld=dot(lv,lv);vec3 L=normalize(vec3(lv,.62)),H=normalize(L+vec3(0.,0.,1.));float df=max(dot(n,L),0.),at=1./(1.+ld*1.5),pol=.45+.55*smoothstep(.88,1.02,P);
  float sh=k[i].y<-.5?smoothstep(.36,.46,g)*smoothstep(.66,.54,g):0.,sp=pow(max(dot(n,H),0.),mix(16.,60.,g))*g*g*pol*at;
  vec3 ir=.5+.5*cos(6.283*(vec3(0.,.33,.67)+q.g*1.6+dot(lv,vec2(.9,.6))+n.x));col=mix(col,col*mix(vec3(.92),.5+.8*ir,.42),sh);
  col=col*(.24+.86*df*at)+sp*mix(vec3(1.),col*2.6+.12,.8)*mix(1.25,.5,sh);
  float d=(P-q.r)*34.;col+=glow[i]*exp(-d*d)*.5*step(.012,q.r)*grow*float(i==1);
  return add>.5?a*rv*(.45+.9*df*at)+glow[i]*a*exp(-d*d)*2.*grow:col;}
vec3 A(vec2 F){return world(cA,mA,F,0);}vec3 B(vec2 F){return world(cB,mB,F,1);}
void main(){
  vec2 F=gl_FragCoord.xy,v=(F-anc-vec2(0.,res.y*.26))/res.y;float d=length(v),t=tt*tt*(3.-2.*tt);vec3 c;const vec3 G=vec3(.86,.64,.3);
  if(tt>=1.)c=B(F);
  else if(type==1){vec2 g=v*7.;vec2 i0=floor(g),f0=fract(g);float a=9.,b=9.;vec2 id;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),s=o+.5+.42*sin(6.28*vec2(h2(i0+o),h2(i0+o+31.)))-f0;float l=dot(s,s);if(l<a){b=a;a=l;id=i0+o;}else if(l<b)b=l;}float th=h2(id+3.)*.3+min(length(id/7.),1.2)*.52,m=smoothstep(th,th+.05,t),ed=smoothstep(.09,.02,sqrt(b)-sqrt(a))*smoothstep(th-.16,th,t)*smoothstep(th+.26,th+.06,t);c=mix(A(F),B(F),m)+G*ed;}
  else if(type==2){float w=d+.02*ns(v*6.)-t*1.75;vec2 o=normalize(v+1e-4)*sin(w*58.)*.014*exp(-abs(w)*8.)*res.y;c=w>0.?A(F+o):B(F+o);c+=vec3(.75,.9,.7)*(exp(-abs(w)*60.)*.3+max(0.,sin(w*58.))*exp(-abs(w)*9.)*.06);}
  else if(type==3){float th=atan(v.y,v.x),R0=t*2.35*(.7+.3*pow(abs(cos(th*6.)),.6)),R1=(t*2.35-.26)*(.7+.3*pow(abs(cos(th*6.+1.57)),.6)),R2=(t*2.35-.5)*(.7+.3*pow(abs(cos(th*6.)),.6));vec3 iv=vec3(.8,.7,.52);if(d>R0)c=A(F)*(1.-.7*exp(-(d-R0)*22.));else if(d>R1)c=iv*mix(.24,.95,smoothstep(R1,R0,d));else if(d>R2)c=iv*mix(.16,.8,smoothstep(R2,R1,d));else c=B(F)*(1.-.6*exp(-(R2-d)*16.));}
  else if(type==4){float w=fbm(v*2.6+3.)*.95+d*.34-t*1.72;if(w<0.)c=B(F)*(1.-.55*exp(w*20.));else if(w<.2){float i=floor(w/.022),f=fract(w/.022);vec3 z=mod(i,4.)<1.?vec3(.62,.12,.08):mod(i,4.)<2.?vec3(.1,.04,.03):mod(i,4.)<3.?vec3(.62,.42,.14):vec3(.45,.08,.05);c=z*(.55+.6*f)*(1.-w*1.8);}else c=A(F)*(1.-.5*exp(-(w-.2)*24.));}
  else if(type==5){float x=F.x/res.x*6.,i=floor(x),f=fract(x)-.5,q=clamp(tt*1.85-i*.17,0.,1.);q=q*q*(3.-2.*q);float cs=abs(cos(q*3.14159)),u=f/max(cs,.02);if(abs(u)>.5)c=vec3(.018,.012,.01);else{vec2 S=vec2((i+.5+u)*res.x/6.,anc.y+(F.y-anc.y)*(1.+(1.-cs)*u*.16*(q<.5?1.:-1.)));c=(q<.5?A(S):B(S))*mix(.3,1.,cs);if(q>0.&&q<1.)c+=G*smoothstep(.482,.492,abs(u))*.8;}}
  else if(type==6){vec2 g=vec2(v.x+v.y,v.x-v.y)*6.5,f=abs(fract(g)-.5);float q=clamp(t*2.1-d*.75,0.,1.),z=max(f.x,f.y),m=step(z,q*.52);c=mix(A(F),B(F),m);float a=smoothstep(0.,.08,q)*smoothstep(1.,.85,q);c+=G*(smoothstep(.028,.0,abs(z-q*.5))*1.1+smoothstep(.03,.0,.5-z)*.7)*a;}
  else if(type==7){float R=.075,y=F.y/res.y,l=mix(-R*1.1,1.+R*1.1,t),w=y-l;if(w>R)c=A(F)*(1.-.45*exp(-(w-R)*20.));else if(w>-R){float s=sqrt(max(0.,1.-w*w/(R*R)));vec2 S=vec2(F.x,(l+R+(R-w)*1.3+.05)*res.y);c=A(S)*(.22+1.05*s*(.75+.35*w/R));}else c=B(F)*(1.-.7*exp((w+R)*13.));}
  else if(type==8){float row=floor(F.y/(3.*px)),z=h1(row),dr=mod(row,2.)<1.?1.:-1.,q=clamp(tt*1.75-z*.7,0.,1.);q=q*q*q;float x=F.x/res.x-dr*q*1.35;if(x>0.&&x<1.){c=A(vec2(x*res.x,F.y));if(q>0.)c=c*(.8+.4*fract(F.y/(3.*px)))+vec3(.5,.42,.3)*(smoothstep(.02,0.,x)+smoothstep(.98,1.,x));}else c=B(F);}
  else c=mix(A(F),B(F),t);
  if(add<.5){ // 器物四周压暗，文字一侧退后，台下有影
    c*=mix(.5,1.,smoothstep(.12,.46,length(v*vec2(1.25,.9))));c*=mix(1.,.36,smoothstep(.35,1.25,d));
    c*=mix(mix(.1,1.,smoothstep(.1,.5,F.x/res.x)),mix(.05,1.,smoothstep(.4,.62,F.y/res.y)),mob);
    c*=mix(.16,1.,smoothstep(.965,.83,F.y/res.y));c*=mix(1.,mix(.3,1.,smoothstep(.9,.76,F.y/res.y)),mob);
    vec2 s=(F-anc+vec2(0.,res.y*.02))/res.y*vec2(1.,3.1)/mix(1.,.6,mob);c*=mix(.2,1.,smoothstep(.36,.62,length(s)));}
  c+=(h2(F+time)-.5)/200.;O=vec4(max(c,0.)*light,1.-add);}` });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat); quad.frustumCulled = false; quad.renderOrder = -1; quad.visible = false; scene.add(quad);

  /* 浮尘：离镜头近的虚，远的细 */
  const n = small ? 40 : 90, R = rng(3), pos = new Float32Array(n * 3), rnd = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos.set([(R() - .5) * 9, R() * 4.2 - .4, (R() - .6) * 6], i * 3); rnd.set([R(), R(), R()], i * 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('rnd', new T.BufferAttribute(rnd, 3));
  const du = { time: U.time, px: U.px, light: U.light, c: { value: raw('#ffffff') } }, dust = new T.Points(g, new T.ShaderMaterial({ uniforms: du, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, vertexShader: 'attribute vec3 rnd;uniform float time,px;varying float a;void main(){vec3 q=position;q.x+=.5*sin(time*.11*(1.+rnd.x)+rnd.y*40.);q.y=mod(q.y+.4+time*.05*(.4+rnd.z),4.2)-.4;vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=(1.6+rnd.x*rnd.x*5.)*px*14./-m.z;a=(.25+.75*rnd.y)*(.55+.45*sin(time*(.5+rnd.z)+rnd.x*30.))*smoothstep(-.4,.2,q.y)*smoothstep(3.8,3.,q.y);}', fragmentShader: 'uniform vec3 c;uniform float light;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*smoothstep(.5,.05,d)*a*.42*light,1.);}' })); dust.frustumCulled = false; dust.visible = false; scene.add(dust);

  let shown = -1, queue = null, cur = -1, target = 1, grade = [[0, new T.Vector3(1, 1, 1), new T.Vector3()], null], mx = .5, my = .6, lx = .5, ly = .6, t0 = 0;
  const gr = (id, k) => { const [a, c, b] = (LOOKS[id].grades || [[0, '#ffffff', '#000000']])[k] || [0, '#ffffff', '#000000']; return [a, raw(c), raw(b)]; };
  function dress(i, id, k) { const L = LOOKS[id]; U[i ? 'cB' : 'cA'].value = art[id].c; U[i ? 'mB' : 'mA'].value = art[id].m; U.g0.value[i] = raw(L.g0); U.mid.value[i] = raw(L.mid || '#000000'); U.glow.value[i] = raw(L.glow); const [a, c, b] = gr(id, k); U.tint.value[i] = c; U.gnd.value[i] = b; U.k.value[i].set(L.midAt || 0, L.nacre ? -1 : L.warp || 0, L.relief, a); U.only.value[i].set(id === 'si' ? 0 : 1, L.ground || 0); grade = [a, c.clone(), b.clone()]; }
  const W = {
    quad, dust, ensure, work, get cur() { return cur; }, get p() { return U.p.value[1]; }, get busy() { return U.tt.value < 1 || Math.abs(U.p.value[1] - target) > .0005; }, get moving() { return U.tt.value < 1; }, get on() { return quad.visible; }, has: i => !!art[WORLD_IDS[i]],
    // 直接换上（暗场里用）
    set(i, k = 0) { queue = null; cur = shown = i; quad.visible = i >= 0; dust.visible = i >= 0 && i < 8; if (i < 0) return; const id = WORLD_IDS[i]; ensure(id); dress(1, id, k); U.add.value = i === 8 ? 1 : 0; U.tt.value = 1; U.p.value[1] = still ? 1.05 : -.03; target = 1.05; du.c.value = raw(LOOKS[id].dust); },
    // 用离场的手艺转场
    go(i, k = 0) { if (U.tt.value < 1) { queue = [i, k]; cur = i; return; } const id = WORLD_IDS[i], from = shown; ensure(id); shown = i; for (const n of ['g0', 'mid', 'glow', 'tint', 'gnd']) U[n].value[0] = U[n].value[1]; U.k.value[0].copy(U.k.value[1]); U.only.value[0].copy(U.only.value[1]); U.cA.value = U.cB.value; U.mA.value = U.mB.value; U.p.value[0] = U.p.value[1]; dress(1, id, k); cur = i; U.type.value = still ? 0 : from + 1; U.tt.value = 0; U.p.value[1] = still ? 1.05 : -.03; target = 1.05; du.c.value = raw(LOOKS[id].dust); },
    style(k) { if (cur >= 0 && cur < 8) grade = gr(WORLD_IDS[cur], k); }, grow(v) { target = v; }, point(x, y) { mx = x; my = y; },
    resize(w, h, dpr, v, mob) { U.res.value.set(w * dpr, h * dpr); U.px.value = dpr; U.mob.value = mob && v.world < 8 ? 1 : 0; const hero = v.world === 8, bx = hero ? .64 : v.cx || .5, by = hero ? .76 : v.base || .7; U.anc.value.set(bx * w * dpr, (1 - by) * h * dpr); const s = (mob && !hero ? by / .76 * h / 900 : Math.max(w / 1600, h / 900)) * 1.03 * dpr; U.sc.value.set(1600 * s, 900 * s); if (hero && mob) { U.anc.value.set((.5 + .14 * 1600 * .5 / w) * w * dpr, .24 * h * dpr); const q = .5 * dpr; U.anc.value.y = h * dpr * .5 - 0 * q; U.sc.value.set(1600 * q, 900 * q); } },
    tick(dt, now, light) {
      U.time.value = now / 1000 % 1000; U.light.value = light; if (!quad.visible) return; if (U.tt.value < 1) U.tt.value = Math.min(1, U.tt.value + dt / (queue ? 420 : 1500)); else if (queue) { const q = queue; queue = null; if (q[0] !== shown) W.go(...q); }
      if (U.tt.value > .42 && light > .4) { const p = U.p.value[1], d = target - p; U.p.value[1] = still ? target : d > 0 ? Math.min(target, p + dt / 5200) : Math.max(target, p - dt / 900); U.grow.value = lerp(U.grow.value, Math.abs(d) > .002 ? 1 : 0, .08); }
      const e = 1 - .9 ** (dt / 16); lx = lerp(lx, mx, e * .7); ly = lerp(ly, my, e * .7); const s = still ? 0 : Math.sin(now * .00035) * .06; U.lp.value.set((lx + s) * U.res.value.x, (ly + s * .5) * U.res.value.y); U.par.value.set((lx - .5) * .008, (ly - .5) * .008);
      const k = U.k.value[1]; k.w = lerp(k.w, grade[0], e * .6); U.tint.value[1].lerp(grade[1], e * .6); U.gnd.value[1].lerp(grade[2], e * .6);
    }
  }; return W;
}
