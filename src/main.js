import './style.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { content } from './content.js';
import { createScene } from './scene.js';
import { createWorld } from './world.js';
import { createDevice } from './device.js';
import { createPortrait } from './portrait.js';

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ───────────── 1. Content ───────────── */
$$('[data-bind]').forEach((el) => { el.textContent = content[el.dataset.bind] ?? ''; });
document.title = `${content.fullName} — ${content.role}`;

const lines = (arr) => arr.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join('');
$('#introTitle').innerHTML = lines(content.headline);
$('#statementTitle').innerHTML = lines(content.statement);
$('#deviceCopy').innerHTML = content.deviceCopy.map((t) => `<p>${t.split(' ').map((w) => `<span class="w"><span>${esc(w)}</span></span>`).join(' ')}</p>`).join('');
$('#allWork').href = (content.socials.find((s) => s.label === 'GitHub') || { url: '#' }).url;
$('#reelLabel').innerHTML = `<span>${esc(content.reelLabel[0])}</span><span class="reel__btn" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span>${esc(content.reelLabel[1])}</span>`;

$('#projects').innerHTML = content.projects.map((p) => `
  <a class="card" href="${esc(p.url || '#')}" style="--c1:${p.colors[0]};--c2:${p.colors[1]}">
    <div class="card__media${p.image ? ' has-img' : ''}">
      <div class="card__art">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.title)} screenshot" loading="lazy" />` : ''}</div>
      <span class="card__glyph" aria-hidden="true">${esc(p.title)}</span>
    </div>
    <span class="caps card__tags">${p.tags.map(esc).join(' • ')}</span>
    <h3 class="card__title"><span class="card__arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>${esc(p.title)}</h3>
  </a>`).join('');
$$('.card__art img').forEach((img) => {
  const fail = () => { img.closest('.card__media').classList.remove('has-img'); img.remove(); };
  if (img.complete && img.naturalWidth === 0) fail(); else img.addEventListener('error', fail);
});
$$('.card').forEach((c) => c.addEventListener('click', (e) => { if (c.getAttribute('href') === '#') e.preventDefault(); }));

// ending: dark world + footer
$('#worldSteps').innerHTML = content.worldSteps.map((t, i) => `<li><span class="caps">${String(i + 1).padStart(2, '0')}</span>${esc(t)}</li>`).join('');
const mailto = (subject, body = '') => `mailto:${content.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
$('#togetherMail').href = mailto('New project');
$('#ctaHello').href = mailto('Hello');
$('#ctaName').innerHTML = content.ctaName.map((w) => `<span class="cw"><span>${esc(w)}</span></span>`).join('');
$('#ctaMeta').innerHTML = content.ctaMeta.map((t, i) => `<li data-cta-row>${i === 0 ? '<i class="flag-in"></i>' : '<i class="spark">✦</i>'}${esc(t)}</li>`).join('');
$('#ctaSlot').innerHTML = `<dt>${esc(content.ctaSlot[0])}</dt>${content.ctaSlot.slice(1).map((t) => `<dd>${esc(t)}</dd>`).join('')}`;
$('#ctaStats').innerHTML = content.stats.slice(0, 3).map((s) => `<div><dt>${esc(s.label.split(' ').pop())}</dt><dd>${[...s.value].map((ch) => `<span>${esc(ch)}</span>`).join('')}</dd></div>`).join('');
$('#ctaSocials').innerHTML = content.socials.filter((s) => ['GitHub', 'LinkedIn', 'X'].includes(s.label)).map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('');
$('#footPlace').innerHTML = `<p>${esc(content.fullName)}<br>${esc(content.role)}<br>${esc(content.location)}</p>`;
$('#footSocials').innerHTML = content.socials.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener"><span data-roll>${esc(s.label)}</span></a></li>`).join('');
$('#footReach').innerHTML = `<p><span class="muted">General enquiries</span><br><a href="mailto:${esc(content.email)}">${esc(content.email)}</a></p>${content.phone ? `<p><span class="muted">Phone</span><br><a href="tel:${esc(content.phone.replace(/\s+/g, ''))}">${esc(content.phone)}</a></p>` : ''}`;
$('#footTitle').innerHTML = content.footTitle.map(esc).join('<br>');
$('#footCopy').textContent = `© ${new Date().getFullYear()} ${content.fullName}`;
$('#footMade').textContent = 'Designed and built by me, with React know-how and too much coffee';
$('#footForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const from = $('#footEmail').value.trim();
  window.location.href = mailto('New project enquiry', `Hi ${content.name},\n\nI'd like to talk about a project.\n\nReply to: ${from}`);
  $('#footNote').textContent = 'Your mail app should open now. If not, write to ' + content.email;
});

