// v4 · 3D vitrin: fotoğrafla dokulanmış dış gövde, stüdyo ışığı, sürükleyerek çevirme.
import * as THREE from 'three';
import { MODEL, YER, azHareket, getir, studyoOrtam, disHazirla, lekeDoku, yumusak, sinir } from './ortak3d.js';

const ACI = { on: 0.72, yan: 1.5708, arka: 2.45 };   // kamera açısı (0 = tam ön, artı = kapı tarafı)

export function vitrinKur({ tuval, kap, dugmeler = [] }) {
  const telefon = matchMedia('(max-width: 860px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefon ? 2 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0, 0);

  const sahne = new THREE.Scene();
  sahne.environment = studyoOrtam(renderer, { guc: 1.25 });
  sahne.environmentIntensity = 0.85;
  sahne.add(new THREE.HemisphereLight(0xeef2ff, 0x111830, 1.0));
  const ana = new THREE.DirectionalLight(0xffffff, 2.2); ana.position.set(-8, 12, -6); sahne.add(ana);
  const dolgu = new THREE.DirectionalLight(0xdbe3ff, 1.0); dolgu.position.set(10, 5, 8); sahne.add(dolgu);
  const kenar = new THREE.DirectionalLight(0x6f88ff, 1.4); kenar.position.set(0, 4, 18); sahne.add(kenar);

  // zemin: parlak disk + temas gölgesi
  const disk = new THREE.Mesh(new THREE.CircleGeometry(9, 96), new THREE.MeshBasicMaterial({ map: lekeDoku('rgba(120,145,255,.32)', 'rgba(120,145,255,0)'), transparent: true, depthWrite: false }));
  disk.rotation.x = -Math.PI / 2; disk.position.y = YER - 0.01; sahne.add(disk);
  const halka = new THREE.Mesh(new THREE.RingGeometry(7.0, 7.05, 160), new THREE.MeshBasicMaterial({ color: 0x8fa6ff, transparent: true, opacity: 0.35, depthWrite: false }));
  halka.rotation.x = -Math.PI / 2; halka.position.y = YER - 0.005; sahne.add(halka);
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 14.2), new THREE.MeshBasicMaterial({ map: lekeDoku('rgba(0,0,6,.9)', 'rgba(0,0,6,0)'), transparent: true, depthWrite: false }));
  golge.rotation.x = -Math.PI / 2; golge.position.y = YER; sahne.add(golge);

  const otobus = new THREE.Group(); sahne.add(otobus);
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
  const HEDEF = new THREE.Vector3(0, 0.15, 0);
  const d = { az: ACI.on, hedefAz: null, el: 0.16, uzak: 32, calis: false, surukle: null, son: 0, hazir: false };

  const hazir = getir(MODEL('dis.glb')).then((g) => {
    const dis = disHazirla(g.scene, renderer);
    dis.position.z = -5.7;     // gövde ortası merkeze
    otobus.add(dis);
    renderer.compile(sahne, cam);
    d.hazir = true; kap.classList.add('hazir');
  });

  // gövde köşeleri (merkezlenmiş): her açıda kadraja sığacak uzaklık ikili aramayla bulunur
  const KOSE = [];
  for (const x of [-1.4, 1.4]) for (const y of [YER, 2.15]) for (const z of [-6.3, 6.3]) KOSE.push(new THREE.Vector3(x, y, z));
  const _v = new THREE.Vector3();
  function konumla(az, uzak) {
    cam.position.set(HEDEF.x + Math.sin(az) * Math.cos(d.el) * uzak, HEDEF.y + Math.sin(d.el) * uzak, HEDEF.z - Math.cos(az) * Math.cos(d.el) * uzak);
    cam.lookAt(HEDEF); cam.updateMatrixWorld();
  }
  function boyutla() {
    const r = kap.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix();
    const sx = w < 700 ? 0.92 : 0.7, sy = 0.84;
    let en = 0;
    for (const az of [0.72, 1.5708, 2.45, 0.3]) {
      let lo = 5, hi = 120;
      for (let i = 0; i < 24; i++) {
        const m = (lo + hi) / 2; konumla(az, m);
        let ok = true;
        for (const k of KOSE) { _v.copy(k).project(cam); if (Math.abs(_v.x) > sx || Math.abs(_v.y) > sy) { ok = false; break; } }
        if (ok) hi = m; else lo = m;
      }
      en = Math.max(en, hi);
    }
    d.uzak = en;
  }
  new ResizeObserver(boyutla).observe(kap);
  boyutla();

  // sürükleyerek çevir (yatay); dikey kaydırma sayfaya kalır
  tuval.addEventListener('pointerdown', (e) => { d.surukle = { x: e.clientX, id: e.pointerId }; d.hedefAz = null; d.son = performance.now(); });
  tuval.addEventListener('pointermove', (e) => {
    if (!d.surukle || e.pointerId !== d.surukle.id) return;
    const dx = e.clientX - d.surukle.x; d.surukle.x = e.clientX;
    d.az -= dx * 0.008; d.son = performance.now();
  });
  const birak = () => { d.surukle = null; };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak); tuval.addEventListener('pointerleave', birak);

  for (const b of dugmeler) b.addEventListener('click', () => {
    const hedef = ACI[b.dataset.aci];
    // en kısa yoldan dön
    let fark = ((hedef - d.az) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    d.hedefAz = { bas: d.az, son: d.az + fark, t: 0 };
    d.son = performance.now();
    for (const x of dugmeler) x.setAttribute('aria-pressed', String(x === b));
  });

  const saat = new THREE.Clock();
  function ciz() {
    if (!d.calis) return;
    const dt = Math.min(0.05, saat.getDelta());
    if (d.hedefAz) {
      const h = d.hedefAz; h.t = Math.min(1, h.t + dt / (azHareket ? 0.01 : 1.1));
      d.az = THREE.MathUtils.lerp(h.bas, h.son, yumusak(h.t));
      if (h.t >= 1) d.hedefAz = null;
    } else if (!d.surukle && !azHareket && performance.now() - d.son > 3500) {
      d.az += dt * 0.16;   // kendiliğinden yavaş tur
    }
    konumla(d.az, d.uzak);
    renderer.render(sahne, cam);
    requestAnimationFrame(ciz);
  }
  new IntersectionObserver((l) => {
    const g = l[0].isIntersecting;
    if (g && !d.calis) { d.calis = true; saat.getDelta(); requestAnimationFrame(ciz); }
    else if (!g) d.calis = false;
  }, { rootMargin: '120px' }).observe(kap);

  return { hazir, aci(ad) { const b = dugmeler.find((x) => x.dataset.aci === ad); if (b) b.click(); } };
}
