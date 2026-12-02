import * as THREE from 'three';

/* ──────────────────────────────────────────────────────────────
   The dark "world" at the end of the page.
   One pinned canvas: a faceted crystal floats under the big title,
   then scrolling flies the camera down a long tunnel of beams and
   glowing panels whose light shifts from indigo to aqua to pink,
   and finally out into an open dark space for the closing message.
   update(p) takes the section's scroll progress, 0 → 1.
   ────────────────────────────────────────────────────────────── */

const STAGES = ['#5b6cff', '#2fe0c0', '#ff4fa8'];

export function createWorld(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  const BG = new THREE.Color('#050509');
  renderer.setClearColor(BG, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(BG, 0.045);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 220);

  const W = 6;            // half width of the tunnel
  const START = -10;      // tunnel mouth
  const L = 150;          // tunnel length
  const rand = (a, b) => a + Math.random() * (b - a);
  const stageColor = (z) => {
    const t = Math.min(0.999, Math.max(0, (START - z) / L)) * (STAGES.length - 1);
    const i = Math.floor(t);
    return new THREE.Color(STAGES[i]).lerp(new THREE.Color(STAGES[i + 1] || STAGES[i]), t - i);
  };

  /* beams and panels on the four walls */
  const N = 1700;
  const box = new THREE.BoxGeometry(1, 1, 1);
  const walls = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ fog: true }), N);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const dark = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const z = START - Math.random() * L;
    const side = i % 4, u = rand(-W, W);
    const off = rand(0, 1.4);
    if (side === 0) p.set(u, -W - off, z); else if (side === 1) p.set(u, W + off, z);
    else if (side === 2) p.set(-W - off, u, z); else p.set(W + off, u, z);
    const beam = Math.random() < 0.55;
    if (beam) s.set(0.07, 0.07, rand(1.5, 9));
    else if (side < 2) s.set(rand(0.3, 1.6), 0.06, rand(0.3, 1.6));
    else s.set(0.06, rand(0.3, 1.6), rand(0.3, 1.6));
    m.compose(p, q, s);
    walls.setMatrixAt(i, m);
    const lit = Math.random() < (beam ? 0.12 : 0.3);
    walls.setColorAt(i, lit ? stageColor(z).multiplyScalar(rand(0.7, 1.25)) : dark.setScalar(rand(0.06, 0.2)));
  }
  scene.add(walls);

  /* square frames every few units */
  const frames = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ fog: true }), 4 * 40);
  let k = 0;
  for (let f = 0; f < 40; f++) {
    const z = START - f * (L / 40);
    const c = stageColor(z).multiplyScalar(0.35);
    for (let e = 0; e < 4; e++) {
      if (e < 2) { p.set(0, e ? W : -W, z); s.set(2 * W, 0.12, 0.12); } else { p.set(e === 2 ? -W : W, 0, z); s.set(0.12, 2 * W, 0.12); }
      m.compose(p, q, s); frames.setMatrixAt(k, m); frames.setColorAt(k++, c);
    }
  }
  scene.add(frames);

  /* drifting sparks */
  const PN = 2200, pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) {
    const z = START + 8 - Math.random() * (L + 30);
    pp.set([rand(-W, W), rand(-W, W), z], i * 3);
    const c = stageColor(z); pc.set([c.r, c.g, c.b], i * 3);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  const sparks = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(sparks);

  /* the crystal under the title */
  const crystal = new THREE.Group();
  const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), new THREE.MeshNormalMaterial({ flatShading: true, transparent: true, opacity: 0.92 }));
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.3, 1)), new THREE.LineBasicMaterial({ color: '#8f9bff', transparent: true, opacity: 0.45 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.018, 8, 160), new THREE.MeshBasicMaterial({ color: '#c9cfff', transparent: true, opacity: 0.6 }));
  ring.rotation.x = 1.25;
  crystal.add(gem, cage, ring);
  crystal.position.set(0, -0.6, -2);
  scene.add(crystal);

  /* the open space at the far end: a slow ring of light */
  const endZ = START - L - 14;
  const halo = new THREE.Mesh(new THREE.TorusGeometry(7, 0.05, 8, 200), new THREE.MeshBasicMaterial({ color: '#ff8fd0', transparent: true, opacity: 0.8 }));
  halo.position.z = endZ - 6;
  scene.add(halo);

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', (e) => { pointer.x = e.clientX / window.innerWidth - 0.5; pointer.y = e.clientY / window.innerHeight - 0.5; });

  let progress = 0, shown = 0, active = false, running = false, t = 0;
  const clock = new THREE.Clock();
  const smooth = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); };

  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 700 ? 74 : 62;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  function frame() {
    if (!active) { running = false; return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt * (reduced ? 0.2 : 1);
    shown += (progress - shown) * (reduced ? 1 : 0.08);
    pointer.sx += (pointer.x - pointer.sx) * 0.05; pointer.sy += (pointer.y - pointer.sy) * 0.05;

    // 0 → .16 hold on the crystal, .16 → .86 fly the tunnel, .86 → 1 drift into the open
    const fly = smooth(0.12, 0.86, shown);
    const out = smooth(0.84, 1, shown);
    const z = 6 - fly * (6 - (START - L)) - out * 10;
    camera.position.set(pointer.sx * 1.2 + Math.sin(t * 0.4) * 0.15, -pointer.sy * 0.8 + Math.cos(t * 0.33) * 0.12, z);
    camera.rotation.set(0, 0, Math.sin(fly * Math.PI * 3) * 0.22 * (1 - out));

    crystal.rotation.set(t * 0.25, t * 0.35, 0);
    ring.rotation.z = t * 0.2;
    crystal.visible = camera.position.z > crystal.position.z - 1;
    crystal.scale.setScalar(1 + smooth(0.08, 0.2, shown) * 0.6);
    halo.rotation.z = t * 0.15;
    halo.scale.setScalar(1 + Math.sin(t * 0.8) * 0.04);

    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  return {
    update(v) { progress = v; },
    setActive(on) {
      active = on;
      if (on && !running) { running = true; clock.getDelta(); requestAnimationFrame(frame); }
    },
    resize,
  };
}
