// 01 Giriş: şafak, Özkaymak Tourismo'su önden geçer, farlar ekranı süpürür, geçtiği yerde logo belirir, perde gibi açılır.
// Tam ekran katman (fixed). Oturumda bir kez. Atla düğmesi + Esc. WebGL yoksa ya da model 2,5 sn'de gelmezse 2D yedek.
const kok = document.getElementById('01-giris');
const kok_html = document.documentElement;
// Sayaç ilk karede (basla çağrısı) başlar. Otobüs geçişi ts anında başlar: şafak, model beklenirken kısa sürer.
// 3D hazır olunca (ya da 2D yedeğe geçilince) ts = max(b0, o an); en geç MODEL_BEKLE sn. Toplam en çok ~6,4 sn.
const SURE = { b0: 0.15, b1: 4.0, p0: 4.95, son: 6.0 };   // otobüs geçişi, perde başı, bitiş (sn)
// Yeni araç (1,5 MB) yavaş telefon bağlantısında 1,8 sn'ye yetişmeyebilir: yalnız tourismo modunda 6 sn beklenir
// (bekleme süresince şafak ekranı durur). Aşılırsa eski yedek davranış (2D). Eski araçta 1,8 sn aynen.
const YENI_ARAC = document.documentElement.getAttribute('data-arac') !== 'eski';
// Yeni araçta TEK toplam sınır: inme + ayrıştırma + ön ısıtma birlikte MODEL_BEKLE (6 sn) içinde bitmeli; ayrı inme sınırı
// bağlamaz (canlı denetimde glb geç inince 2,9 sn'lik inme sınırı aracı düşürüyordu). Eski araçta 1,8 sn / 2,5 sn aynen.
const MODEL_BEKLE = YENI_ARAC ? 6 : 1.8;
const INME_SINIR = YENI_ARAC ? MODEL_BEKLE * 1000 : 2500;   // model dosyasının inme sınırı (ms)
let ts = Infinity;
function zamanla(an) {
  ts = Math.max(SURE.b0, an);
  SURE.b1 = Math.max(4.0, ts + 2.6); SURE.p0 = SURE.b1 + 0.95; SURE.son = SURE.p0 + 1.05;
}
// Araç anahtarı index.html'deki giriş betiğinde (ARAC = 'tourismo' | 'eski', ?arac= ezer) → <html data-arac>.
// tourismo: v6/model/tourismo-dis.glb (satın alınan Mercedes Tourismo, küçültülmüş dış). Yüklenemezse sessizce eski dis.glb.
const ARAC = YENI_ARAC ? 'tourismo' : 'eski';
const MODEL_ESKI = new URL('../../premium/model/dis.glb', import.meta.url).href;
const MODEL_YENI = new URL('../model/tourismo-dis.glb?v=20261216mo', import.meta.url).href;   // index.html ön yüklemesiyle aynı adres
const ESKI_BOY = 12.69;   // eski dis.glb sınır kutusu boyu (m): yeni model aynı kadraj için bu boya ölçeklenir
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yumusak = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const kolay = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

if (kok && !kok_html.classList.contains('g01-bitti')) basla();

