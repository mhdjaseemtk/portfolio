import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ──────────────────────────────────────────────────────────────
   The contact block's portrait with a racing helmet worn over it.
   - a procedural full-face helmet (lathe shell + visor, own livery)
     rendered to an offscreen target, positioned over the head
   - when the block lands the helmet burns away crown to chin with a
     glowing aqua front; afterwards it exists only along the cursor's
     recent path (crawling noisy edge), with a grey banded shadow of
     the same shape on the backdrop
   - a faint wireframe wave scans the invisible helmet every few seconds
   - the helmet leans toward the cursor; contour lines roll behind it all
   ────────────────────────────────────────────────────────────── */

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPhoto, uTrail, uHelmet, uWire, uLiquid;
uniform vec2 uRes;
uniform vec4 uRect;          // portrait rect in uv: x, y(bottom), w, h
uniform vec2 uHelmY;         // helmet crown / chin in uv.y
uniform float uTime, uIntro;
uniform vec2 uPointer;
uniform vec3 uBg, uLine, uAqua;

float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return vnoise(p)*.6 + vnoise(p*2.3+7.1)*.3 + vnoise(p*5.1-3.7)*.1; }

vec4 photo(vec2 uv){
  vec2 q = (uv - uRect.xy) / uRect.zw;
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return vec4(0.);
  return texture2D(uPhoto, q);
}

