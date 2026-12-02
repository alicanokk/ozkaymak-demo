// v4 · Üstten 3D kabin: tavanı kesilmiş gerçek gövde, parlayan koltuklar, koltuğa iniş.
import * as THREE from 'three';
import { KABIN, kz, MODEL, YER, azHareket, getir, disGetir, studyoOrtam, disHazirla, lekeDoku, yumusak, sinir } from './ortak3d.js';

const KES_Y = 1.42;          // kesit yüksekliği: pencere bandının ortası, koltuk başlıklarının üstü
const KES_UST = 3.2;         // kesit kapalı (tam gövde)
const TUR_RENK = { 'tekli': new THREE.Color(0x8fb0ff), 'ikili-cam': new THREE.Color(0xffffff), 'ikili-koridor': new THREE.Color(0x5d7cff) };
const SECILI_RENK = new THREE.Color(0xff3b41);

export function kesitKur({ tuval, kap, isaretKap, ilerleme = () => {}, sec = () => {}, durum = () => {} }) {
  const telefon = matchMedia('(max-width: 1023px)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefon ? 2 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.localClippingEnabled = true;
  renderer.setClearColor(0x000000, 0);

  const sahne = new THREE.Scene();
  sahne.environment = studyoOrtam(renderer, { guc: 1.1 });
  sahne.environmentIntensity = 0.75;
  sahne.add(new THREE.HemisphereLight(0xe6ecff, 0x1a2140, 1.25));
  const anaIsik = new THREE.DirectionalLight(0xffffff, 2.0); anaIsik.position.set(6, 14, 4); sahne.add(anaIsik);
  const kenar = new THREE.DirectionalLight(0x7d96ff, 1.1); kenar.position.set(-8, 5, 14); sahne.add(kenar);

  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 300);
  const kes = new THREE.Plane(new THREE.Vector3(0, -1, 0), azHareket ? KES_Y : KES_UST);

  // ---- Zemin: perspektif ızgara + yumuşak gölge + mavi parıltı ----
  const izgara = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { renk: { value: new THREE.Color(0x6f88ff) }, merkez: { value: new THREE.Vector2(0, 5.7) } },
    vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix*vec4(position,1.); p = w.xz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform vec3 renk; uniform vec2 merkez; varying vec2 p;
      float cizgi(vec2 q, float a){ vec2 g = abs(fract(q/a - .5) - .5) / fwidth(q/a); return 1. - min(min(g.x, g.y), 1.); }
      void main(){ float d = length((p - merkez) * vec2(1., .55));
        float f = smoothstep(16., 3., d);
        float c = cizgi(p, 1.) * .35 + cizgi(p, 5.) * .55;
        gl_FragColor = vec4(renk, c * f * .55); }`,
  }));
  izgara.rotation.x = -Math.PI / 2; izgara.position.y = YER - 0.01;
  sahne.add(izgara);
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 15.5), new THREE.MeshBasicMaterial({ map: lekeDoku('rgba(2,4,14,.85)', 'rgba(2,4,14,0)'), transparent: true, depthWrite: false }));
  golge.rotation.x = -Math.PI / 2; golge.position.set(0, YER, 5.7); sahne.add(golge);
  const parilti = new THREE.Mesh(new THREE.PlaneGeometry(11, 24), new THREE.MeshBasicMaterial({ map: lekeDoku('rgba(80,110,255,.55)', 'rgba(80,110,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  parilti.rotation.x = -Math.PI / 2; parilti.position.set(0, YER - 0.005, 5.7); sahne.add(parilti);

  const otobus = new THREE.Group(); sahne.add(otobus);
  const kabinGrup = new THREE.Group(); kabinGrup.scale.z = KABIN.K; kabinGrup.position.z = KABIN.O; otobus.add(kabinGrup);
  let dis = null;
  const ustParca = [];
  const aynalar = [];
  const koltuk = {};            // no -> { no, sira, taraf, merkez, ust, mats:[], hale, kamera }
  const hazir = {};

  // Koltuk parıltısı: halka + merkez nokta
  const haleDoku = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    let g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.18, 'rgba(255,255,255,.55)'); g.addColorStop(0.45, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 40, 0, Math.PI * 2); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const haleGeo = new THREE.PlaneGeometry(0.78, 0.78); haleGeo.rotateX(-Math.PI / 2);

  hazir.dis = disGetir((o) => ilerleme('dis', o)).then((g) => {
    dis = disHazirla(g.scene, renderer, { kes });
    dis.traverse((o) => { if (/^ayna/.test(o.name)) aynalar.push(o); });
    otobus.add(dis);
    ilerleme('dis', 1);
  });
  hazir.kabin = Promise.all([
    getir(MODEL('kabin.glb'), (o) => ilerleme('kabin', o)),
    fetch(MODEL('yerlesim.json')).then((r) => r.json()),
    fetch(MODEL('kameralar.json')).then((r) => r.json()),
  ]).then(([g, yerlesim, kameralar]) => {
    const k = g.scene;
    kabinGrup.add(k);
    sahne.updateMatrixWorld(true);
    const kameraNo = {}; for (const c of kameralar.kameralar) kameraNo[c.no] = c;
    const bilgi = {}; for (const y of yerlesim.koltuklar) bilgi[y.no] = y;
    k.traverse((o) => {
      if (o.isMesh) for (const mt of [].concat(o.material)) { mt.toneMapped = false; mt.clippingPlanes = [kes]; if (mt.map) { mt.map.anisotropy = renderer.capabilities.getMaxAnisotropy(); mt.map.needsUpdate = true; } }
      if (['tavan', 'raf_sag', 'raf_sol'].includes(o.name)) ustParca.push(o);
      const m = /^koltuk_(\d+)$/.exec(o.name);
      if (!m) return;
      const no = Number(m[1]);
      const kutu = new THREE.Box3().setFromObject(o);
      const merkez = kutu.getCenter(new THREE.Vector3());
      const mats = [];
      o.traverse((p) => {
        if (!p.isMesh) return;
        p.material = [].concat(p.material).map((mt) => { const c = mt.clone(); c.clippingPlanes = [kes]; c.toneMapped = false; c.userData.temel = mt.color.clone(); mats.push(c); return c; });
        if (p.material.length === 1) p.material = p.material[0];
      });
      const y = bilgi[no] || { sira: Math.ceil(no / 3), taraf: ['tekli', 'ikili-koridor', 'ikili-cam'][(no - 1) % 3] };
      const hale = new THREE.Mesh(haleGeo, new THREE.MeshBasicMaterial({ map: haleDoku, color: TUR_RENK[y.taraf] || 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      hale.position.set(merkez.x, kutu.max.y + 0.03, merkez.z);
      hale.renderOrder = 5;
      sahne.add(hale);
      const c = kameraNo[no];
      koltuk[no] = {
        no, sira: y.sira, taraf: y.taraf, merkez, ust: kutu.max.y, mats, hale, parla: 0, vurgu: 0, kirmizi: 0,
        kamera: c ? { pos: new THREE.Vector3(c.pos[0] * 0.9, c.pos[1] + 0.3, kz(c.pos[2]) + 0.1), hedef: new THREE.Vector3(c.hedef[0] * 0.9, c.hedef[1] + 0.1, kz(c.hedef[2])) } : null,
      };
    });
    isaretKur();
    ilerleme('kabin', 1);
    return koltuk;
  });
  hazir.hepsi = Promise.all([hazir.dis, hazir.kabin]).then(() => { renderer.compile(sahne, cam); acilisBaslat(); });

  // ---- Kadraj ----
  const HEDEF = new THREE.Vector3(0, -0.1, 5.7);
  const KOSE = [];
  for (const x of [-1.35, 1.35]) for (const y of [YER, KES_Y + 0.1]) for (const z of [-0.6, 11.95]) KOSE.push(new THREE.Vector3(x, y, z));
  const gor = { az: 0.5, el: 1.0, uzak: 30, sx: 0.8, sy: 0.8, dx: 0, dy: 0, w: 1, h: 1 };
  const _v = new THREE.Vector3(), _y = new THREE.Vector3();
  function yon(az, el, out = _y) { return out.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); }
  function sigdir(az, el) {
    cam.clearViewOffset(); cam.updateProjectionMatrix();
    let lo = 4, hi = 160;
    for (let i = 0; i < 26; i++) {
      const d = (lo + hi) / 2;
      cam.position.copy(HEDEF).addScaledVector(yon(az, el), d); cam.lookAt(HEDEF); cam.updateMatrixWorld();
      let sigar = true;
      for (const k of KOSE) { _v.copy(k).project(cam); if (Math.abs(_v.x) > gor.sx || Math.abs(_v.y) > gor.sy || _v.z > 1) { sigar = false; break; } }
      if (sigar) hi = d; else lo = d;
    }
    return hi;
  }
  function boyutla() {
    const r = kap.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    // güvenli alan: üstte rozet/filtre, altta ipucu; telefonda üst menü panelin üstünde durur
    const ust = telefon ? 130 : 118, alt = telefon ? 58 : 70, yan = telefon ? 10 : 30;
    gor.w = w; gor.h = h;
    gor.sx = (w - yan * 2) / w; gor.sy = (h - ust - alt) / h;
    gor.dx = 0; gor.dy = (ust - alt) / 2;
    const a = w / h;
    gor.az = a > 1.25 ? 1.05 : a > 0.95 ? 0.86 : a > 0.75 ? 0.95 : 0.6;
    gor.el = a > 1.25 ? 0.98 : telefon ? 1.1 : 1.02;
    cam.fov = 30; cam.updateProjectionMatrix();
    gor.uzak = sigdir(gor.az, gor.el);
  }
  const gozlemci = new ResizeObserver(() => { boyutla(); });
  gozlemci.observe(kap);
  boyutla();

  // ---- Durum ----
  const d = { mod: 'yukleniyor', t0: 0, surukAz: 0, surukEl: 0, filtre: 'hepsi', ustunde: null, secili: null, gecis: null, bak: { yaw: 0, pitch: 0 }, calis: true, sonEtkilesim: 0 };
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');

  function genelKamera(az, el, uzak, out = cam) {
    out.position.copy(HEDEF).addScaledVector(yon(az, el), uzak);
    out.up.set(0, 1, 0); out.lookAt(HEDEF);
  }
  function ofsetUygula(k) {
    if (k <= 0.001) { cam.clearViewOffset(); return; }
    cam.setViewOffset(gor.w, gor.h, 0, -gor.dy * k, gor.w, gor.h);
  }
  function acilisBaslat() {
    d.mod = 'acilis'; d.t0 = performance.now();
    durum('acilis');
  }

  // Oturma: kameralar.json göz noktası; iki aşama: koltuğun üstüne in, sonra göz hizasına otur
  function otur(no) {
    const k = koltuk[no]; if (!k || !k.kamera) return;
    if (d.secili && d.secili !== no) koltuk[d.secili].kirmizi = 0;
    d.secili = no; k.kirmizi = 1;
    const p0 = cam.position.clone(), q0 = cam.quaternion.clone();
    const ustu = new THREE.Vector3(k.kamera.pos.x * 0.6, 2.35, k.kamera.pos.z + 1.6);
    const qUst = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(ustu, new THREE.Vector3(k.kamera.pos.x, 0.7, k.kamera.pos.z - 0.6), new THREE.Vector3(0, 1, 0)));
    const yaw0 = Math.atan2(-(k.kamera.hedef.x - k.kamera.pos.x), -(k.kamera.hedef.z - k.kamera.pos.z));
    const camYon = k.taraf === 'tekli' ? 1 : -1;
    d.bak.yaw0 = yaw0; d.bak.yaw = camYon * (k.taraf === 'ikili-koridor' ? 0.12 : 0.26); d.bak.pitch = telefon ? -0.2 : -0.3;
    const q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(d.bak.pitch, yaw0 + d.bak.yaw, 0, 'YXZ'));
    const f0 = cam.fov, f2 = fovDuzelt(68);
    const of0 = cam.view && cam.view.enabled ? 1 : 0;
    d.gecis = { t: 0, sure: azHareket ? 0.01 : 1.9, adim: (t) => {
      ofsetUygula(of0 * (1 - Math.min(1, t * 3)));
      if (t < 0.62) {
        const e = yumusak(t / 0.62);
        cam.position.lerpVectors(p0, ustu, e); cam.quaternion.slerpQuaternions(q0, qUst, e); cam.fov = THREE.MathUtils.lerp(f0, 44, e);
      } else {
        const e = yumusak((t - 0.62) / 0.38);
        cam.position.lerpVectors(ustu, k.kamera.pos, e); cam.quaternion.slerpQuaternions(qUst, q2, e); cam.fov = THREE.MathUtils.lerp(44, f2, e);
      }
      cam.updateProjectionMatrix();
    }, bitti: () => { d.mod = 'oturdu'; durum('oturdu', no); } };
    d.mod = 'gecis';
    sec(no, k);
    durum('iniyor', no);
  }
  function kalk() {
    if (!d.secili) return;
    const k = koltuk[d.secili]; if (k) k.kirmizi = 0;
    const no = d.secili; d.secili = null;
    const p0 = cam.position.clone(), q0 = cam.quaternion.clone(), f0 = cam.fov;
    const hedefKam = new THREE.PerspectiveCamera(); genelKamera(gor.az + d.surukAz, gor.el, gor.uzak, hedefKam);
    const ara = new THREE.Vector3(p0.x * 0.5, 2.6, p0.z + 1.2);
    d.gecis = { t: 0, sure: azHareket ? 0.01 : 1.4, adim: (t) => {
      const e = yumusak(t);
      // önce yukarı süzül, sonra genel görünüme açıl
      const a = Math.min(1, t / 0.35), ea = yumusak(a);
      _v.lerpVectors(p0, ara, ea);
      cam.position.lerpVectors(_v, hedefKam.position, yumusak(Math.max(0, (t - 0.2) / 0.8)));
      cam.quaternion.slerpQuaternions(q0, hedefKam.quaternion, e);
      cam.fov = THREE.MathUtils.lerp(f0, 30, e); cam.updateProjectionMatrix();
      ofsetUygula(yumusak(Math.max(0, (t - 0.5) / 0.5)));
    }, bitti: () => { d.mod = 'genel'; durum('genel', no); } };
    d.mod = 'gecis';
    durum('kalkiyor', no);
  }
  function fovDuzelt(f) {
    const a = cam.aspect; if (a >= 1) return f;
    const yatay = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f) / 2) * 1.25);
    return sinir(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(yatay / 2) / a)), f, 80);
  }

  // ---- İşaretler (erişilebilir düğmeler) ----
  const isaret = {};
  const TARAF = { 'tekli': 'tekli koltuk, cam kenarı', 'ikili-koridor': 'ikili koltuk, koridor', 'ikili-cam': 'ikili koltuk, cam kenarı' };
  function isaretKur() {
    for (const no of Object.keys(koltuk).map(Number).sort((a, b) => a - b)) {
      const k = koltuk[no];
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'isaret t-' + k.taraf; b.textContent = no;
      b.setAttribute('aria-label', `Koltuk ${no}, ${k.sira}. sıra, ${TARAF[k.taraf] || ''}. Koltuğa in.`);
      b.addEventListener('click', () => otur(no));
      b.addEventListener('pointerenter', () => { d.ustunde = no; });
      b.addEventListener('pointerleave', () => { if (d.ustunde === no) d.ustunde = null; });
      b.addEventListener('focus', () => { d.ustunde = no; });
      b.addEventListener('blur', () => { if (d.ustunde === no) d.ustunde = null; });
      isaretKap.appendChild(b); isaret[no] = b;
    }
  }
  const ekran = {};
  function isaretKonumla() {
    const gizle = d.mod !== 'genel';
    isaretKap.classList.toggle('gizli-isaret', gizle);
    if (isaretKap.inert !== gizle) isaretKap.inert = gizle;
    if (gizle) return;
    // koltuk aralığı (piksel): ikili koltuk komşuları arası
    let araPx = 40;
    if (koltuk[2] && koltuk[3]) {
      _v.copy(koltuk[2].merkez).setY(koltuk[2].ust).project(cam); const ax = _v.x, ay = _v.y;
      _v.copy(koltuk[3].merkez).setY(koltuk[3].ust).project(cam);
      araPx = Math.hypot((_v.x - ax) * gor.w / 2, (_v.y - ay) * gor.h / 2);
    }
    isaretKap.classList.toggle('sik', araPx < 30);
    isaretKap.style.setProperty('--boy', sinir(araPx * 0.78, 14, 30).toFixed(1) + 'px');
    for (const no in koltuk) {
      const k = koltuk[no], b = isaret[no]; if (!b) continue;
      _v.copy(k.merkez).setY(k.ust + 0.05).project(cam);
      const x = (_v.x + 1) / 2 * gor.w, y = (1 - _v.y) / 2 * gor.h;
      ekran[no] = { x, y };
      b.style.setProperty('--x', x.toFixed(1) + 'px'); b.style.setProperty('--y', y.toFixed(1) + 'px');
      b.classList.toggle('ustunde', d.ustunde === Number(no));
      b.classList.toggle('soluk', d.filtre !== 'hepsi' && k.taraf !== d.filtre);
    }
  }
  function enYakin(cx, cy, esik) {
    let en = null, ed = esik;
    for (const no in ekran) { const p = ekran[no]; const m = Math.hypot(p.x - cx, p.y - cy); if (m < ed) { ed = m; en = Number(no); } }
    return en;
  }

  // ---- İşaretçi: üzerine gel, dokun, sürükle ----
  let surukle = null;
  tuval.addEventListener('pointerdown', (e) => {
    surukle = { x: e.clientX, y: e.clientY, id: e.pointerId, hareket: 0 };
    d.sonEtkilesim = performance.now();
  });
  tuval.addEventListener('pointermove', (e) => {
    const r = tuval.getBoundingClientRect();
    if (surukle && e.pointerId === surukle.id) {
      const dx = e.clientX - surukle.x, dy = e.clientY - surukle.y;
      surukle.x = e.clientX; surukle.y = e.clientY; surukle.hareket += Math.abs(dx) + Math.abs(dy);
      if (d.mod === 'genel') { d.surukAz = sinir(d.surukAz - dx * 0.006, -0.9, 0.9); if (e.pointerType === 'mouse') d.surukEl = sinir(d.surukEl + dy * 0.004, -0.35, 0.3); }
      else if (d.mod === 'oturdu') { d.bak.yaw = sinir(d.bak.yaw + dx * 0.005, -1.5, 1.5); if (e.pointerType === 'mouse') d.bak.pitch = sinir(d.bak.pitch + dy * 0.004, -0.6, 0.4); }
      d.sonEtkilesim = performance.now();
      return;
    }
    if (e.pointerType === 'mouse' && d.mod === 'genel') {
      const no = enYakin(e.clientX - r.left, e.clientY - r.top, 26);
      d.ustunde = no; tuval.style.cursor = no ? 'pointer' : 'grab';
    }
  });
  const birak = (e) => {
    if (!surukle || e.pointerId !== surukle.id) return;
    const kisa = surukle.hareket < 8;
    surukle = null;
    if (kisa && d.mod === 'genel') {
      const r = tuval.getBoundingClientRect();
      const no = enYakin(e.clientX - r.left, e.clientY - r.top, e.pointerType === 'mouse' ? 26 : 34);
      if (no) otur(no);
    }
  };
  tuval.addEventListener('pointerup', birak);
  tuval.addEventListener('pointercancel', () => { surukle = null; });
  tuval.addEventListener('pointerleave', () => { if (d.mod === 'genel') d.ustunde = null; });

  // ---- Döngü ----
  const saat = new THREE.Clock();
  let zaman = 0;
  function ciz() {
    if (!d.calis) return;
    const dt = Math.min(0.05, saat.getDelta()); zaman += dt;
    const simdi = performance.now();

    if (d.mod === 'yukleniyor') {
      genelKamera(gor.az + 0.55, 0.36, gor.uzak * 1.12); cam.fov = 30; cam.updateProjectionMatrix(); ofsetUygula(1);
    } else if (d.mod === 'acilis') {
      // açılış: alçak çapraz açıdan tavan kesilerek üste yükselir, koltuklar önden arkaya yanar
      const t = azHareket ? 1 : sinir((simdi - d.t0) / 2600, 0, 1);
      const e = yumusak(t);
      genelKamera(gor.az + 0.55 * (1 - e), THREE.MathUtils.lerp(0.36, gor.el, e), gor.uzak * THREE.MathUtils.lerp(1.12, 1, e));
      cam.fov = 30; cam.updateProjectionMatrix(); ofsetUygula(1);
      kes.constant = THREE.MathUtils.lerp(KES_UST, KES_Y, yumusak(sinir((t - 0.18) / 0.62, 0, 1)));
      for (const no in koltuk) { const k = koltuk[no]; k.parla = sinir((t - 0.55) * 3.2 - k.sira * 0.09, 0, 1); }
      if (t >= 1) { d.mod = 'genel'; kes.constant = KES_Y; for (const no in koltuk) koltuk[no].parla = 1; durum('genel'); }
    } else if (d.mod === 'genel') {
      const bos = simdi - d.sonEtkilesim > 2500;
      if (bos && !surukle) { d.surukAz *= 0.985; d.surukEl *= 0.985; }
      const salin = azHareket ? 0 : Math.sin(zaman * 0.22) * 0.07;
      genelKamera(gor.az + d.surukAz + salin, sinir(gor.el + d.surukEl, 0.5, 1.4), gor.uzak);
      cam.fov = 30; cam.updateProjectionMatrix(); ofsetUygula(1);
      kes.constant = KES_Y;
    } else if (d.mod === 'gecis' && d.gecis) {
      const g = d.gecis; g.t = Math.min(1, g.t + dt / g.sure); g.adim(g.t);
      if (g.t >= 1) { d.gecis = null; g.bitti(); }
    } else if (d.mod === 'oturdu' && d.secili) {
      const k = koltuk[d.secili];
      cam.position.copy(k.kamera.pos);
      _e.set(d.bak.pitch, d.bak.yaw0 + d.bak.yaw, 0, 'YXZ'); _q.setFromEuler(_e);
      cam.quaternion.slerp(_q, Math.min(1, dt * 8));
      cam.fov = fovDuzelt(68); cam.updateProjectionMatrix(); cam.clearViewOffset();
    }

    // kamera kabin içindeyse tavan ve gövde: içerden bakınca tavan yerinde, dış gövde gizli
    const c = cam.position;
    const icerde = Math.abs(c.x) < 1.15 && c.y < 1.75 && c.z > 0.4 && c.z < 11.6;
    kes.constant = icerde ? KES_UST : (d.mod === 'acilis' ? kes.constant : KES_Y);
    if (dis) dis.visible = !icerde;
    for (const o of aynalar) o.visible = kes.constant > 2.0;   // kesit aynaların kolunu keser: kesit varken aynalar gizli
    izgara.visible = golge.visible = parilti.visible = !icerde;
    for (const o of ustParca) o.visible = icerde;

    // koltuk parıltısı ve vurgu
    for (const no in koltuk) {
      const k = koltuk[no];
      const filtreDisi = d.filtre !== 'hepsi' && k.taraf !== d.filtre;
      const ustunde = d.ustunde === Number(no) && d.mod === 'genel';
      k.vurgu += ((ustunde ? 1 : 0) - k.vurgu) * Math.min(1, dt * 12);
      const dalga = azHareket ? 0.8 : 0.62 + 0.38 * Math.sin(zaman * 2.2 - k.sira * 0.55);
      const m = k.hale.material;
      m.color.copy(TUR_RENK[k.taraf] || TUR_RENK['ikili-cam']).lerp(SECILI_RENK, k.kirmizi);
      m.opacity = k.parla * (filtreDisi ? 0.06 : Math.min(1, 0.72 * dalga + 0.5 * k.vurgu + 0.5 * k.kirmizi)) * (icerde ? 0 : 1);
      const s = 1 + k.vurgu * 0.35 + (filtreDisi ? -0.2 : 0);
      k.hale.scale.set(s, 1, s);
      for (const mt of k.mats) {
        mt.color.copy(mt.userData.temel);
        if (filtreDisi && !icerde) mt.color.multiplyScalar(0.45);
        if (k.vurgu > 0.01) mt.color.lerp(_renk.setRGB(1.5, 1.55, 1.75), k.vurgu * 0.55);
        if (k.kirmizi > 0 && !icerde) mt.color.lerp(_renk.setRGB(1.6, 0.42, 0.45), 0.6 * k.kirmizi);
      }
    }
    isaretKonumla();
    renderer.render(sahne, cam);
    requestAnimationFrame(ciz);
  }
  const _renk = new THREE.Color();
  requestAnimationFrame(ciz);

  // görünmüyorsa çizme
  const io = new IntersectionObserver((l) => {
    const gorunur = l[0].isIntersecting;
    if (gorunur && !d.calis) { d.calis = true; saat.getDelta(); requestAnimationFrame(ciz); }
    else if (!gorunur) d.calis = false;
  });
  io.observe(kap);

  return {
    hazir, otur, kalk, koltuk,
    filtre(t) { d.filtre = t; },
    get mod() { return d.mod; },
    get secili() { return d.secili; },
  };
}