function basla() {
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const telefon = matchMedia('(max-width: 860px)').matches || matchMedia('(pointer: coarse)').matches;
  try { sessionStorage.setItem('v6-giris-oynadi', '1'); } catch (e) {}
  let bitti = false, t0 = performance.now(), dondur = null, sahne = null, rafId = 0;

  const atla = kok.querySelector('.g01-atla');
  const bitir = (hizli) => {
    if (bitti) return; bitti = true;
    cancelAnimationFrame(rafId);
    const kapat = () => {
      try { sahne && sahne.yokEt(); } catch (e) {}
      kok.remove();
      kok_html.classList.remove('g01-kilit');
      kok_html.classList.add('g01-bitti');
      document.dispatchEvent(new CustomEvent('giris:bitti'));
    };
    if (hizli) { kok.style.webkitMaskImage = kok.style.maskImage = 'none'; kok.classList.add('g01-git'); setTimeout(kapat, 320); } else kapat();
  };
  atla.addEventListener('click', () => bitir(true));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') bitir(true); });

  // ---- ekran uzayı yardımcıları ----
  const stil = (k, v) => kok.style.setProperty(k, v);
  function perde(t) {
    const c = kolay((t - SURE.p0) / (SURE.son - SURE.p0)) * 58;
    // Perde açılmadan da tam opak bir maske dursun (görünüş aynı): maskenin ilk kurulumu perde anında 150–175 ms'lik kare takılması yapıyordu.
    if (c <= 0) { kok.style.webkitMaskImage = kok.style.maskImage = 'linear-gradient(90deg,#000 0,#000 100%)'; return; }
    const f = 7 * Math.min(1, c / 7);
    const g = `linear-gradient(90deg,#000 0,#000 ${50 - c - f}%,transparent ${50 - c}%,transparent ${50 + c}%,#000 ${50 + c + f}%,#000 100%)`;
    kok.style.webkitMaskImage = kok.style.maskImage = g;
  }
  function ciz(t) {
    const u = ts === Infinity ? 0 : clamp((t - ts) / (SURE.b1 - ts));
    const e = 0.55 * u + 0.45 * yumusak(u);
    let r, fx, fy;
    if (sahne) ({ r, fx, fy } = sahne.yerlestir(e, t));
    else { fx = -12 + e * 124; fy = parseFloat(getComputedStyle(kok).getPropertyValue('--g01-ufuk')) + 6 || 64; r = fx - 14; }
    const fo = yumusak(u / 0.12) * (1 - yumusak((u - 0.82) / 0.18)) * (u > 0 && u < 1 ? 1 : 0);
    stil('--g01-r', clamp(r, -40, 150).toFixed(2) + '%');
    stil('--g01-fx', fx.toFixed(2) + '%'); stil('--g01-fy', fy.toFixed(2) + '%'); stil('--g01-fo', fo.toFixed(3));
    perde(t);
  }
  function dongu(simdi) {
    if (bitti) return;
    const t = dondur != null ? dondur : (simdi - t0) / 1000;
    ciz(t);
    if (sahne) sahne.ciz();
    if (ts === Infinity && dondur == null && t >= MODEL_BEKLE) { sahne ? zamanla(t) : (kok.classList.add('g01-2d'), zamanla(t)); }
    if (dondur == null && t >= SURE.son) { bitir(false); return; }
    rafId = requestAnimationFrame(dongu);
  }
  window.__g01 = { dondur: (t) => { dondur = t; if (ts === Infinity) zamanla(t); }, serbest: () => { dondur = null; t0 = performance.now(); }, sahne: () => !!sahne, arac: () => sahne && sahne.arac };

  // ---- azaltılmış hareket: kısa solma ----
  if (azHareket) {
    kok.classList.add('g01-az');
    stil('--g01-r', '150%'); stil('--g01-ufuk', '58%'); stil('--g01-logo-y', '45%');
    const logo = kok.querySelector('.g01-logo'); logo.style.opacity = 0; logo.style.transition = 'opacity .45s ease';
    requestAnimationFrame(() => { logo.style.opacity = 1; });
    setTimeout(() => { if (bitti) return; kok.style.transition = 'opacity .5s ease'; kok.style.opacity = 0; setTimeout(() => bitir(false), 520); }, 1300);
    return;
  }

  ayarla2d();
  window.addEventListener('resize', () => { if (!sahne) ayarla2d(); });
  // sayaç hemen başlar; şafak 3D beklenirken oynar
  ciz(0);
  rafId = requestAnimationFrame(dongu);
  if (!webglVar()) { kok.classList.add('g01-2d'); zamanla(0); return; }   // import('three') hiç çalışmaz
  (async () => {
    let s = null;
    const tavan = new Promise((ok) => setTimeout(() => ok(null), MODEL_BEKLE * 1000 + 300));
    try { s = await Promise.race([yukle3d({ telefon }), tavan]); } catch (e) { s = null; }
    if (bitti) { try { s && s.yokEt && s.yokEt(); } catch (e) {} return; }
    if (ts !== Infinity) { try { s && s.yokEt && s.yokEt(); } catch (e) {} return; }   // süre doldu, 2D yedek başladı
    const an = (performance.now() - t0) / 1000;
    if (s) { sahne = s; kok.classList.add('g01-3d'); kok.querySelector('.g01-tuval').style.opacity = ''; }
    else kok.classList.add('g01-2d');
    zamanla(Math.min(an, MODEL_BEKLE));   // geç gelse de toplam süre 6,4 sn'yi geçmez
  })();

  function ayarla2d() {
    const dik = innerWidth / innerHeight < 1;
    stil('--g01-ufuk', (dik ? 62 : 60) + '%');
    stil('--g01-logo-y', (dik ? 33 : 27) + '%');
  }
}