void main(){
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime;

  // backdrop contours
  vec2 w = p * 3.2 + vec2(sin(p.y * 2.1 + t * .35) * .37, sin(p.x * 1.7 - t * .3) * .37);
  float f = sin(w.x * .9 + t * .12) + sin(w.y * 1.15 - t * .1) + .6 * sin((w.x + w.y) * .7 + t * .08) + .4 * sin((w.x - w.y) * 1.3);
  float k = f * 1.25;
  float line = 1. - smoothstep(0., fwidth(k) * 1.4, abs(fract(k) - .5));
  vec3 col = mix(uBg, uLine, line * .85);

  // cursor trail mask with a crawling edge
  vec2 nOff = vec2(fbm(uv * 2.9 + vec2(t * .21, 0.)), fbm(uv * 2.9 + vec2(0., -t * .17) + 9.)) - .5;
  float trail = texture2D(uTrail, uv + nOff * .05).r;
  // liquid glass: the trail is a puddle; its slope refracts what is under it
  vec2 e = vec2(2.5 / uRes.x, 2.5 / uRes.y) * 4.;
  float lq = texture2D(uLiquid, uv).r;
  vec2 grad = vec2(texture2D(uLiquid, uv + vec2(e.x, 0.)).r - texture2D(uLiquid, uv - vec2(e.x, 0.)).r,
                   texture2D(uLiquid, uv + vec2(0., e.y)).r - texture2D(uLiquid, uv - vec2(0., e.y)).r);
  vec2 refr = grad * .09;
  vec3 nrm = normalize(vec3(-grad * 9., 1.));
  float spec = pow(max(dot(nrm, normalize(vec3(-.4, .55, .75))), 0.), 60.) * smoothstep(.01, .08, lq);
  float rim = smoothstep(.02, .12, length(grad) * 4.) * smoothstep(.0, .05, lq);
  float reveal = smoothstep(.075, .085, trail);

  // grey banded shadow of the helmet on the backdrop
  vec4 hs = texture2D(uHelmet, uv + vec2(-.022, .014));
  float band = step(.5, fract(k * .5));
  col = mix(col, mix(vec3(.80, .83, .85), vec3(.68, .72, .75), band), hs.a * reveal * .9);

  // portrait
  vec2 par = vec2(uPointer.x, -uPointer.y) * .005;
  vec4 ph = photo(uv + par + refr);
  vec4 phR = photo(uv + par + refr * 1.25), phB = photo(uv + par + refr * .75);
  ph.r = mix(ph.r, phR.r, .9); ph.b = mix(ph.b, phB.b, .9);
  vec2 q = (uv - uRect.xy) / uRect.zw;
  float relight = 1. + .14 * (uPointer.x * (q.x - .5) * 2. - uPointer.y * (q.y - .5) * 1.4);
  col = mix(col, ph.rgb * relight, ph.a);

  // helmet: whole at first, burns away crown to chin, then lives on the trail
  vec4 hm = texture2D(uHelmet, uv);
  float hgt = clamp((uHelmY.x - uv.y) / max(1e-3, uHelmY.x - uHelmY.y), 0., 1.);
  float thr = mix(hgt, fbm(uv * 6. + 3.), .45);
  float front = smoothstep(.14, 1., uIntro) * 1.2 - .08;
  float intact = smoothstep(front - .02, front + .02, thr);
  float glow = 4. * intact * (1. - intact) * step(uIntro, .999);
  float vis = max(intact, reveal);
  vec3 hc = pow(clamp(hm.rgb / max(hm.a, 1e-3), 0., 1.), vec3(1. / 2.2));
  col = mix(col, hc, hm.a * vis);
  col += uAqua * glow * 4. * hm.a;

  // wireframe wave over the invisible helmet: bands crown → chin, one every 1.2s
  float wave = 0.;
  for (int j = 0; j < 3; j++) {
    float start = floor(t / 1.2) - float(j);
    float age = (t - start * 1.2) / 3.1;
    if (age >= 0. && age <= 1.) { float c = mix(-.1, 1.1, age); wave += exp(-pow((hgt - c) / .15, 2.)); }
  }
  float wr = texture2D(uWire, uv).a;
  col = mix(col, mix(col, vec3(1.), .64) * .25 + vec3(.05), wr * min(wave, 1.) * .22 * (1. - vis) * smoothstep(.6, 1., uIntro));

  col += vec3(1.) * spec * .55 + vec3(.85, .95, 1.) * rim * .025;
  gl_FragColor = vec4(col, 1.);
}`;

/* livery: own design, painted on a canvas (u: around, front at 0/1; v: bottom → top) */
function livery() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const g = c.getContext('2d'); const W = c.width, H = c.height;
  g.fillStyle = '#eef1f3'; g.fillRect(0, 0, W, H);
  // carbon lower band
  g.fillStyle = '#121418'; g.fillRect(0, H * 0.78, W, H * 0.22);
  for (let x = 0; x < W; x += 8) { g.fillStyle = x % 16 ? '#191c21' : '#0e1014'; g.fillRect(x, H * 0.78, 4, H * 0.22); }
  // aqua swoosh on both sides, rising toward the back
  const swoosh = (dir) => {
    g.save(); g.translate(W * (dir < 0 ? 0.25 : 0.75), H * 0.55); g.scale(dir, 1);
    g.fillStyle = '#19c3df';
    g.beginPath(); g.moveTo(-W * 0.26, H * 0.18); g.bezierCurveTo(-W * 0.05, H * 0.2, W * 0.08, -H * 0.05, W * 0.27, -H * 0.36);
    g.lineTo(W * 0.27, -H * 0.2); g.bezierCurveTo(W * 0.1, H * 0.08, -W * 0.04, H * 0.3, -W * 0.26, H * 0.28); g.closePath(); g.fill();
    g.fillStyle = '#0b0c10';
    g.beginPath(); g.moveTo(-W * 0.26, H * 0.3); g.bezierCurveTo(-W * 0.04, H * 0.32, W * 0.1, H * 0.1, W * 0.27, -H * 0.17);
    g.lineTo(W * 0.27, -H * 0.12); g.bezierCurveTo(W * 0.1, H * 0.15, -W * 0.04, H * 0.36, -W * 0.26, H * 0.35); g.closePath(); g.fill();
    g.restore();
  };
  swoosh(-1); swoosh(1);
  // crown ring + top stripe
  g.fillStyle = '#0b0c10'; g.fillRect(0, H * 0.12, W, H * 0.025);
  g.fillStyle = '#19c3df'; g.fillRect(0, H * 0.145, W, H * 0.012);
  // side marks
  g.fillStyle = '#0b0c10'; g.font = `700 ${H * 0.11}px Oswald, Arial Narrow, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('JTK', W * 0.25, H * 0.34); g.fillText('JTK', W * 0.75, H * 0.34);
  g.font = `700 ${H * 0.09}px Oswald, Arial Narrow, sans-serif`; g.fillStyle = '#19c3df';
  g.fillText('01', W * 0.5, H * 0.1); g.fillStyle = '#0b0c10'; g.fillText('01', 0, H * 0.1); g.fillText('01', W, H * 0.1);
  const tex = new THREE.CanvasTexture(c); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

