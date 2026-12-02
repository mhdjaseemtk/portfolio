import * as THREE from 'three';

/* ──────────────────────────────────────────────────────────────
   WebGL layer
   1. A media panel that sits exactly on a small card in the intro,
      then bends, twists and grows into the wide panel below it as
      you scroll (positions come from the DOM every frame).
   2. One thick ribbon with round ends, anchored to the page, that
      draws itself as you scroll and weaves in front of / behind
      the panel.
   ────────────────────────────────────────────────────────────── */

const NOISE2D = /* glsl */ `
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  float a = hash(i), b = hash(i+vec2(1.,0.)), c = hash(i+vec2(0.,1.)), d = hash(i+vec2(1.,1.));
  vec2 u = f*f*(3.-2.*f);
  return mix(a,b,u.x) + (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
}
float fbm(vec2 p){
  float v = 0., a = .5; mat2 r = mat2(.8,.6,-.6,.8);
  for (int i=0;i<5;i++){ v += a*vnoise(p); p = r*p*2.02; a *= .5; }
  return v;
}`;

const panelVertex = /* glsl */ `
uniform vec4 uA; uniform vec4 uB;      // rects in world units: centre xy, size zw
uniform float uP;                      // 0 = card, 1 = wide panel
uniform float uWave; uniform float uTime;
varying vec2 vUv; varying float vShade;
void main(){
  vUv = uv;
  // the top-right of the card leads and the bottom-left trails, so the edges
  // stretch into curves while it travels, like cloth being pulled
  float lead = uv.x * 0.72 + uv.y * 0.28;
  float S = 0.65;
  float pv = clamp(uP * (1.0 + S) - S * (1.0 - lead), 0.0, 1.0);
  pv = pv * pv * (3.0 - 2.0 * pv);
  vec2 a = uA.xy + (uv - 0.5) * uA.zw;
  vec2 b = uB.xy + (uv - 0.5) * uB.zw;
  vec3 p = vec3(mix(a, b, pv), 0.0);
  float lift = sin(3.14159 * pv);
  p.z += lift * (0.35 + 0.9 * uv.x) * uB.w * 0.22;
  p.z += sin((uv.x * 2.0 - 1.0) * 3.0 - uTime * 2.4) * uWave * uB.w * 0.035;
  vShade = lift * (uv.x - 0.5);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const panelFragment = /* glsl */ `
