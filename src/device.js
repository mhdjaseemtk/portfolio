import * as THREE from 'three';

/* ──────────────────────────────────────────────────────────────
   The little scene inside the tablet after the statement:
   a planet horizon with a soft atmosphere, a bright flare behind
   the horizon, and a faceted crystal with orbiting code blocks
   floating above it. Original geometry and shaders.
   ────────────────────────────────────────────────────────────── */

export function createDevice(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor('#020308', 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1.5, 0.1, 200);
  camera.position.set(0, 0.2, 9);

  /* stars */
  const SN = 900, sp = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) sp.set([(Math.random() - 0.5) * 60, Math.random() * 26 - 4, -20 - Math.random() * 30], i * 3);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.07, color: '#c9d4ff', transparent: true, opacity: 0.75 })));

  /* planet */
  const R = 9, planetPos = new THREE.Vector3(0, -R - 1.6, -3);
  const sun = new THREE.Vector3(0.15, 0.75, -1).normalize();
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(R, 128, 96),
    new THREE.ShaderMaterial({
      uniforms: { uSun: { value: sun }, uT: { value: 0 } },
      vertexShader: `varying vec3 vN; varying vec3 vW; varying vec3 vP;
        void main(){ vN = normalize(mat3(modelMatrix) * normal); vP = position; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform vec3 uSun; uniform float uT; varying vec3 vN; varying vec3 vW; varying vec3 vP;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
        float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        void main(){
          vec3 V = normalize(cameraPosition - vW);
          float fr = pow(1. - max(dot(vN, V), 0.), 2.6);
          float day = smoothstep(-0.25, 0.6, dot(vN, uSun));
          vec3 q = vP * .32 + vec3(uT * .02, 0., 0.);
          float land = smoothstep(.52, .6, n3(q) * .65 + n3(q * 2.7) * .35);
          float cloud = smoothstep(.55, .8, n3(q * 1.6 + vec3(0., uT * .03, 0.)) * .7 + n3(q * 5.) * .3);
          vec3 ocean = vec3(.02, .07, .22), ground = vec3(.08, .2, .26);
          vec3 c = mix(ocean, ground, land);
          c = mix(c, vec3(.85, .9, 1.), cloud * .7);
          c *= .15 + day * 1.1;
          c += vec3(.25, .55, 1.) * fr * (0.3 + day * 1.4);
          gl_FragColor = vec4(c, 1.);
        }`,
    }),
  );
  planet.position.copy(planetPos);
  planet.rotation.z = 0.12;
  scene.add(planet);

  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.035, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: { uSun: { value: sun } },
      transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
      vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `uniform vec3 uSun; varying vec3 vN; varying vec3 vW;
        void main(){ vec3 V = normalize(cameraPosition - vW); float rim = pow(max(0., 1. + dot(vN, V) * 1.05), 4.);
          gl_FragColor = vec4(vec3(.35, .65, 1.) * rim * 1.3, 1.); }`,
    }),
  );
  atmo.position.copy(planetPos);
  scene.add(atmo);

  /* flare peeking over the horizon */
  const fc = document.createElement('canvas'); fc.width = fc.height = 256;
  const g = fc.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.12, 'rgba(220,235,255,.8)'); gr.addColorStop(0.4, 'rgba(120,170,255,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  // thin horizontal streak
  g.globalCompositeOperation = 'lighter';
  const st = g.createLinearGradient(0, 0, 256, 0); st.addColorStop(0, 'rgba(255,255,255,0)'); st.addColorStop(.5, 'rgba(230,240,255,.9)'); st.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = st; g.fillRect(0, 126, 256, 4);
  const flareTex = new THREE.CanvasTexture(fc);
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  flare.position.set(0.4, -1.25, -4.5); flare.scale.set(9, 9, 1);
  scene.add(flare);

  /* floating crystal with orbiting code blocks */
  const hero = new THREE.Group();
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshNormalMaterial({ flatShading: true }));
  gem.scale.set(0.95, 1.35, 0.95);
  const shell = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)), new THREE.LineBasicMaterial({ color: '#9fb2ff', transparent: true, opacity: 0.35 }));
  hero.add(gem, shell);
  const blocks = [];
  const blockMat = new THREE.MeshNormalMaterial({ flatShading: true });
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), blockMat);
    b.userData = { a: (i / 7) * Math.PI * 2, r: 2.2 + (i % 3) * 0.35, y: (i % 2 ? 0.4 : -0.3), s: 0.4 + (i % 4) * 0.1 };
    hero.add(b); blocks.push(b);
  }
  hero.position.set(0, 0.55, 0);
  scene.add(hero);

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  window.addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; });

  let active = false, running = false, t = 0, progress = 0;
  const clock = new THREE.Clock();

  function resize() {
    const w = canvas.clientWidth || 600, h = canvas.clientHeight || 400;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1.1 ? 50 : 38;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  function frame() {
    if (!active) { running = false; return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt * (reduced ? 0.25 : 1);
    pointer.sx += (pointer.x - pointer.sx) * 0.05; pointer.sy += (pointer.y - pointer.sy) * 0.05;

    planet.rotation.y = t * 0.03;
    planet.material.uniforms.uT.value = t;
    hero.position.y = 0.55 + Math.sin(t * 0.9) * 0.12 + progress * 0.4;
    gem.rotation.set(Math.sin(t * 0.4) * 0.3, t * 0.5, 0);
    shell.rotation.set(t * 0.12, -t * 0.18, 0);
    blocks.forEach((b) => { const d = b.userData; const a = d.a + t * d.s; b.position.set(Math.cos(a) * d.r, d.y + Math.sin(a * 2) * 0.15, Math.sin(a) * d.r * 0.6); b.rotation.set(t, t * 0.7, 0); });
    flare.material.opacity = 0.85 + Math.sin(t * 1.3) * 0.15;

    camera.position.x = pointer.sx * 0.8;
    camera.position.y = 0.2 - pointer.sy * 0.4 + progress * 0.3;
    camera.lookAt(0, -0.2, 0);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  return {
    update(v) { progress = v; },
    setActive(on) { active = on; if (on && !running) { running = true; clock.getDelta(); requestAnimationFrame(frame); } },
    resize,
  };
}