function buildHelmet() {
  const prof = [[0.74, -1.18], [0.86, -1.05], [0.96, -0.78], [1.03, -0.4], [1.06, 0.0], [1.04, 0.36], [0.95, 0.7], [0.78, 0.96], [0.54, 1.12], [0.28, 1.19], [0.001, 1.21]]
    .map(([x, y]) => new THREE.Vector2(x, y)).reverse();
  const curve = new THREE.SplineCurve(prof);
  const pts = curve.getPoints(60);
  const shellGeo = new THREE.LatheGeometry(pts, 96);
  const shell = new THREE.Mesh(shellGeo, new THREE.MeshStandardMaterial({ map: livery(), metalness: 0.25, roughness: 0.32, envMapIntensity: 1.3 }));
  // visor: a bulging band across the front
  const vGeo = new THREE.SphereGeometry(1.09, 72, 24, Math.PI / 2 - 1.12, 2.24, 1.2, 0.5);
  const visor = new THREE.Mesh(vGeo, new THREE.MeshStandardMaterial({ color: '#07080b', metalness: 0.95, roughness: 0.12, envMapIntensity: 1.6 }));
  visor.scale.set(1.04, 1, 1.04);
  visor.rotation.y = 0;
  // chin vent
  const vent = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.12), new THREE.MeshStandardMaterial({ color: '#0b0c10', roughness: 0.6 }));
  vent.position.set(0, -0.78, 0.95);
  // visor hinge pods
  const podGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.05, 32);
  const podMat = new THREE.MeshStandardMaterial({ color: '#19c3df', metalness: 0.4, roughness: 0.3 });
  const podL = new THREE.Mesh(podGeo, podMat); podL.rotation.z = Math.PI / 2; podL.position.set(-1.08, 0.18, 0.05);
  const podR = podL.clone(); podR.position.x = 1.08;
  const helmet = new THREE.Group(); helmet.add(shell, visor, vent, podL, podR);
  const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.LatheGeometry(curve.getPoints(14), 30)), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true }));
  return { helmet, wire };
}