// ================= 3D =================
function webglVar() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) { return false; }
}

async function yukle3d({ telefon }) {
  const [THREE, { GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    import('three'), import('../../premium/vendor/GLTFLoader.js?v=20261207tema'), import('../../premium/vendor/meshopt_decoder.module.js?v=20261207tema'),
  ]);
  const tuval = kok.querySelector('.g01-tuval');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: !telefon, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefon ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;

  const sahne = new THREE.Scene();
  const SIS = 0x0f1429;
  sahne.fog = new THREE.Fog(SIS, 40, 190);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 400);

  // ---- ortam yansıması: şafak gökyüzü (gövde ve camda yansır) ----
  {
    const es = new THREE.Scene();
    const gk = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 p; void main(){
        float h = p.y;
        vec3 ust = vec3(.06,.10,.26), orta = vec3(.55,.42,.55), ufuk = vec3(1.4,.72,.38), alt = vec3(.05,.06,.10);
        vec3 c = h > 0. ? mix(ufuk, mix(orta, ust, smoothstep(.15,.75,h)), smoothstep(0.,.3,h)) : mix(ufuk*.35, alt, smoothstep(0.,-.4,h));
        c += vec3(1.8,1.0,.5) * pow(max(0., dot(p, normalize(vec3(-.8,.12,.5)))), 24.);
        gl_FragColor = vec4(c,1.); }`,
    }));
    es.add(gk);
    const pm = new THREE.PMREMGenerator(renderer);
    sahne.environment = pm.fromScene(es, 0.02).texture;
    sahne.environmentIntensity = 0.7;
    pm.dispose();
  }

  // ---- ışıklar ----
  sahne.add(new THREE.HemisphereLight(0x8fa6ff, 0x30243a, 0.5));
  const anahtar = new THREE.DirectionalLight(0xffb878, 1.5); anahtar.position.set(-16, 6, 18); sahne.add(anahtar);
  const dolgu = new THREE.DirectionalLight(0x7088e0, 0.9); dolgu.position.set(16, 5, 20); sahne.add(dolgu);

  // ---- yol ----
  const YOL_G = 7.6;
  const yolMat = new THREE.MeshStandardMaterial({ color: 0x12151f, roughness: 0.62, metalness: 0.1 });
  const yol = new THREE.Mesh(new THREE.PlaneGeometry(500, YOL_G), yolMat);
  yol.rotation.x = -Math.PI / 2; sahne.add(yol);
  const toprak = new THREE.Mesh(new THREE.PlaneGeometry(900, 500), new THREE.MeshBasicMaterial({ color: 0x0d1124 }));
  toprak.visible = false;   // zemin rengi CSS katmanından gelir (.g01-yol2d)
  const cizgiMat = new THREE.MeshBasicMaterial({ color: 0xcfd4e4, fog: true });
  for (const z of [-YOL_G / 2 + 0.3, YOL_G / 2 - 0.3]) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(500, 0.14), cizgiMat);
    c.rotation.x = -Math.PI / 2; c.position.set(0, 0.012, z); sahne.add(c);
  }
  for (let i = -24; i < 24; i++) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.14), cizgiMat);
    c.rotation.x = -Math.PI / 2; c.position.set(i * 6, 0.012, 0); sahne.add(c);
  }

  // ---- otobüs ----
  const BUS_Z = 1.7;
  const otobus = new THREE.Group();
  otobus.rotation.y = -Math.PI / 2;     // ön +x'e, sağ yan (kapı tarafı) kameraya
  otobus.position.z = BUS_Z;
  sahne.add(otobus);
  const yukleyici = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // 2,5 sn sınırı yalnız model dosyasının inmesi için (ön yükleme sayesinde çoğu zaman önbellekten gelir)
  const tavan = Date.now() + INME_SINIR;
  const getir = async (adres) => {
    const inme = fetch(adres).then((r) => { if (!r.ok) throw new Error('model ' + r.status); return r.arrayBuffer(); });
    const veri = await Promise.race([inme, new Promise((ok) => setTimeout(() => ok(null), Math.max(0, tavan - Date.now())))]);
    if (!veri || ts !== Infinity) return null;   // süre doldu ya da 2D yedek çoktan başladı: ayrıştırma animasyonu takmasın
    return new Promise((ok, hata) => yukleyici.parse(veri, adres.slice(0, adres.lastIndexOf('/') + 1), ok, hata));
  };
  let g = null, yeni = ARAC === 'tourismo';
  if (yeni) {
    try { g = await getir(MODEL_YENI); }
    catch (e) { console.warn('[01-giris] Tourismo modeli yüklenemedi, eski araç gösteriliyor:', e && e.message ? e.message : e); yeni = false; }
  }
  if (!yeni) g = await getir(MODEL_ESKI);
  if (!g) { renderer.dispose(); return null; }
  const dis = g.scene;
  const teker = [];
  const aniz = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  if (yeni) {
    // Tourismo dış (dis-v2.glb): metre, +Y yukarı, ön −Z (eski modelle aynı eksen), cam opak koyu.
    // Malzemeler glb'den gelir; yalnız şafak ışığında gövde ve camın parlaklığı eski sahneye denk olsun diye ayarlanır.
    dis.traverse((o) => {
      if (!o.isMesh) return;
      if (/^(lastik|jant)_/.test(o.name)) teker.push(o);
      const m = o.material;
      if (m.map) m.map.anisotropy = aniz;
      // cam: dokusu düz siyah; görünen renk yalnız yansımaydı (şafakta kahverengi). Referans karelerdeki koyu ton (yan cam ≈ 27/255) sabit, ışık ve yansıma yok.
      if (m.name === 'cam00') { o.material = new THREE.MeshBasicMaterial({ color: 0x1b1b1c, toneMapped: false, side: THREE.DoubleSide }); }
      if (m.name === 'paint00') { m.roughness = 0.3; m.clearcoat = 1; m.clearcoatRoughness = 0.06; }
    });
    dis.updateMatrixWorld(true);
    const ham = new THREE.Box3().setFromObject(dis);
    dis.scale.setScalar(ESKI_BOY / (ham.max.z - ham.min.z));   // aynı kadraj: eski aracın boyuna (×1,024)
    dis.updateMatrixWorld(true);
  }
  if (!yeni) dis.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (/^(lastik|jant)_/.test(o.name)) teker.push(o);
    if (m.name === 'cam_koyu') { o.material = new THREE.MeshPhysicalMaterial({ color: 0x0a0e16, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false, envMapIntensity: 1.8, side: THREE.DoubleSide }); o.renderOrder = 2; }
    if (m.name === 'cam_ic_isik') o.visible = false;
    if (/^boya_(sag|sol|on|arka)$/.test(m.name)) {
      const map = m.map; map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      o.material = new THREE.MeshPhysicalMaterial({ map, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 });
    }
    if (m.name === 'teker_yuvasi') o.material = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 1 });
    if (m.name === 'govde_beyaz') o.material = new THREE.MeshPhysicalMaterial({ color: 0xf5f6f8, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 });
    if (m.name === 'jant_krom') o.material = new THREE.MeshStandardMaterial({ color: 0xeef1f5, metalness: 0.75, roughness: 0.18, envMapIntensity: 2.2, emissive: 0x2a2d33 });
    if (m.name === 'lastik') o.material = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.9 });
    if (m.name === 'siyah_parlak') o.material = new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
    if (m.name === 'ozkaymak_mavi') { m.color.set(0x3550b8); m.emissive = new THREE.Color(0x0c1440); }
    if (m.name === 'stop') { o.material = new THREE.MeshStandardMaterial({ color: 0x300606, emissive: 0xff2418, emissiveIntensity: 1.6 }); }
  });
  const kutu = new THREE.Box3().setFromObject(dis);
  const boy = kutu.max.z - kutu.min.z, ortaZ = (kutu.min.z + kutu.max.z) / 2;
  dis.position.set(-(kutu.min.x + kutu.max.x) / 2, -kutu.min.y, -ortaZ);
  otobus.add(dis);
  const YARI = boy / 2;               // dünyada ön ucun orta noktadan uzaklığı
  let FAR_Y = 0.85, FAR_X = 1.0, FAR_Z = -YARI + 0.05;   // far konumu (otobüs yerel; ön = -z)
  let TEKER_R = 0.48;   // eski modelin tekerlek yarıçapı (m)
  if (yeni) {
    otobus.updateMatrixWorld(true);
    const yerel = (o) => { const b = new THREE.Box3().setFromObject(o); return b.applyMatrix4(new THREE.Matrix4().copy(otobus.matrixWorld).invert()); };
    // far: ön uçtaki ince far camı ağı (malzeme farcam, boyu < 0,5 m); iki far x'te simetrik, merkezleri kenardan içeride
    let far = null;
    dis.traverse((o) => { if (o.isMesh && o.material.name === 'farcam') { const b = yerel(o); if (b.max.z - b.min.z < 0.5 && (!far || b.min.z < far.min.z)) far = b; } });
    if (far) { FAR_X = far.max.x * 0.8; FAR_Y = (far.min.y + far.max.y) / 2; FAR_Z = far.min.z - 0.05; }
    const lastik = teker.find((o) => o.name.startsWith('lastik'));
    if (lastik) { const b = yerel(lastik); TEKER_R = (b.max.y - b.min.y) / 2; }
  }

  // far ışığı: iki spot + hacimli koni + parıltı
  const halka = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,248,232,1)'); gr.addColorStop(0.18, 'rgba(255,226,180,.65)'); gr.addColorStop(1, 'rgba(255,190,120,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const KONI_L = 26;
  const koniGeo = new THREE.ConeGeometry(KONI_L * Math.tan(0.2), KONI_L, 36, 1, true);
  koniGeo.translate(0, -KONI_L / 2, 0); koniGeo.rotateX(Math.PI / 2);
  const koniMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { guc: { value: 0.0 }, L: { value: KONI_L } },
    vertexShader: 'varying float a; varying vec3 n; varying vec3 v; uniform float L; void main(){ a = -position.z / L; n = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'varying float a; varying vec3 n; varying vec3 v; uniform float guc; void main(){ float f = pow(abs(dot(normalize(n), normalize(v))), 1.6); float k = pow(1.-a, 1.5) * smoothstep(0., .06, a); gl_FragColor = vec4(vec3(1., .80, .52), f * k * guc); }',
  });
  const farlar = [];
  const sprMat = new THREE.SpriteMaterial({ map: halka, color: 0xfff1d8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const korMat = new THREE.SpriteMaterial({ map: halka, color: 0xffc58a, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (const sx of [-1, 1]) {
    const px = sx * FAR_X, pz = FAR_Z;   // otobüs yerel: ön = -z
    const spot = new THREE.SpotLight(0xffe9cc, 130, 40, 0.3, 1, 1.4);
    spot.position.set(px, FAR_Y, pz); spot.target.position.set(px * 0.6, 0, pz - 20);
    otobus.add(spot, spot.target);
    const koni = new THREE.Mesh(koniGeo, koniMat);
    koni.position.set(px, FAR_Y, pz); koni.rotation.x = -0.05; koni.renderOrder = 3;
    otobus.add(koni);
    // parıltı: eski araçta 1,5×1,5 ve 5,2×3,2. Yeni aracın farı tamponda (≈0,55 m), ön «Özkaymak» yazısı hemen üstünde (≈1,0–1,25 m):
    // parıltı boyu yazının altında kalacak kadar daraltılır, genişlik aynı.
    const p1 = new THREE.Sprite(sprMat); p1.scale.set(yeni ? 1.1 : 1.5, yeni ? 0.75 : 1.5, 1); p1.position.set(px, FAR_Y, pz - 0.1);
    const p2 = new THREE.Sprite(korMat); p2.scale.set(5.2, yeni ? 1.0 : 3.2, 1); p2.position.set(px, FAR_Y, pz - 0.2);
    otobus.add(p1, p2);
    farlar.push(p1);
  }
  // temas gölgesi
  const golgeTex = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const x = c.getContext('2d'); const gr = x.createRadialGradient(128, 32, 0, 128, 32, 128);
    gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.6, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.save(); x.scale(1, 0.25); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); x.restore(); return new THREE.CanvasTexture(c);
  })();
  const golge = new THREE.Mesh(new THREE.PlaneGeometry(boy * 1.1, 4.4), new THREE.MeshBasicMaterial({ map: golgeTex, transparent: true, depthWrite: false, fog: false }));
  golge.rotation.x = -Math.PI / 2; golge.position.set(0, 0.02, BUS_Z); sahne.add(golge);

  // ---- kadraj ----
  let d = 22, hc = 1.5, halfW = 9, CAM_X0 = -1.2;
  function boyutla() {
    const w = innerWidth, h = innerHeight, asp = w / h;
    renderer.setSize(w, h, false);
    const yatay = asp >= 1;
    cam.aspect = asp; cam.fov = yatay ? 28 : 46;
    halfW = yatay ? 9 : 7.2; hc = yatay ? 2.6 : 3.2;
    const tf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    d = halfW / (tf * asp);
    const ufuk = yatay ? 0.6 : 0.62;
    const egim = (ufuk - 0.5) * 2 * tf;
    cam.userData = { hedefY: hc + d * egim };
    kok.style.setProperty('--g01-ufuk', (ufuk * 100) + '%');
    kok.style.setProperty('--g01-logo-y', (yatay ? 27 : 33) + '%');
    cam.near = 0.5; cam.far = 600; cam.updateProjectionMatrix();
  }
  boyutla();
  addEventListener('resize', boyutla);

  const v = new THREE.Vector3();
  const ekran = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) * 50, (1 - v.y) * 50]; };
  let sonX = null;

  const api = {
    arac: yeni ? 'tourismo' : 'eski',
    yerlestir(e, t) {
      const gerek = halfW + YARI + 3;
      const x = THREE.MathUtils.lerp(-gerek, gerek, e);
      otobus.position.x = x; golge.position.x = x;
      // tekerler: yol = x farkı; yerel x ekseni etrafında dönüş (ön -z'ye gider)
      for (const o of teker) o.rotation.x = -(x / TEKER_R);
      koniMat.uniforms.guc.value = 0.22 * yumusak((e - 0.0) / 0.1) * (1 - yumusak((e - 0.9) / 0.1));
      const cx = CAM_X0 + t * 0.32;
      cam.position.set(cx, hc, d); cam.lookAt(cx, cam.userData.hedefY, 0);
      cam.updateMatrixWorld();
      const kuyruk = ekran(x - YARI + 0.1, 1.8, BUS_Z);
      const on = ekran(x + YARI, FAR_Y, BUS_Z + 0.9);
      return { r: kuyruk[0], fx: on[0], fy: on[1] };
    },
    ciz() { renderer.render(sahne, cam); },
    yokEt() {
      removeEventListener('resize', boyutla);
      sahne.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach((m) => { m.map && m.map.dispose(); m.dispose(); }); });
      renderer.dispose(); renderer.forceContextLoss();
    },
  };
  // Isıtma (animasyon başlamadan, tuval henüz görünmezken): araç ilk karede kadraj dışında olduğu için three gölgelendiricilerini,
  // dokularını ve geometrisini ancak araç kadraja girerken hazırlıyordu; geçişin başında 0,2–1,3 sn'lik kare takılması buydu
  // (ölçüm: site-hazirlik/anasayfa/akicilik/OKU.md). Gölgelendiriciler paralel derlenir (ana iş parçacığı kilitlenmez),
  // sonra araç kadraj ortasındayken bir kare görünmez tuvale çizilir (doku + geometri yüklemesi). Görünen ilk kare değişmez.
  if (yeni && ts === Infinity) try {   // eski araçta davranış main ile aynı kalsın; 2D yedek başladıysa ısıtma yapılmaz (sahne zaten atılacak)
    await renderer.compileAsync(sahne, cam);
    sahne.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => { if (m.map) renderer.initTexture(m.map); }); });
    api.yerlestir(0.5, 0); renderer.render(sahne, cam); api.yerlestir(0, 0);
  } catch (e) {}
  return api;
}