$$('[data-reveal]').forEach((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');
});
$$('[data-roll]').forEach((el) => {
  const t = el.textContent.trim();
  el.innerHTML = `<span class="roll" data-text="${esc(t)}">${esc(t)}</span>`;
});

/* ───────────── 1b. Landing ───────────── */
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z"/></svg>';
$('#heroTitle').innerHTML = `<span class="line"><span>${esc(content.heroTitle[0])}</span></span><span class="line"><span><em>${esc(content.heroTitle[1])}</em></span></span>`;
const [nL, nR] = content.heroNotes;
$('#noteL').innerHTML = `<div class="note__wave" aria-hidden="true">${[9, 16, 22, 12, 18, 8, 14].map((h, i) => `<i style="height:${h}px;animation-delay:${-i * 0.17}s"></i>`).join('')}</div><b>${esc(nL.title)}</b><span>${esc(nL.text)}</span>`;
$('#noteR').innerHTML = `<div class="note__chips" aria-hidden="true">${content.projects.slice(0, 3).map((p) => `<i style="background:${p.colors[0]}">${esc(p.title[0])}</i>`).join('')}<i>+</i></div><b>${esc(nR.title)}</b><span>${esc(nR.text)}</span>`;
$('#badge').innerHTML = `<svg viewBox="0 0 100 100"><defs><path id="badgeCircle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"/></defs><text><textPath href="#badgeCircle">${esc(content.heroBadge.repeat(2).slice(0, 62))}</textPath></text></svg>${STAR}`;
const proj = content.stats.find((s) => /project/i.test(s.label));
$('#heroProof').innerHTML = `<div class="note__chips" aria-hidden="true">${content.projects.map((p) => `<i style="background:${p.colors[0]}">${esc(p.title[0])}</i>`).join('')}<i>+</i></div><p><b>${esc(proj ? proj.value : '')} projects</b> designed, built and shipped.</p>`;
$('#heroCorner').innerHTML = `${STAR}<p>${content.heroCorner.map(esc).join('<br>')}</p>`;
$('#portrait').classList.toggle('has-photo', !!content.portrait);
$('#portrait').innerHTML = content.portrait
  ? `<img src="${esc(content.portrait)}" alt="Portrait of ${esc(content.fullName)}" />`
  : `<svg viewBox="0 0 500 600" role="img" aria-label="Portrait placeholder">
      <defs>
        <linearGradient id="pg" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="#cfcdc7"/><stop offset="1" stop-color="#6f6c68"/></linearGradient>
        <radialGradient id="ph" cx="0.38" cy="0.3" r="0.6"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      </defs>
      <path fill="url(#pg)" d="M250 92C300 92 332 132 332 192C332 242 314 280 291 300L293 344C362 358 442 390 472 440C492 476 500 530 500 600H0C0 530 8 476 28 440C58 390 138 358 207 344L209 300C186 280 168 242 168 192C168 132 200 92 250 92Z"/>
      <ellipse cx="232" cy="180" rx="70" ry="92" fill="url(#ph)"/><ellipse cx="250" cy="520" rx="210" ry="90" fill="url(#ph)" opacity=".5"/>
    </svg>`;