export function createPortrait(canvas, src, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  // helmet scene → offscreen targets
  const hScene = new THREE.Scene();
  hScene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight('#ffffff', 1.6); key.position.set(-2, 3, 4); hScene.add(key);
  const { helmet, wire } = buildHelmet();
  const pivot = new THREE.Group(); pivot.add(helmet); hScene.add(pivot);
  const wScene = new THREE.Scene(); const wPivot = new THREE.Group(); wPivot.add(wire); wScene.add(wPivot);
  const hCam = new THREE.OrthographicCamera(0, 1, 1, 0, -10, 10);
  const rtOpts = { samples: 4, type: THREE.HalfFloatType };
  const rtH = new THREE.WebGLRenderTarget(4, 4, rtOpts), rtW = new THREE.WebGLRenderTarget(4, 4, rtOpts);

  // composite
  const scene = new THREE.Scene(); const camera = new THREE.Camera();
  const tc = document.createElement('canvas'); const tx = tc.getContext('2d');
  const trailTex = new THREE.CanvasTexture(tc); trailTex.minFilter = trailTex.magFilter = THREE.LinearFilter;
  const lc = document.createElement('canvas'); const lx = lc.getContext('2d');
  const liquidTex = new THREE.CanvasTexture(lc); liquidTex.minFilter = liquidTex.magFilter = THREE.LinearFilter;
  let llx = null, lly = null;
  const photoTex = new THREE.TextureLoader().load(src); photoTex.colorSpace = THREE.NoColorSpace;
  const col = (h) => new THREE.Color(h);
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, toneMapped: false,
    uniforms: {
      uPhoto: { value: photoTex }, uTrail: { value: trailTex }, uLiquid: { value: liquidTex }, uHelmet: { value: rtH.texture }, uWire: { value: rtW.texture },
      uRes: { value: new THREE.Vector2(1, 1) }, uRect: { value: new THREE.Vector4(0, 0, 1, 1) }, uHelmY: { value: new THREE.Vector2(1, 0) },
      uTime: { value: 0 }, uIntro: { value: 0 }, uPointer: { value: new THREE.Vector2() },
      uBg: { value: col('#f4f7f8') }, uLine: { value: col('#dde5e9') }, uAqua: { value: col('#3fd3ee') },
    },
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  const pt = { x: 0.5, y: 0.5, sx: 0, sy: 0, lx: null, ly: null, idle: 9, has: false, l1x: 0, l1y: 0, l2x: 0, l2y: 0 };
  let W = 1, H = 1, active = false, running = false, t = 0, intro = 0, introOn = false, rise = 0;
  const coarse = window.matchMedia('(hover: none)').matches;
  const rect = new THREE.Vector4();
  const base = { x: 0.5, y: 0.7, s: 0.1 };

  function resize() {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
    renderer.setSize(W, H, false);
    mat.uniforms.uRes.value.set(W * dpr, H * dpr);
    rtH.setSize(W * dpr, H * dpr); rtW.setSize(W * dpr, H * dpr);
    tc.width = Math.max(64, Math.round(W / 4)); tc.height = Math.max(64, Math.round(H / 4));
    lc.width = tc.width; lc.height = tc.height;
    const ar = 744 / 704, phone = W < 700;
    let ph = phone ? 0.62 : 0.9, pw = (ph * H * ar) / W;
    if (pw > (phone ? 1.15 : 0.62)) { pw = phone ? 1.15 : 0.62; ph = (pw * W) / ar / H; }
    rect.set(0.5 - pw / 2, 0, pw, ph);
    mat.uniforms.uRect.value.copy(rect);
    const aspect = W / H;
    hCam.left = 0; hCam.right = aspect; hCam.top = 1; hCam.bottom = 0; hCam.updateProjectionMatrix();
    // head in the photo: centre (0.497, 0.715) of the cut-out, crown→chin ≈ 0.49 of its height
    base.x = (rect.x + rect.z * 0.497) * aspect;
    base.y = rect.y + rect.w * 0.705;
    base.s = (rect.w * 0.5) / 2.39;
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pt.x = (e.clientX - r.left) / r.width; pt.y = (e.clientY - r.top) / r.height; pt.has = true; pt.idle = 0;
  });

  function stroke(x, y, pace) {
    if (pt.lx === null) { pt.lx = x; pt.ly = y; }
    const speed = Math.hypot(x - pt.lx, y - pt.ly);
    if (speed > 0.0008) {
      tx.strokeStyle = '#fff'; tx.lineCap = 'round'; tx.lineJoin = 'round';
      tx.lineWidth = Math.min(tc.width, tc.height) * (0.07 + Math.min(speed * 2.4, 0.14)) * pace;
      tx.beginPath(); tx.moveTo(pt.lx * tc.width, pt.ly * tc.height); tx.lineTo(x * tc.width, y * tc.height); tx.stroke();
    }
    pt.lx = x; pt.ly = y;
  }

  const clock = new THREE.Clock();
  function frame() {
    if (!active) { running = false; return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt * (reduced ? 0.2 : 1);
    if (introOn) { intro = Math.min(1, intro + dt / (reduced ? 0.6 : 4)); rise = Math.min(1, rise + dt / 2); }
    pt.idle += dt;
    tx.globalCompositeOperation = 'destination-out';
    tx.fillStyle = 'rgba(0,0,0,0.07)'; tx.fillRect(0, 0, tc.width, tc.height);
    tx.globalCompositeOperation = 'source-over';
    if (intro >= 1) {
      if (pt.has && pt.idle < 0.2) stroke(pt.x, pt.y, 1);
      else if ((coarse || pt.idle > 4) && !reduced) { const a = t * 0.8; stroke(0.5 + Math.sin(a) * 0.12, 0.42 + Math.sin(a * 1.7) * 0.14, 1.2); }
      else pt.lx = null;
    }
    // liquid layer: soft blobs along the pointer path that slowly drain
    lx.globalCompositeOperation = 'source-over';
    lx.fillStyle = 'rgba(0,0,0,0.035)'; lx.fillRect(0, 0, lc.width, lc.height);
    if (pt.has && pt.idle < 0.2) {
      const x = pt.x * lc.width, y = pt.y * lc.height;
      if (llx === null) { llx = x; lly = y; }
      const steps = Math.max(1, Math.ceil(Math.hypot(x - llx, y - lly) / 3));
      const r = Math.min(lc.width, lc.height) * 0.07;
      for (let i = 1; i <= steps; i++) {
        const cx = llx + (x - llx) * i / steps, cy = lly + (y - lly) * i / steps;
        const gr = lx.createRadialGradient(cx, cy, 0, cx, cy, r);
        gr.addColorStop(0, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        lx.fillStyle = gr; lx.beginPath(); lx.arc(cx, cy, r, 0, Math.PI * 2); lx.fill();
      }
      llx = x; lly = y;
    } else { llx = null; }
    liquidTex.needsUpdate = true;
    trailTex.needsUpdate = true;

    // pointer filters (two cascaded) → lean
    const nx = Math.max(-1, Math.min(1, (pt.x - 0.5) * 2)), ny = Math.max(-1, Math.min(1, (pt.y - 0.5) * 2));
    pt.l1x += (nx - pt.l1x) * 0.17; pt.l1y += (ny - pt.l1y) * 0.17;
    pt.l2x += (pt.l1x - pt.l2x) * 0.17; pt.l2y += (pt.l1y - pt.l2y) * 0.17;
    pt.sx += (nx - pt.sx) * 0.06; pt.sy += (ny - pt.sy) * 0.06;

    // composition rises 200px into place (ease-out quad)
    const up = (1 - (1 - rise) * (1 - rise));
    const lift = (1 - up) * (200 / H);
    mat.uniforms.uRect.value.set(rect.x, rect.y - lift, rect.z, rect.w);
    const hx = base.x - pt.sx * 0.02 * 0, hy = base.y - lift;
    for (const pv of [pivot, wPivot]) {
      pv.position.set(hx, hy, 0);
      pv.scale.setScalar(base.s);
      pv.rotation.set(THREE.MathUtils.degToRad(2.5) * pt.l2y + 0.06, THREE.MathUtils.degToRad(2.1 * 4) * pt.l2x, 0);
    }
    mat.uniforms.uHelmY.value.set(hy + 1.21 * base.s, hy - 1.18 * base.s);

    renderer.setRenderTarget(rtH); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(hScene, hCam);
    renderer.setRenderTarget(rtW); renderer.clear(); renderer.render(wScene, hCam);
    renderer.setRenderTarget(null);
    const u = mat.uniforms;
    u.uTime.value = t; u.uIntro.value = intro; u.uPointer.value.set(pt.sx, pt.sy);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  return {
    setActive(on) { active = on; if (on && !running) { running = true; clock.getDelta(); requestAnimationFrame(frame); } },
    play() { introOn = true; },
    resize,
  };
}