uniform vec2 uSize; uniform float uTime; uniform float uRadius; uniform float uMix; uniform float uScroll;
uniform sampler2D uMedia; uniform float uUseMedia; uniform float uMediaAspect;
varying vec2 vUv; varying float vShade;
${NOISE2D}
float sdRoundBox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }
void main(){
  vec2 pos = (vUv - .5) * uSize;
  float d = sdRoundBox(pos, uSize * .5, uRadius);
  float aa = fwidth(d);
  float alpha = 1. - smoothstep(-aa, aa, d);
  if (alpha <= 0.) discard;

  vec2 p = (vUv - .5) * vec2(uSize.x / uSize.y, 1.) * 2.0;
  float t = uTime * .06 + uScroll;
  // swirl: rotate space more near the centre
  float r = length(p);
  float ang = 2.2 / (r + .6) + t * 1.5;
  mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 sp = rot * p;
  vec2 q = vec2(fbm(sp*1.4 + t), fbm(sp*1.4 + vec2(5.2, 1.3) - t));
  float f = fbm(sp*1.6 + 3.0*q);

  vec3 base;
  if (uUseMedia > .5) {
    float pa = uSize.x / uSize.y; vec2 uv = vUv - .5;
    if (pa > uMediaAspect) uv.y *= uMediaAspect / pa; else uv.x *= pa / uMediaAspect;
    base = texture2D(uMedia, uv + .5).rgb;
  } else {
    base = vec3(f);
  }
  float lum = dot(base, vec3(.299,.587,.114));

  // duotone blue (small card) ...
  vec3 duo = mix(vec3(.17,.2,1.), vec3(.86,.87,1.), smoothstep(.25, .85, lum + length(q)*.25));
  // ... to an iridescent swirl (wide panel)
  // ... to a soft iridescent swirl (wide panel): violet, pink, sky and white
  float g = f*1.5 + q.x*.8 + t*.35;
  vec3 irid = vec3(.74 + .26*cos(6.2831*g), .58 + .3*cos(6.2831*(g + .17)), .9 + .1*cos(6.2831*(g + .38)));
  irid += smoothstep(.62, .92, f) * .28;
  irid *= .72 + .28*smoothstep(.15, .55, lum);
  if (uUseMedia > .5) irid = mix(base, irid, .15);

  vec3 col = mix(duo, irid, uMix);
  col *= 1.0 - clamp(-vShade, 0., 1.) * .3;
  col += clamp(vShade, 0., 1.) * .06;
  gl_FragColor = vec4(col, alpha);
}`;

const SAMPLES = 1500;

export function createScene(canvas, { reducedMotion = false, media = '' } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 12);
  const view = new THREE.Vector2(); // half extents of the z=0 plane
  let vw = 1, vh = 1;

  /* ── panel ── */
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const pu = {
    uSize: { value: new THREE.Vector2(1, 1) }, uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uP: { value: 0 }, uWave: { value: 0 },
    uTime: { value: 0 }, uRadius: { value: 0.1 }, uMix: { value: 0 }, uScroll: { value: 0 },
    uMedia: { value: blank }, uUseMedia: { value: 0 }, uMediaAspect: { value: 1 },
  };
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 96, 48),
    new THREE.ShaderMaterial({ vertexShader: panelVertex, fragmentShader: panelFragment, uniforms: pu, transparent: true, side: THREE.DoubleSide }));
  panel.renderOrder = 2;
  scene.add(panel);
  if (media) {
    const use = (tex, aspect) => { tex.colorSpace = THREE.SRGBColorSpace; pu.uMedia.value = tex; pu.uMediaAspect.value = aspect; pu.uUseMedia.value = 1; };
    if (/\.(mp4|webm)(\?|$)/i.test(media)) {
      const v = Object.assign(document.createElement('video'), { src: media, muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' });
      v.addEventListener('loadeddata', () => use(new THREE.VideoTexture(v), v.videoWidth / v.videoHeight));
      v.play().catch(() => {});
    } else {
      new THREE.TextureLoader().setCrossOrigin('anonymous').load(media, (t) => use(t, t.image.width / t.image.height));
    }
  }

  /* ── ribbon ── */
  const rPos = new Float32Array(SAMPLES * 2 * 3);
  const rIdx = [];
  for (let i = 0; i < SAMPLES - 1; i++) { const a = i * 2; rIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3).setUsage(THREE.DynamicDrawUsage));
  rGeo.setIndex(rIdx);
  const rCol = new Float32Array(SAMPLES * 2 * 3);
  const cA = new THREE.Color('#2f3df0'), cB = new THREE.Color('#5d80ff'), tmpC = new THREE.Color();
  // indigo → periwinkle along the first stretch, then it turns aqua once it
  // reaches the statement section further down the page (state.tintY)
  const cC = new THREE.Color('#3fd3ee'), sTint = new Float32Array(SAMPLES);
  const colorAt = (i) => tmpC.copy(cA).lerp(cB, Math.min(1, (i / SAMPLES) * 3.6)).lerp(cC, sTint[i]);
  const paintRibbon = () => {
    for (let i = 0; i < SAMPLES; i++) { colorAt(i); for (let k = 0; k < 2; k++) rCol.set([tmpC.r, tmpC.g, tmpC.b], (i * 2 + k) * 3); }
    if (rGeo.attributes.color) rGeo.attributes.color.needsUpdate = true;
  };
  paintRibbon();
  const rMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  rGeo.setAttribute('color', new THREE.BufferAttribute(rCol, 3));
  const ribbon = new THREE.Mesh(rGeo, rMat);
  ribbon.frustumCulled = false;
  scene.add(ribbon);
  const capGeo = new THREE.CircleGeometry(1, 40);
  const capA = new THREE.Mesh(capGeo, new THREE.MeshBasicMaterial()), capB = new THREE.Mesh(capGeo, new THREE.MeshBasicMaterial());
  scene.add(capA, capB);

  // path samples in page space: x px, y px (document), z world
  const sx = new Float32Array(SAMPLES), sy = new Float32Array(SAMPLES), sz = new Float32Array(SAMPLES), reveal = new Float32Array(SAMPLES);
  let pathReady = false;
  let getAnchors = () => [];
  function buildPath() {
    const pts = getAnchors();
    if (pts.length < 2) { pathReady = false; return; }
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, p.z)), false, 'centripetal');
    let maxY = -Infinity;
    for (let i = 0; i < SAMPLES; i++) {
      const v = curve.getPointAt(i / (SAMPLES - 1));
      sx[i] = v.x; sy[i] = v.y; sz[i] = v.z;
      maxY = Math.max(maxY, v.y); reveal[i] = maxY;
      const k = Math.min(1, Math.max(0, (maxY - (state.tintY - 500)) / 900));
      sTint[i] = k * k * (3 - 2 * k);
    }
    paintRibbon();
    pathReady = true;
  }

  /* ── state ── */
  const state = { morph: 0, velocity: 0, intro: 0, mediaA: null, mediaB: null, drawLead: 0.78, tintY: Infinity };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  function resize() {
    vw = window.innerWidth; vh = window.innerHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    view.set((h * camera.aspect) / 2, h / 2);
    buildPath();
  }
  window.addEventListener('resize', resize);

  const toWX = (px) => (px / vw) * 2 * view.x - view.x;
  const toWY = (py) => view.y - (py / vh) * 2 * view.y;
  
  let head = 0, tail = 0, wave = 0;
  const clock = new THREE.Clock();
  let running = true;

  const rectToWorld = (r, out) => out.set(toWX(r.left + r.width / 2), toWY(r.top + r.height / 2), (r.width / vw) * 2 * view.x, (r.height / vh) * 2 * view.y);
  function updatePanel() {
    if (!state.mediaA || !state.mediaB) { panel.visible = false; return; }
    const a = state.mediaA.getBoundingClientRect();
    const b = state.mediaB.getBoundingClientRect();
    const P = Math.min(Math.max(state.morph, 0), 1);
    const top = P < 0.5 ? a.top : b.top, h = P < 0.5 ? a.height : b.height;
    panel.visible = top < vh * 1.3 && top + h > -vh * 0.3;
    rectToWorld(a, pu.uA.value); rectToWorld(b, pu.uB.value);
    pu.uA.value.y -= (1 - state.intro) * 0.35;
    pu.uP.value = P;
    const sw = pu.uA.value.z + (pu.uB.value.z - pu.uA.value.z) * P;
    const sh = pu.uA.value.w + (pu.uB.value.w - pu.uA.value.w) * P;
    pu.uSize.value.set(sw, sh);
    pu.uRadius.value = ((18 + 4 * P) / vh) * 2 * view.y;
    const v = Math.max(-1, Math.min(1, state.velocity / 50));
    wave += (Math.abs(v) - wave) * 0.08;
    pu.uWave.value = wave;
    pu.uMix.value = P;
    pu.uScroll.value = (window.scrollY / vh) * 0.15;
    const rest = 1 - Math.sin(Math.PI * P);
    panel.rotation.set(pointer.sy * 0.03 * rest, pointer.sx * 0.045 * rest, 0);
  }

  function updateRibbon() {
    if (!pathReady) { ribbon.visible = capA.visible = capB.visible = false; return; }
    const scrollY = window.scrollY;
    const front = scrollY + vh * state.drawLead * state.intro;
    const back = scrollY - vh * 0.9;
    // head = last sample revealed; tail = first sample still on screen-ish
    let hT = 0; while (hT < SAMPLES - 1 && reveal[hT + 1] <= front) hT++;
    let tT = 0; while (tT < hT && reveal[tT] < back) tT++;
    head += (hT - head) * (reducedMotion ? 1 : 0.075);
    tail += (tT - tail) * (reducedMotion ? 1 : 0.075);
    const h = Math.round(head), t = Math.round(tail);
    if (h - t < 2) { ribbon.visible = capA.visible = capB.visible = false; return; }
    ribbon.visible = capA.visible = capB.visible = true;
    const half = (vw < 760 ? 10 : Math.max(14, vw * 0.0115)) / vh * 2 * view.y;
    for (let i = t; i <= h; i++) {
      const i0 = Math.max(i - 1, 0), i1 = Math.min(i + 1, SAMPLES - 1);
      const x = toWX(sx[i]), y = toWY(sy[i] - scrollY);
      let tx = toWX(sx[i1]) - toWX(sx[i0]), ty = toWY(sy[i1]) - toWY(sy[i0]);
      const len = Math.hypot(tx, ty) || 1; tx /= len; ty /= len;
      const nx = -ty * half, ny = tx * half;
      const o = i * 6;
      rPos[o] = x + nx; rPos[o + 1] = y + ny; rPos[o + 2] = sz[i];
      rPos[o + 3] = x - nx; rPos[o + 4] = y - ny; rPos[o + 5] = sz[i];
    }
    rGeo.attributes.position.needsUpdate = true;
    rGeo.setDrawRange(t * 6, (h - t) * 6);
    capA.position.set(toWX(sx[t]), toWY(sy[t] - scrollY), sz[t]); capA.scale.setScalar(half); capA.material.color.copy(colorAt(t));
    capB.position.set(toWX(sx[h]), toWY(sy[h] - scrollY), sz[h]); capB.scale.setScalar(half); capB.material.color.copy(colorAt(h));
  }

  function tick() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    pu.uTime.value += dt * (reducedMotion ? 0.2 : 1);
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;
    updatePanel();
    updateRibbon();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) running = false;
    else if (!running) { running = true; clock.getDelta(); requestAnimationFrame(tick); }
  });

  return {
    state,
    setAnchors(fn) { getAnchors = fn; resize(); },
    rebuild: buildPath,
    start() { resize(); requestAnimationFrame(tick); },
  };
}