$('#orbit').innerHTML = content.orbit.map((o) => `
  <div class="gcard" style="${o.art ? `--c1:${o.art[0]};--c2:${o.art[1]}` : ''}">
    ${o.art ? '<div class="gcard__art"></div>' : ''}
    <div class="gcard__top">${o.art ? '' : `<i class="gcard__icon" aria-hidden="true">${esc(o.title[0])}</i>`}<b>${esc(o.title)}</b></div>
    <span>${esc(o.text)}</span>
  </div>`).join('');

// cards circle the portrait on a tilted ring; the ones behind slip under the photo
const orbit = { angle: 0, speed: 0.16, boost: 0, spin: 0, rf: 1, alpha: 1, on: true };
const gcards = $$('.gcard');
function layoutOrbit() {
  const stage = $('#heroStage');
  const W = stage.clientWidth, H = stage.clientHeight;
  const R = Math.min(W * 0.4, 420) * orbit.rf, cy = H * (W < 600 ? 0.5 : 0.46);
  const n = gcards.length;
  gcards.forEach((c, i) => {
    let th = orbit.angle + (i / n) * Math.PI * 2;
    th = Math.atan2(Math.sin(th), Math.cos(th));
    const x = Math.sin(th) * R, zf = Math.cos(th), z = zf * R * 0.9;
    const y = cy - H / 2 - zf * R * 0.13 + x * -0.1;
    const face = Math.abs(th) < Math.PI / 2 ? th : th - Math.sign(th) * Math.PI;
    c.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(face * 0.85).toFixed(3)}rad) rotateZ(-6deg)`;
    c.style.zIndex = zf > 0 ? 3 : 1;
    c.style.opacity = ((0.45 + 0.55 * (zf + 1) / 2) * orbit.alpha).toFixed(3);
  });
}
gsap.ticker.add((t, dms) => {
  if (!orbit.on) return;
  const dt = Math.min(dms / 1000, 0.05);
  orbit.boost += (0 - orbit.boost) * 0.04;
  orbit.angle -= (orbit.speed + orbit.boost + orbit.spin) * dt * (reduced ? 0 : 1);
  layoutOrbit();
});
ScrollTrigger.create({ trigger: '#hero', start: 'top bottom', end: 'bottom top', onToggle: (s) => { orbit.on = s.isActive; } });

// thin curved lines from the notes to the ring, plus the ring itself
function drawHeroLines() {
  const svg = $('#heroLines'), hero = $('#hero').getBoundingClientRect(), st = $('#heroStage').getBoundingClientRect();
  if (window.innerWidth <= 980) { svg.innerHTML = ''; return; }
  const L = $('#noteL').getBoundingClientRect(), Rr = $('#noteR').getBoundingClientRect();
  const R = Math.min(st.width * 0.4, 420), cx = st.left + st.width / 2 - hero.left, cy = st.top - hero.top + st.height * 0.46;
  const lx = L.left + L.width / 2 - hero.left, ly = L.bottom - hero.top, rx = Rr.left - hero.left, ry = Rr.top + Rr.height * 0.5 - hero.top;
  const ax = cx - R, ay = cy + 10, bx = cx + R, by = cy - 22;
  svg.setAttribute('viewBox', `0 0 ${hero.width} ${hero.height}`);
  svg.innerHTML = `
    <ellipse cx="${cx}" cy="${cy}" rx="${R * 1.02}" ry="${R * 0.17}" transform="rotate(-6 ${cx} ${cy})" stroke-dasharray="3 6"/>
    <path d="M${lx},${ly} C${lx},${ly + 120} ${ax - 160},${ay + 30} ${ax},${ay}"/>
    <path d="M${rx},${ry} C${rx - 120},${ry} ${bx + 120},${by - 60} ${bx},${by}"/>
    <circle cx="${ax}" cy="${ay}" r="3.5"/><circle cx="${bx}" cy="${by}" r="3.5"/>`;
  $$('path', svg).forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = heroLinesShown ? 0 : l; });
}
let heroLinesShown = false;
window.addEventListener('resize', drawHeroLines);
drawHeroLines();

// pointer: the stage leans a little toward the cursor
if (finePointer && !reduced) {
  const rx = gsap.quickTo('#heroStage', 'rotationY', { duration: 1.2, ease: 'power3.out' });
  const ry = gsap.quickTo('#heroStage', 'rotationX', { duration: 1.2, ease: 'power3.out' });
  gsap.set('#heroStage', { transformPerspective: 1600 });
  window.addEventListener('pointermove', (e) => { rx((e.clientX / window.innerWidth - 0.5) * 8); ry((e.clientY / window.innerHeight - 0.5) * -4); });
}

function heroIn() {
  const tl = gsap.timeline();
  tl.from($$('#heroTitle .line > span'), { yPercent: 110, duration: 1.5, stagger: 0.12, ease: 'expo.out' }, 0)
    .from(['#heroText', '.hero__ctas'], { y: 30, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out' }, 0.25)
    .from('#portrait', { y: 80, opacity: 0, duration: 1.8, ease: 'expo.out' }, 0.2)
    .fromTo(orbit, { spin: 6 }, { spin: 0, duration: 2.6, ease: 'expo.out' }, 0.2)
    .fromTo(orbit, { rf: 0.45, alpha: 0 }, { rf: 1, alpha: 1, duration: 1.8, ease: 'expo.out' }, 0.3)
    .from(['#noteL', '#noteR', '#badge'], { y: 40, scale: 0.92, opacity: 0, duration: 1.3, stagger: 0.12, ease: 'expo.out' }, 0.6)
    .from(['#heroProof', '#heroCorner'], { y: 20, opacity: 0, duration: 1, stagger: 0.1, ease: 'expo.out' }, 0.9)
    .add(() => { heroLinesShown = true; gsap.to('#heroLines path', { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }); gsap.from('#heroLines ellipse, #heroLines circle', { opacity: 0, duration: 1 }); }, 1.0);
  return tl;
}

/* ───────────── 2. Smooth scroll (heavy, inertial) ───────────── */
const lenis = reduced ? null : new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true });
let scene = null;
if (lenis) {
  lenis.on('scroll', (e) => { ScrollTrigger.update(); if (scene) scene.state.velocity = e.velocity; });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
const scrollToHash = (hash) => {
  const target = hash === '#top' ? 0 : $(hash);
  if (target === null) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.8, offset: hash === '#top' ? 0 : -20, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else if (target === 0) window.scrollTo(0, 0); else target.scrollIntoView();
};

/* ───────────── 3. WebGL ───────────── */
try {
  scene = createScene($('#gl'), { reducedMotion: reduced, media: content.panelMedia });
  scene.state.mediaA = $('#introMedia');
  scene.state.mediaB = $('#reelFrame');
  // Ribbon route, anchored to page elements: [selector, x as share of screen width, y as share of element height, depth]
  const route = [
    ['#introTitle', -0.1, -0.05, 0],
    ['#introTitle', 0.1, 0.35, 0],
    ['#introTitle', 0.24, 0.95, 0],
    ['#introMedia', 0.28, -0.1, -1],
    ['#introMedia', 0.3, 0.4, -1.2],
    ['#introMedia', 0.12, 1.08, -1.2],
    ['#introMedia', 0.0, 0.5, -1],
    ['#introMedia', 0.12, -0.12, 0.2],
    ['#introMedia', 0.42, -0.2, 0.2],
    ['#introMedia', 0.6, 0.05, 0],
    ['#introMedia', 0.72, 0.6, 0],
    ['#introMedia', 0.84, 0.72, 0],
    ['#introMedia', 0.95, 0.85, 0],
    ['#reelFrame', 0.99, -0.3, 0],
    ['#reelFrame', 0.9, 0.3, -1.6],
    ['#reelFrame', 0.4, 0.8, -1.6],
    ['#reelFrame', -0.12, 1.15, 0],
    ['#work', 0.1, 0.04, 0.3],
    ['#work', 0.7, -0.02, 0],
    ['#work', 1.12, 0.1, 0],
    ['#work', 1.2, 0.7, 0],
    ['#moreWork', 1.14, -0.4, 0],
    ['#moreWork', 0.8, 0.5, 0],
    ['#statement', 0.46, 0.06, 0],
    ['#statement', 0.2, 0.3, 0],
    ['#statement', 0.22, 0.66, 0],
    ['#statement', 0.46, 0.8, 0],
    ['#statement', 0.64, 0.52, 0],
    ['#statement', 0.66, 0.16, 0],
    ['#statement', 0.8, 0.22, 0],
    ['#statement', 0.86, 0.72, 0],
    ['#statement', 1.14, 1.05, 0],
  ];
  scene.setAnchors(() => {
    const vw = window.innerWidth;
    scene.state.tintY = $('#moreWork').getBoundingClientRect().top + window.scrollY;
    return route.map(([sel, fx, fy, z]) => {
      const r = $(sel).getBoundingClientRect();
      return { x: fx * vw, y: r.top + window.scrollY + fy * r.height, z };
    });
  });
  scene.start();
  window.addEventListener('load', () => scene.rebuild());
  ScrollTrigger.addEventListener('refresh', () => scene.rebuild());
} catch (err) {
  console.warn('WebGL unavailable', err);
  scene = null;
  document.documentElement.classList.add('no-webgl');
  $('#gl').style.display = 'none';
}

/* ───────────── 4. Menu ───────────── */
const menu = $('#menu'), panel = $('.menu__panel'), menuBtn = $('#menuBtn');
let menuOpen = false;
function setMenu(open) {
  menuOpen = open;
  document.documentElement.classList.toggle('menu-open', open);
  menu.classList.toggle('is-open', open);
  menu.setAttribute('aria-hidden', String(!open));
  menuBtn.setAttribute('aria-expanded', String(open));
  $('#menuLabel').textContent = open ? 'Close' : 'Menu';
  if (open) {
    gsap.fromTo(panel, { autoAlpha: 0, y: -16, scale: 0.97, transformOrigin: 'top right' }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'expo.out' });
    gsap.fromTo($$('.menu__links a'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: 'expo.out', delay: 0.05 });
  } else {
    gsap.to(panel, { autoAlpha: 0, y: -10, duration: 0.35, ease: 'power2.in' });
  }
}
menuBtn.addEventListener('click', () => setMenu(!menuOpen));
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });
document.addEventListener('click', (e) => { if (menuOpen && !e.target.closest('.menu__panel, #menuBtn')) setMenu(false); });
$$('[data-link]').forEach((a) => a.addEventListener('click', (e) => {
  const hash = a.getAttribute('href');
  if (!hash?.startsWith('#')) return;
  e.preventDefault();
  if (menuOpen) setMenu(false);
  scrollToHash(hash);
}));
$('#themeDot').addEventListener('click', () => scrollToHash('#top'));

/* ───────────── 5. Magnetic pills ───────────── */
if (finePointer && !reduced) {
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.6, ease: 'power3.out' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' }));
  });
}

/* ───────────── 6. Dark world ───────────── */
let portrait = null;
try { portrait = createPortrait($('#ctaGl'), content.portrait, { reduced }); } catch (err) { console.warn('portrait scene unavailable', err); }
let device = null;
try { device = createDevice($('#deviceGl'), { reduced }); } catch (err) { console.warn('device scene unavailable', err); }
let world = null;
try { world = createWorld($('#worldGl'), { reduced }); } catch (err) { console.warn('world scene unavailable', err); document.documentElement.classList.add('no-world'); }
$('#toTop').addEventListener('click', () => scrollToHash('#top'));

/* ───────────── 7. Scroll choreography ───────────── */
function scrollAnimations() {
  if (scene) {
    // the small card stretches and bends into the wide panel: a timed move,
    // started by scroll and played backwards when you scroll back up
    const toWide = () => { gsap.to(scene.state, { morph: 1, duration: 1.25, ease: 'power2.inOut', overwrite: true }); gsap.to('#reelLabel', { opacity: 1, scale: 1, duration: 0.9, delay: 0.45, ease: 'expo.out', overwrite: true }); };
    const toCard = () => { gsap.to(scene.state, { morph: 0, duration: 1.1, ease: 'power2.inOut', overwrite: true }); gsap.to('#reelLabel', { opacity: 0.25, scale: 0.96, duration: 0.5, overwrite: true }); };
    ScrollTrigger.create({ trigger: '#reelFrame', start: 'top 82%', onEnter: toWide, onLeaveBack: toCard });
  }
  if (!scene) gsap.set('#reelLabel', { opacity: 1 }); else gsap.set('#reelLabel', { opacity: 0.25, scale: 0.96 });
  gsap.from('.intro__copy > *', { y: 40, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.intro__copy', start: 'top 90%' } });

  $$('[data-reveal]').forEach((el) => gsap.from($$('.w > span', el), { yPercent: 110, duration: 1.3, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
  $$('.head__blurb').forEach((el) => gsap.from(el, { y: 20, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));

  // cards arrive tilted back in perspective (top edge pinched, a slight roll) and
  // straighten out as they rise; the picture comes into focus at the same time
  $$('.card').forEach((card, i) => {
    const media = $('.card__media', card), art = $('.card__art', card), side = i % 2 ? 1 : -1;
    const st = { trigger: card, start: 'top bottom', end: 'top 45%', scrub: 0.8 };
    gsap.fromTo(media, { rotationX: 26, rotationZ: 2.2 * side, scale: 0.86, yPercent: 16, transformPerspective: 1100, transformOrigin: '50% 100%' },
      { rotationX: 0, rotationZ: 0, scale: 1, yPercent: 0, ease: 'none', scrollTrigger: st });
    gsap.fromTo(art, { filter: 'blur(14px)', scale: 1.25 }, { filter: 'blur(0px)', scale: 1.06, ease: 'none', scrollTrigger: { ...st, end: 'top 50%' } });
    gsap.from([$('.card__tags', card), $('.card__title', card)], { y: 30, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 70%' } });
  });
  gsap.from('#allWork', { y: 30, scale: 0.9, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#moreWork', start: 'top 92%' } });

  // statement: lines rise out of their masks, then drift apart slightly while scrolling
  $$('#statementTitle .line > span').forEach((el, i) => {
    gsap.from(el, { yPercent: 110, duration: 1.5, delay: i * 0.1, ease: 'expo.out', scrollTrigger: { trigger: '#statementTitle', start: 'top 80%' } });
    gsap.fromTo(el.parentNode, { xPercent: (i - 1) * 4 }, { xPercent: (i - 1) * -4, ease: 'none', scrollTrigger: { trigger: '#statement', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // landing: content drifts up and out, the ring spins with the scroll
  gsap.to('.hero__head', { yPercent: -35, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom 20%', scrub: true } });
  gsap.to('#noteL', { y: -160, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#noteR', { y: -90, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#heroLines', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '40% top', scrub: true } });
  gsap.to('#heroStage', { y: -60, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  if (lenis) lenis.on('scroll', (e) => { orbit.boost = Math.min(2.5, orbit.boost + Math.abs(e.velocity) * 0.004); });

  gsap.from($$('#introTitle .line > span'), { yPercent: 105, duration: 1.5, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '#introTitle', start: 'top 85%' } });
  // world: the tablet tilts up as the section arrives, then (pinned) grows into the
  // whole screen; its live scene hands over to the fly-through, captions light up per
  // stage, and the closing message pops in with stickers
  const steps = $$('#worldSteps li');
  const words = $$('#deviceCopy .w > span');
  const scr = $('#worldScreen'), stage = $('#worldStage'), slot = $('#worldSlot'), copy = $('#deviceCopy'), devCanvas = $('#deviceGl');
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => v * v * (3 - 2 * v);
  let arrive = 0, prog = 0, devOn = false, worldOn = false, dark = false;
  const pad0 = () => (innerWidth < 700 ? 9 : Math.min(24, Math.max(12, innerWidth * 0.016)));
  function layoutWorld() {
    const vw = innerWidth, vh = $('#worldSticky').clientHeight;
    const r = slot.getBoundingClientRect(), sr = $('#worldSticky').getBoundingClientRect();
    const e = ease(clamp01((prog - 0.03) / 0.11));            // tablet → full screen
    const x = (r.left - sr.left) * (1 - e), y = (r.top - sr.top) * (1 - e);
    const w = r.width + (vw - r.width) * e, hh = r.height + (vh - r.height) * e;
    const pad = pad0() * (1 - e);
    const rad = (innerWidth < 700 ? 26 : Math.min(40, innerWidth * 0.026)) * (1 - e);
    const tilt = 1 - ease(arrive);
    scr.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px;padding:${pad}px;border-radius:${rad}px;` +
      `transform:translateY(${(tilt * 110).toFixed(1)}px) rotateX(${(tilt * 34).toFixed(2)}deg) rotateZ(${(tilt * -4).toFixed(2)}deg) rotateY(${(Math.sin(e * Math.PI) * -7).toFixed(2)}deg) scale(${(1 - tilt * 0.12).toFixed(3)});` +
      `box-shadow:${e > 0.98 ? 'none' : ''}`;
    const iw = w - pad * 2, ih = hh - pad * 2;
    $('#worldView').style.borderRadius = `${Math.max(0, rad - pad * 0.6)}px`;
    stage.style.transform = `translate(-50%,-50%) scale(${Math.max(iw / vw, ih / vh).toFixed(4)})`;
    copy.style.opacity = (1 - clamp01(e * 2.2)).toFixed(3);
    copy.style.transform = `translateX(${(e * 120).toFixed(1)}px)`;
    const fade = clamp01((e - 0.55) / 0.4);
    devCanvas.style.opacity = (1 - fade).toFixed(3);
    const lit = clamp01((arrive - 0.3) / 0.62 + prog * 40) * words.length;
    words.forEach((el, i) => { el.style.opacity = (0.14 + 0.86 * clamp01(lit - i)).toFixed(3); });
    // scenes only render while they can be seen
    const wantDev = arrive > 0 && fade < 1, wantWorld = fade > 0 || prog > 0.12;
    if (device && wantDev !== devOn) { devOn = wantDev; device.setActive(wantDev); }
    if (world && wantWorld !== worldOn) { worldOn = wantWorld; world.setActive(wantWorld); }
    device?.update(arrive * 0.5 + e * 0.5);
    const q = clamp01((prog - 0.12) / 0.88);
    world?.update(q);
    const d = e > 0.9;
    if (d !== dark) { dark = d; $('#nav').classList.toggle('on-dark', d); }
    steps.forEach((li, i) => {
      const c = 0.26 + i * 0.2, dd = Math.abs(q - c);
      li.style.opacity = Math.max(0, 1 - dd / 0.08).toFixed(3);
      li.style.transform = `translateY(${((q - c) * -260).toFixed(1)}px)`;
    });
    $('#worldHint').style.opacity = (q > 0.88 ? 1 : 0).toString();
  }
  ScrollTrigger.create({ trigger: '#world', start: 'top bottom', end: 'top top', onUpdate: (st) => { arrive = st.progress; layoutWorld(); }, onLeave: () => { arrive = 1; layoutWorld(); }, onLeaveBack: () => { arrive = 0; layoutWorld(); if (device) { devOn = false; device.setActive(false); } } });
  ScrollTrigger.create({ trigger: '#world', start: 'top top', end: 'bottom bottom', onUpdate: (st) => { prog = st.progress; layoutWorld(); }, onLeave: () => { if (world) { worldOn = false; world.setActive(false); } }, onEnterBack: () => layoutWorld() });
  ScrollTrigger.create({ trigger: '#together', start: 'top 70px', end: 'bottom top', onEnter: () => { dark = false; $('#nav').classList.remove('on-dark'); }, onLeaveBack: () => { layoutWorld(); } });

  // contact: slides up over the world, which recedes underneath (scale + shade);
  // the portrait's code layer burns off as it lands, then follows the cursor
  gsap.fromTo('#worldSticky', { scale: 1 }, { scale: 0.9, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '#together', start: 'top bottom', end: 'top top', scrub: true } });
  gsap.fromTo('#worldShade', { opacity: 0 }, { opacity: 0.55, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '#together', start: 'top bottom', end: 'top top', scrub: true } });
  if (portrait) ScrollTrigger.create({ trigger: '#together', start: 'top bottom', end: 'bottom top', onToggle: (s) => portrait.setActive(s.isActive) });
  gsap.set($$('#ctaName .cw > span'), { yPercent: 110 });
  gsap.set(['#together [data-cta]', '#together [data-cta-row]'], { opacity: 0, y: 18 });
  gsap.set($$('#ctaStats dd span'), { yPercent: 100, opacity: 0 });
  ScrollTrigger.create({ trigger: '#together', start: 'top 35%', once: true, onEnter: () => {
    portrait?.play();
    gsap.to('#together .cta__tag', { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
    gsap.to($$('#ctaName .cw > span'), { yPercent: 0, duration: 1.2, stagger: 0.11, delay: 0.18, ease: 'expo.out' });
    gsap.to('#together [data-cta-row]', { opacity: 1, y: 0, duration: 0.9, stagger: 0.13, delay: 0.44, ease: 'expo.out' });
    gsap.to('#together .cta__panels', { opacity: 1, y: 0, duration: 1.1, delay: 0.9, ease: 'expo.out' });
    gsap.to($$('#ctaStats dd span'), { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.03, delay: 1.1, ease: 'expo.out' });
    gsap.to('#together .cta__foot', { opacity: 1, y: 0, duration: 1.1, delay: 1.5, ease: 'expo.out' });
  } });
  window.addEventListener('resize', () => { world?.resize(); device?.resize(); layoutWorld(); });
  layoutWorld();

  // footer: columns rise in, the dark strip below slides up
  gsap.from('.foot__grid > *', { y: 40, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '#contact', start: 'top 85%' } });
  gsap.from('.foot__bar > *', { y: 20, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.foot__bar', start: 'top 98%' } });
  gsap.from('.next > *', { y: 50, opacity: 0, duration: 1.3, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '#nextStrip', start: 'top 95%' } });
}

/* ───────────── 8. Loader → intro ───────────── */
function intro() {
  document.body.classList.remove('is-loading');
  lenis?.start();
  scrollAnimations();
  ScrollTrigger.refresh();
  const tl = gsap.timeline();
  tl.to('#loader', { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' })
    .set('#loader', { display: 'none' })
    .add(heroIn(), 0.5)
    .from(['.nav__logo', '.nav__actions'], { y: -16, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.7);
  if (scene) tl.to(scene.state, { intro: 1, duration: 2.2, ease: 'expo.out' }, 0.6);
}

if (reduced) {
  $('#loader').style.display = 'none';
  if (scene) scene.state.intro = 1;
  heroLinesShown = true; drawHeroLines();
  scrollAnimations();
} else {
  document.body.classList.add('is-loading');
  const counter = { v: 0 };
  const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]);
  gsap.to(counter, {
    v: 100, duration: 1.6, ease: 'power2.inOut',
    onUpdate: () => { $('#loaderCount').textContent = Math.round(counter.v); },
    onComplete: () => fontsReady.then(intro),
  });
}
