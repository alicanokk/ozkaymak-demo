// Özkaymak premium: 3D sahne (gece yolu + otobüs + kabin).
// Koordinat (kabin modeliyle aynı): Y yukarı, kabin zemini y=0, yer y=-1.3; ön cam z=0, arka z=12.25;
// x<0 sol (tekli), x>0 sağ (kapı tarafı). Otobüs -z yönüne gider; yol +z yönüne akar.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';

const YER = -1.6;
// Kabin modeli tahmini ölçülerle 12,25 m çizilmişti; gerçek dış gövde (fotoğraftan tersine mühendislik, üretici ölçüsü 12,295 m)
// ön çıkıntıyla birlikte daha kısa. Kabin boyuna 0,935 ile ölçeklenir ve 0,30 m geri alınır: z' = O + K*z
export const KABIN = { K: 0.935, O: 0.30 };
const ON_UC = -0.45;   // dış gövdenin ön ucu (three z)
const telefon = matchMedia('(max-width: 860px)').matches || matchMedia('(pointer: coarse)').matches;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function sahneKur({ tuval, ilerleme }) {
  const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefon ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const sahne = new THREE.Scene();
  const GECE = new THREE.Color(0x070b18);
  sahne.background = GECE;
  sahne.fog = new THREE.Fog(0x070b18, 30, 150);

  const cam = new THREE.PerspectiveCamera(36, 1, 0.05, 400);

  // ---- Ortam yansıması: gece gökyüzü + uzak sokak lambası şeritleri (gövde ve camlarda yansır) ----
  {
    const es = new THREE.Scene();
    es.background = new THREE.Color(0x06070b);
    const isikMat = new THREE.MeshBasicMaterial({ color: 0xffd9b0 });
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.15, 6), isikMat);
      m.position.set(i % 2 ? 6 : -6, 5, -15 + i * 6); es.add(m);
    }
    const ufuk = new THREE.Mesh(new THREE.BoxGeometry(60, 1.5, 60), new THREE.MeshBasicMaterial({ color: 0x1a1d26, side: THREE.BackSide }));
    ufuk.position.y = 0.2; es.add(ufuk);
    const pm = new THREE.PMREMGenerator(renderer);
    sahne.environment = pm.fromScene(es, 0.03).texture;
    sahne.environmentIntensity = 0.45;
  }

  // ---- Işık ----
  sahne.add(new THREE.HemisphereLight(0x8d97ad, 0x050507, 0.22));
  const ay = new THREE.DirectionalLight(0xc8d4ff, 0.38);
  ay.position.set(-30, 40, -20);
  sahne.add(ay);
  const dolgu = new THREE.DirectionalLight(0x4a64d0, 0.35);   // Özkaymak mavisi kenar ışığı
  dolgu.position.set(30, 6, 30);
  sahne.add(dolgu);
  const govdeIsik = new THREE.DirectionalLight(0xfff1e0, 0.75);   // kamera tarafından yumuşak dolgu: beyaz gövde griye dönmesin
  govdeIsik.position.set(25, 8, -20);
  sahne.add(govdeIsik);

  // ---- Gökyüzü: degrade küre + yıldızlar ----
  const gok = new THREE.Mesh(
    new THREE.SphereGeometry(300, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { ust: { value: new THREE.Color(0x03050c) }, ufuk: { value: new THREE.Color(0x1a2550) } },
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform vec3 ust; uniform vec3 ufuk; varying vec3 p; void main(){ float h = clamp(p.y*2.2+0.05,0.,1.); gl_FragColor = vec4(mix(ufuk, ust, pow(h,.6)),1.); }',
    }));
  sahne.add(gok);
  {
    const n = 900, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, e = 0.08 + Math.random() * 1.3;
      pos.set([Math.cos(a) * Math.cos(e) * 280, Math.sin(e) * 280, Math.sin(a) * Math.cos(e) * 280], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sahne.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xc8d4ff, size: 1.1, sizeAttenuation: false, fog: false, transparent: true, opacity: .75 })));
  }

  // ---- Uzak tepeler (siluet) ----
  {
    const g = new THREE.BufferGeometry(), v = [];
    const N = 120;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2, a1 = ((i + 1) / N) * Math.PI * 2;
      const h0 = 6 + 9 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)), h1 = 6 + 9 * Math.abs(Math.sin((i + 1) * 0.37) * Math.cos((i + 1) * 0.11));
      const r = 220;
      const p = (a, h) => [Math.cos(a) * r, YER + h, Math.sin(a) * r];
      v.push(...p(a0, -2), ...p(a1, -2), ...p(a1, h1), ...p(a0, -2), ...p(a1, h1), ...p(a0, h0));
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    sahne.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x0a1022, side: THREE.DoubleSide, fog: false })));
  }

  // ---- Yol ----
  const yolGrup = new THREE.Group();
  sahne.add(yolGrup);
  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x07090f, roughness: 1 }));
  zemin.rotation.x = -Math.PI / 2; zemin.position.y = YER - 0.02;
  sahne.add(zemin);
  const asfalt = new THREE.Mesh(new THREE.PlaneGeometry(12, 600), new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: .82, metalness: 0 }));
  asfalt.rotation.x = -Math.PI / 2; asfalt.position.set(-1.6, YER - 0.005, 0);
  sahne.add(asfalt);
  // kenar çizgileri (sabit, sürekli)
  for (const x of [-7.3, 4.1]) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 600), new THREE.MeshBasicMaterial({ color: 0xd8dbe2 }));
    c.rotation.x = -Math.PI / 2; c.position.set(x, YER, 0); sahne.add(c);
  }
  // kesik şerit çizgileri (akan)
  const SERIT_ARALIK = 12, SERIT_N = 40;
  const seritGeo = new THREE.PlaneGeometry(0.14, 4.5); seritGeo.rotateX(-Math.PI / 2);
  const serit = new THREE.InstancedMesh(seritGeo, new THREE.MeshBasicMaterial({ color: 0xe9e6dc }), SERIT_N);
  sahne.add(serit);
  // sokak lambaları (akan): direk + baş + yerde ışık halkası
  const LAMBA_ARALIK = 36, LAMBA_N = 12;
  const lambalar = [];
  const direkMat = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: .6, metalness: .5 });
  const basMat = new THREE.MeshBasicMaterial({ color: 0xffd6a0 });
  const halkaTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,200,140,.55)'); g.addColorStop(1, 'rgba(255,200,140,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const halkaMat = new THREE.MeshBasicMaterial({ map: halkaTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const parlamaMat = new THREE.SpriteMaterial({ map: halkaTex, color: 0xffd6a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < LAMBA_N * 2; i++) {
    const g = new THREE.Group();
    const x = 6.2;
    const direk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 8, 8), direkMat);
    direk.position.set(x, YER + 4, 0);
    const kol = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.08), direkMat);
    kol.position.set(x - 1.1, YER + 8, 0);
    const bas = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.28), basMat);
    bas.position.set(x - 2.1, YER + 7.93, 0);
    const parla = new THREE.Sprite(parlamaMat); parla.scale.set(3.2, 3.2, 1); parla.position.set(x - 2.1, YER + 7.8, 0);
    const halka = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), halkaMat);
    halka.rotation.x = -Math.PI / 2; halka.position.set(x - 2.6, YER + 0.01, 0);
    g.add(direk, kol, bas, parla, halka);
    g.userData.z0 = -(i % LAMBA_N) * LAMBA_ARALIK + 40 + (i >= LAMBA_N ? LAMBA_ARALIK / 2 : 0);
    if (i >= LAMBA_N) { g.scale.x = -1; g.position.x = -3.2; }
    else g.visible = false;   // sağ sıra yalnız ışık kaynağı: direkler kamera yolunu kesmesin
    sahne.add(g); lambalar.push(g);
  }
  // geçen lambaların otobüse vuran ışığı
  const lambaIsik = [new THREE.PointLight(0xffe6cc, 0, 34, 1.4), new THREE.PointLight(0xffe6cc, 0, 34, 1.4)];
  for (const l of lambaIsik) sahne.add(l);

  // ---- Otobüs (dış) ----
  const otobus = new THREE.Group();
  sahne.add(otobus);
  const farIsik = new THREE.SpotLight(0xfff2dc, 60, 70, 0.42, 0.6, 1.3);
  farIsik.position.set(0, YER + 0.9, -0.6);
  farIsik.target.position.set(-0.5, YER, -40);
  otobus.add(farIsik, farIsik.target);
  // far ve stop parıltıları
  for (const sx of [-1, 1]) {
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: halkaTex, color: 0xfff4e0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    f.scale.set(1.6, 1.0, 1); f.position.set(sx * 1.12, YER + 0.85, ON_UC - 0.08); otobus.add(f);
  }
  const icIsik = new THREE.PointLight(0xffc48a, 0, 9, 1.5);   // kabin içi sıcak ışık (dıştan camda görünür)
  icIsik.position.set(0, 1.4, 6);
  sahne.add(icIsik);

  let dis = null, kabin = null;
  const durum = { mod: 'acilis', p: 0, zaman: 0, hiz: telefon ? 16 : 18 };

  // ---- Kabin (iç) ----
  const kabinGrup = new THREE.Group();
  kabinGrup.visible = false;
  sahne.add(kabinGrup);
  const koltukNesne = {};
  const kabinUst = [];   // kabin tavanı ve rafları: dışarıdan bakınca gerçek gövdenin alçalan ön çatısından taşmasın diye gizlenir

  const yukleyici = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  function getir(url, ilerle) {
    return new Promise((ok, hata) => yukleyici.load(url, ok, (e) => e.total && ilerle && ilerle(e.loaded / e.total), hata));
  }

  const hazir = {};
  hazir.dis = getir('model/dis.glb', (o) => ilerleme('dis', o)).then((g) => {
    dis = g.scene;
    dis.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m.name === 'cam_koyu') {
        o.material = new THREE.MeshPhysicalMaterial({ color: 0x0a0e16, roughness: 0.04, metalness: 0.0, transparent: true, opacity: 0.5, depthWrite: false, envMapIntensity: 1.6, side: THREE.DoubleSide });
        o.renderOrder = 2;
      }
      if (m.name === 'cam_ic_isik') o.visible = false;
      if (m.name === 'boya_sag' || m.name === 'boya_sol' || m.name === 'boya_on' || m.name === 'boya_arka') {
        const map = m.map; map.anisotropy = renderer.capabilities.getMaxAnisotropy();
        o.material = new THREE.MeshPhysicalMaterial({ map, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 });
      }
      if (m.name === 'teker_yuvasi') o.material = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 1 });
      if (m.name === 'govde_beyaz') o.material = new THREE.MeshPhysicalMaterial({ color: 0xf5f6f8, roughness: 0.28, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.06 });
      if (m.name === 'jant_krom') o.material = new THREE.MeshStandardMaterial({ color: 0xeef1f5, metalness: 0.75, roughness: 0.18, envMapIntensity: 2.2, emissive: 0x2a2d33 });
      if (m.name === 'lastik') o.material = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.9 });
      if (m.name === 'siyah_parlak') o.material = new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
      if (m.name === 'ozkaymak_mavi') { m.color.set(0x3550b8); m.emissive = new THREE.Color(0x0c1440); }
    });
    otobus.add(dis);
    durum.girisT0 = performance.now();   // açılış girişi: otobüs uzaktan gelip kadrajda durur
    renderer.compile(sahne, cam);   // gölgelendiricileri önceden derle: kaydırırken takılmasın
    ilerleme('dis', 1);
  });
  const bosta = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 1200 }) : setTimeout(ok, 400)));
  hazir.kabin = hazir.dis.then(bosta).then(() => Promise.all([
    getir('model/kabin.glb', (o) => ilerleme('kabin', o)),
    fetch('model/yerlesim.json').then((r) => r.json()),
    fetch('model/kameralar.json').then((r) => r.json()),
  ])).then(([g, yerlesim, kameralar]) => {
    kabin = g.scene;
    kabin.traverse((o) => {
      const m = /^koltuk_(\d+)$/.exec(o.name);
      if (m) koltukNesne[Number(m[1])] = o;
      if (['tavan', 'raf_sag', 'raf_sol', 'tabela', 'on', 'on_cam', 'arka'].includes(o.name)) kabinUst.push(o);
      if (o.isMesh) for (const mt of [].concat(o.material)) { mt.toneMapped = false; }   // pişmiş ışık olduğu gibi kalsın
    });
    kabinGrup.add(kabin);
    kabinGrup.scale.z = KABIN.K;
    kabinGrup.visible = true; dis.visible = true; renderer.compile(sahne, cam);
    kabin.traverse((o) => { if (o.isMesh) for (const mt of [].concat(o.material)) if (mt.map) renderer.initTexture(mt.map); });   // dokuları GPU'ya önceden yükle
    ilerleme('kabin', 1);
    return { yerlesim, kameralar };
  });

  // ---- Kamera yolu (açılış) ----
  // p: 0 → 1 kaydırma ilerlemesi. Anahtar kareler: ön çapraz → sağ yan → kapı → içeri → koridor.
  const KARE = [
    { p: 0.00, pos: [8.5, 0.6, -15.5], hedef: [-0.2, 0.3, 3.0], fov: 34 },
    { p: 0.16, pos: [9.5, 1.3, -6.0], hedef: [0.0, 0.75, 4.0], fov: 36 },
    { p: 0.34, pos: [13.5, 1.6, 6.0], hedef: [0.0, 0.85, 5.6], fov: 38 },
    { p: 0.50, pos: [7.5, 0.7, -3.2], hedef: [1.0, 0.3, 0.6], fov: 40 },
    { p: 0.61, pos: [3.2, 0.3, 0.35], hedef: [0.6, 0.45, 0.55], fov: 50 },
    { p: 0.645, pos: [1.7, 0.6, 0.5], hedef: [0.2, 0.9, 0.6], fov: 56 },
    { p: 0.68, pos: [0.0, 1.55, 0.95], hedef: [-0.26, 1.4, 8.0], fov: 63 },
    { p: 0.86, pos: [-0.15, 1.6, 1.5], hedef: [-0.26, 1.38, 9.0], fov: 63 },
    { p: 1.00, pos: [-0.24, 1.6, 2.0], hedef: [-0.24, 1.35, 9.0], fov: 62 },
  ];
  const v3 = (a) => new THREE.Vector3(...a);
  const posEgri = new THREE.CatmullRomCurve3(KARE.map((k) => v3(k.pos)), false, 'centripetal');
  const hedefEgri = new THREE.CatmullRomCurve3(KARE.map((k) => v3(k.hedef)), false, 'centripetal');
  function egriT(p) {
    // p'yi kare aralığına göre eğri parametresine çevir (her aralık eşit pay)
    const n = KARE.length - 1;
    for (let i = 0; i < n; i++) {
      if (p <= KARE[i + 1].p) {
        const t = (p - KARE[i].p) / (KARE[i + 1].p - KARE[i].p);
        return { u: (i + t) / n, i, t };
      }
    }
    return { u: 1, i: n - 1, t: 1 };
  }
  // k: açılıştaki kaydırma payı (1 → 0). y: dikey ekranda otobüsü ekranın ortasına çeken pay (0 → 1 → 0).
  function kadrajKaydir(k, y = 0) {
    const w = window.innerWidth, h = window.innerHeight;
    if (k <= 0.001 && y <= 0.001) { cam.clearViewOffset(); return; }
    if (w / h >= 1) cam.setViewOffset(w, h, -w * 0.29 * k, -h * 0.10 * k, w, h);
    else cam.setViewOffset(w, h, -w * 0.14 * k * k * k, -h * 0.17 * k - h * 0.12 * y, w, h);
  }
  function fovAyar(f) {
    // dikey ekranda yatay görüşü koru
    const a = cam.aspect;
    if (a >= 1) return f;
    const yatay = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f) / 2) * 1.5);
    return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(yatay / 2) / a)), f, 92);
  }
  const _h = new THREE.Vector3();
  function acilisKamera(p) {
    const { u, i, t } = egriT(p);
    cam.position.copy(posEgri.getPoint(Math.min(1, u)));
    _h.copy(hedefEgri.getPoint(Math.min(1, u)));
    cam.lookAt(_h);
    const f = THREE.MathUtils.lerp(KARE[i].fov, KARE[i + 1].fov, t * t * (3 - 2 * t));
    // dikey ekranda dış sahnede görüş açısı sınırlı: otobüs kadrajı doldursun, üst/alt boş kalmasın
    cam.fov = cam.aspect < 1 && p < 0.58 ? Math.min(fovAyar(f), THREE.MathUtils.lerp(58, 74, Math.min(1, p / 0.3))) : fovAyar(f);
    const k = 1 - THREE.MathUtils.smoothstep(p, 0.06, 0.3);
    const y = cam.aspect < 1 ? (1 - k) * (1 - THREE.MathUtils.smoothstep(p, 0.42, 0.56)) : 0;
    kadrajKaydir(k, y);
    cam.updateProjectionMatrix();
  }

  // ---- İçeride gez (etkileşimli) ----
  const gez = { z: 2.0, yaw: 0, pitch: -0.06, hedefZ: 2.0, oturan: null, bakis: null, gecis: null };
  const AYAKTA_X = -0.24, GOZ = 1.6;
  function gezKamera(dt) {
    if (gez.gecis) {
      const g = gez.gecis; g.t = Math.min(1, g.t + dt / g.sure);
      const e = g.t < 0.5 ? 4 * g.t ** 3 : 1 - (-2 * g.t + 2) ** 3 / 2;
      cam.position.lerpVectors(g.p0, g.p1, e);
      cam.quaternion.slerpQuaternions(g.q0, g.q1, e);
      cam.fov = THREE.MathUtils.lerp(g.f0, g.f1, e);
      cam.updateProjectionMatrix();
      if (g.t >= 1) { gez.gecis = null; g.bitti && g.bitti(); }
      return;
    }
    if (gez.oturan) {
      const k = gez.oturan;
      cam.position.copy(k.pos);
      cam.quaternion.setFromEuler(new THREE.Euler(gez.pitch, k.yaw0 + gez.yaw, 0, 'YXZ'));
    } else {
      gez.z += (gez.hedefZ - gez.z) * Math.min(1, dt * 5);
      cam.position.set(AYAKTA_X, GOZ + Math.sin(gez.z * 4.2) * 0.012, gez.z);
      cam.quaternion.setFromEuler(new THREE.Euler(gez.pitch, Math.PI + gez.yaw, 0, 'YXZ'));
    }
    cam.fov = fovAyar(62); cam.clearViewOffset(); cam.updateProjectionMatrix();
  }
  function gecisBaslat(pos, quat, fov, sure, bitti) {
    gez.gecis = { t: 0, sure, p0: cam.position.clone(), p1: pos, q0: cam.quaternion.clone(), q1: quat, f0: cam.fov, f1: fovAyar(fov), bitti };
  }

  // ---- Boyut ----
  function boyutla() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  window.addEventListener('resize', boyutla);
  boyutla();

  // ---- Döngü ----
  const saat = new THREE.Clock();
  let calisiyor = true;
  const dummy = new THREE.Object3D();
  function yolAkit(dt) {
    durum.zaman += dt;
    const yol = durum.zaman * durum.hiz;
    for (let i = 0; i < SERIT_N; i++) {
      let z = ((i * SERIT_ARALIK + yol) % (SERIT_N * SERIT_ARALIK)) - 300;
      dummy.position.set(-1.6, YER + 0.004, z); dummy.updateMatrix(); serit.setMatrixAt(i, dummy.matrix);
    }
    serit.instanceMatrix.needsUpdate = true;
    const L = LAMBA_N * LAMBA_ARALIK;
    let yakin = [];
    for (const g of lambalar) {
      let z = ((g.userData.z0 + yol) % L + L) % L - (L - 60);
      g.position.z = z;
      if (g.scale.x > 0) yakin.push(g);
    }
    yakin.sort((a, b) => Math.abs(a.position.z - 6) - Math.abs(b.position.z - 6));
    for (let i = 0; i < 2; i++) {
      const g = yakin[i];
      lambaIsik[i].position.set(3.6, YER + 7.6, g.position.z);
      lambaIsik[i].intensity = 140 * Math.max(0, 1 - Math.abs(g.position.z - 6) / 30);
    }
    // otobüsün hafif yaylanması
    otobus.position.y = Math.sin(durum.zaman * 2.1) * 0.012 + Math.sin(durum.zaman * 5.3) * 0.004;
    otobus.rotation.z = Math.sin(durum.zaman * 1.3) * 0.0025;
    // giriş: ilk 3,4 sn otobüs uzaktan yavaşlayarak gelir (yalnız sayfanın başındayken)
    let gz = 0;
    if (durum.girisT0 && !azHareket) {
      const t = Math.min(1, (performance.now() - durum.girisT0) / 3400);
      const e = 1 - Math.pow(1 - t, 3);
      gz = (1 - e) * 85 * (durum.p < 0.05 ? 1 : 0);
      if (t >= 1 || durum.p >= 0.05) durum.girisT0 = durum.p >= 0.05 ? null : durum.girisT0;
    }
    otobus.position.z = gz;
    kabinGrup.position.y = otobus.position.y; kabinGrup.rotation.z = otobus.rotation.z; kabinGrup.position.z = KABIN.O + gz;
  }

  function ciz() {
    if (!calisiyor) return;
    const dt = Math.min(0.05, saat.getDelta());
    yolAkit(azHareket ? dt * 0.3 : dt);
    if (durum.mod === 'acilis') {
      acilisKamera(durum.p);
      const c = cam.position;
      const icerde = Math.abs(c.x) < 1.22 && c.z > ON_UC + 0.15 && c.z < 11.8 && c.y > -0.6 && c.y < 2.3;
      if (dis) dis.visible = !icerde;
      kabinGrup.visible = !!kabin;
      for (const o of kabinUst) o.visible = icerde;
      farIsik.visible = !icerde;
      icIsik.intensity = 0;
    } else {
      if (dis) dis.visible = false;
      kabinGrup.visible = !!kabin;
      for (const o of kabinUst) o.visible = true;
      gezKamera(dt);
    }
    renderer.render(sahne, cam);
    requestAnimationFrame(ciz);
  }
  requestAnimationFrame(ciz);

  return {
    hazir, cam, koltukNesne,
    set ilerleme(p) { durum.p = p; },
    modAyarla(m) {
      if (m === durum.mod) return;
      if (m === 'gez' && durum.mod === 'acilis') {
        // açılışın son karesinden sürekli devam
        gez.oturan = null; gez.z = gez.hedefZ = 2.0; gez.yaw = 0; gez.pitch = -0.06;
      }
      durum.mod = m;
    },
    calis(v) { if (v && !calisiyor) { calisiyor = true; saat.getDelta(); requestAnimationFrame(ciz); } else if (!v) calisiyor = false; },
    get calisiyor() { return calisiyor; },
    gez,
    yuru(z) { gez.hedefZ = THREE.MathUtils.clamp(z, 1.75, 11.2); },
    bak(dYaw, dPitch) {
      gez.yaw = THREE.MathUtils.clamp(gez.yaw + dYaw, gez.oturan ? -1.4 : -Math.PI, gez.oturan ? 1.4 : Math.PI);
      gez.pitch = THREE.MathUtils.clamp(gez.pitch + dPitch, -0.6, 0.45);
    },
    otur(k, bitti) {
      // k: {pos:Vector3, hedef:Vector3, camYonu:+1|-1}
      const yon = k.hedef.clone().sub(k.pos);
      const yaw0 = Math.atan2(-yon.x, -yon.z);
      const cam20 = k.camYonu * THREE.MathUtils.degToRad(k.koridor ? 10 : 22);
      gez.yaw = cam20; gez.pitch = -0.05;
      const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(gez.pitch, yaw0 + gez.yaw, 0, 'YXZ'));
      gecisBaslat(k.pos.clone(), quat, 62, 1.3, () => { gez.oturan = { pos: k.pos.clone(), yaw0 }; bitti && bitti(); });
    },
    bakisYon(yaw) { if (gez.oturan) { gez.yaw = yaw; gez.pitch = -0.05; } },
    kalk(bitti) {
      const z = THREE.MathUtils.clamp(cam.position.z, 1.75, 11.2);
      gez.z = gez.hedefZ = z; gez.oturan = null;
      const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.06, Math.PI, 0, 'YXZ'));
      gez.yaw = 0; gez.pitch = -0.06;
      gecisBaslat(new THREE.Vector3(AYAKTA_X, GOZ, z), quat, 62, 1.0, bitti);
    },
  };
}
