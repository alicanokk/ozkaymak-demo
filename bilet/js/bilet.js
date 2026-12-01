// bilet.js — ascenta Df7-IUmxDH1 akışının otobüs sürümü (bkz. ../REEL-COZUM.md).
// Akış: S1 kapıdan giriş (kaydır) → S2 koridor → S3 tavandan yükseliş → S4 kuş bakışı plan → S5 bölüme dalış
// → S6 bölüm cephesi → S7 koltuğa dalış + 180° dönüş → S8 koltuktan GERÇEK fotoğraf (sürükleyerek bak) → bilet (DEMO).
// Ağ isteği yalnız yerel dosyalara. Kişisel veri saklanmaz, gönderilmez. Fiyatlar örnek.
// Ekran görüntüsü / sunum: ?an=13.5 (Df7'nin o saniyesindeki durum, donuk), ?demo=1 (Df7 senaryosu gerçek zamanlı).
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import qrcode from './bilet-qrcode.js';

// ---------------------------------------------------------------- sabitler
// TEK YER: koltuktan görünüm fotoğrafları = ORİJİNAL kareler (montaj, maske, bulanık, keskinleştirme yok; yalnız
// kadraj kırpma + küçültme). Kaynak ve ölçümler img/koltuk/harita.json, üretim _koltuk_kare.py. Değişirse yalnız bu blok.
const KOLTUK_FOTO = 'img/koltuk/';
// koltuk → [ileri, cam] kare adı (bölge tahmini; koltuk plaketi yok, bkz. CEKIM-HARITASI.md). _koltuk_kare.py ile aynı.
// 2026-12-01: Alican'ın 30 Kasım garaj çekiminden (IMG_1217/1219/1221 videoları + ön koltuk fotoğrafları) bölge kareleri;
// iç mekân gerçek, yalnız cam dışı Syntx Nano Banana ile yol manzarasına çevrildi (ai-koltuk/, DENETIM.md). Bölge = sıra aralığı.
// 2026-12-01 Alican: koltuk başına gerçek foto yok; sunum için koltuktan görünüm 3D modelden (her koltuk kendi gözünden).
// Gerçek koltuk fotoğrafları gelince true yap.
const FOTO = false;
function koltukKare(no) {
  const k = koltukBilgi[no], sira = k ? k.sira : Math.ceil(no / 3), tekli = k ? k.taraf === 'tekli' : no % 3 === 1;
  const on = sira <= 2 ? 'AI-b1-on' : sira <= 5 ? 'AI-b2-on' : sira <= 9 ? 'AI-b3-on' : 'AI-b4-on';
  const cam = tekli ? (sira <= 2 ? 'AI-b1-sol' : 'AI-b3-sol') : (sira <= 2 ? 'AI-b1-sag' : 'AI-b2-sag');
  return [on, cam];
}
// bölge etiketi (koltuk başına ayrı çekim değil; dürüst etiket)
const KARE_ETIKET = { 'AI-b1-on': 'Ön bölümden görünüm', 'AI-b2-on': 'Orta-ön bölümden görünüm',
  'AI-b3-on': 'İkram dolabı yanından görünüm', 'AI-b4-on': 'Arka bölümden görünüm' };
// aynı görüntüyü ilk kullanan koltuk (dürüst etiket: «Bu görüntü X numaralı koltuktan»)
function kareSahibi(no) { const a = koltukKare(no)[0]; for (let i = 1; i < no; i++) if (koltukKare(i)[0] === a) return i; return no; }
const MODEL = 'model/kabin.glb';
const YERLESIM = 'model/yerlesim.json';
// Örnek fiyat: ozkaymak.com.tr ana sayfa «Popüler Seferler», Konya > Ankara, 30.11.2026. Başka fiyat uydurulmaz.
const FIYAT = 650;
const AX = -0.24;                                   // koridor ortası (tekli -1.20..-0.58, ikili 0.10..1.20)
const SIRA_Z = (s) => 2.3 + (s - 1) * 0.84;
const SIRA_SAYISI = 12;
// Örnek doluluk (gerçek sefer verisi yok). Boş = altın. Dolu koltukta cinsiyet: bay/bayan yanı kuralı için.
// 2026-12-01 Alican: sunumda dolu koltuk olmasın, hepsi seçilebilsin
const BOS = new Set(Array.from({ length: 36 }, (_, i) => i + 1));
const BAYAN = new Set([8, 13, 15, 20, 25, 27, 30, 36]);
const BOLUMLER = [
  { id: 'on-tekli', ad: 'Ön bölüm tekli', bolge: 'Ön bölüm', tur: 'tekli', s: [1, 4] },
  { id: 'on-ikili', ad: 'Ön bölüm ikili', bolge: 'Ön bölüm', tur: 'ikili', s: [1, 4] },
  { id: 'orta-tekli', ad: 'Orta bölüm tekli', bolge: 'Orta bölüm', tur: 'tekli', s: [5, 8] },
  { id: 'orta-ikili', ad: 'Orta bölüm ikili', bolge: 'Orta bölüm', tur: 'ikili', s: [5, 8] },
  { id: 'arka-tekli', ad: 'Arka bölüm tekli', bolge: 'Arka bölüm', tur: 'tekli', s: [9, 12] },
  { id: 'arka-ikili', ad: 'Arka bölüm ikili', bolge: 'Arka bölüm', tur: 'ikili', s: [9, 12] },
];
// Doğrusal renk (gölgelendiricide dokunun parlaklığıyla çarpılır). Df7: dolu mavi, boş altın, seçili krem.
const RENK = {
  dolu: new THREE.Color(0.10, 0.20, 0.62),
  bos: new THREE.Color(1.25, 0.62, 0.16),
  vurgu: new THREE.Color(1.6, 1.25, 0.85),
  soluk: new THREE.Color(0.05, 0.08, 0.22),
};

const $ = (s, k = document) => k.querySelector(s);
const P = new URLSearchParams(location.search);
const AN = P.has('an') ? Math.max(0, parseFloat(P.get('an')) || 0) : null;   // donuk ekran
const DEMO = AN !== null || P.get('demo') === '1';
const mobil = () => innerWidth < 760 && innerHeight > innerWidth;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- durum
const D = {
  mod: 'giris',          // giris | plan | bolum | koltuk | gez | ucus
  girisT: 0, girisHedef: 0,
  bolum: null, koltuk: null, hoverBolum: null, hoverKoltuk: null, onIzleme: null, onKoltuk: null,
  kaynak: 'plan',        // koltuğa nereden gelindi: plan | gez
  gez: { z: 2.5, yaw: 0, pitch: -0.08 },
  bak: { aktif: 'ileri', x: 0, y: 0, hx: 0, hy: 0 },
  cakT: -9, sonHoverDegisim: 0,
};
let saat = 0;
const olaylar = [];
const zamanla = (t, fn) => { olaylar.push({ t, fn }); olaylar.sort((a, b) => a.t - b.t); };

let renderer, sahne, kamera, kok;
const koltukNesne = {}, koltukMat = {}, koltukBilgi = {}, koltukMesh = [];
const grup = { ust: [], dis: [], sagDuvar: [], solDuvar: [], on: [], bant: [], bantSol: [], bantSag: [], cephe: [] };
let zeminSusu, planKaresi = null;
const kam = { pos: V(AX, 1.36, 0.95), hedef: V(AX, 1.30, 12.2), up: V(0, 1, 0), fov: 60 };
const onceki = { yon: V(0, 0, 1), pos: V() };
let bulanik = 0;
let netKalT = -1;         // bu saate kadar hareket bulanıklığı 0 (Df7 23,5–24,0 koltuktan dönüş net)
let ucus = null;          // {keys, sure, t0, ease, bitis}

// ---------------------------------------------------------------- saydamlık geçişleri (sim saatiyle)
const gecisler = new Map();
function soldur(el, hedef, sure) {
  const simdi = gecisler.get(el);
  const bas = simdi ? simdiOp(simdi) : (parseFloat(el.style.opacity) || 0);
  gecisler.set(el, { bas, hedef, t0: saat, sure: Math.max(1e-4, sure) });
}
function simdiOp(g) { return lerp(g.bas, g.hedef, clamp((saat - g.t0) / g.sure, 0, 1)); }
function gecisleriUygula() { for (const [el, g] of gecisler) { const o = simdiOp(g); el.style.opacity = o.toFixed(3); if (saat - g.t0 > g.sure + 0.05) gecisler.delete(el); } }

// ---------------------------------------------------------------- yol (Catmull-Rom, anahtar zamanlı)
function cr(a, b, c, d, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}
function crV(a, b, c, d, t, out) { return out.set(cr(a.x, b.x, c.x, d.x, t), cr(a.y, b.y, c.y, d.y, t), cr(a.z, b.z, c.z, d.z, t)); }
function yolDeger(keys, t, out) {
  const n = keys.length;
  if (t <= keys[0].t) return kopya(keys[0], out);
  if (t >= keys[n - 1].t) return kopya(keys[n - 1], out);
  let i = 0; while (i < n - 2 && keys[i + 1].t <= t) i++;
  const f = (t - keys[i].t) / (keys[i + 1].t - keys[i].t);
  const a = keys[Math.max(i - 1, 0)], b = keys[i], c = keys[i + 1], d = keys[Math.min(i + 2, n - 1)];
  crV(a.pos, b.pos, c.pos, d.pos, f, out.pos);
  crV(a.hedef, b.hedef, c.hedef, d.hedef, f, out.hedef);
  crV(a.up, b.up, c.up, d.up, f, out.up).normalize();
  out.fov = cr(a.fov, b.fov, c.fov, d.fov, f);
  return out;
}
function kopya(k, out) { out.pos.copy(k.pos); out.hedef.copy(k.hedef); out.up.copy(k.up).normalize(); out.fov = k.fov; return out; }
const K = (t, pos, hedef, up = V(0, 1, 0), fov = 50) => ({ t, pos, hedef, up, fov });
const simdiKey = () => K(0, kam.pos.clone(), kam.hedef.clone(), kam.up.clone(), kam.fov);

function ucusBaslat(keys, { sure, ease = easeOut, bitis } = {}) {
  keys = [simdiKey(), ...keys];
  ucus = { keys, sure: sure ?? keys[keys.length - 1].t, t0: saat, ease, bitis };
}

// ---------------------------------------------------------------- kamera anahtarları
function planKam() {
  const m = mobil();
  const c = new THREE.PerspectiveCamera(m ? 40 : 34, innerWidth / innerHeight, 0.1, 400);
  const tilt = THREE.MathUtils.degToRad(57);
  // masaüstü: kapı (+x) tarafından, otobüs yatay (ön sağda). mobil: önden, otobüs dikey (Df8CS: plan 90° dönük).
  const d = m ? V(0, Math.sin(tilt), -Math.cos(tilt)) : V(Math.cos(tilt), Math.sin(tilt), 0);
  const hedef = V(0, 0.3, 5.8);
  const kos = [];
  for (const x of [-1.25, 1.25]) for (const y of [0, 1.3]) for (const z of [-0.75, 12.3]) kos.push(V(x, y, z));
  const olc = (D) => {
    c.position.copy(hedef).addScaledVector(d, D); c.up.set(0, 1, 0); c.lookAt(hedef); c.updateMatrixWorld();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const k of kos) { const p = k.clone().project(c); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    return { w: (x1 - x0) / 2, h: (y1 - y0) / 2, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };
  const hedefOran = m ? 0.56 : 0.93;          // Df7: halka görünen genişliğin %92,5'i (piksel ölçümü); halka = otobüs + dış pay
  let lo = 3, hi = 120;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; const r = olc(mid); (m ? r.h : r.w) > hedefOran ? (lo = mid) : (hi = mid); }
  const D0 = (lo + hi) / 2;
  // merkez: Df7 y ~%45, Df8CS y ~%40 (ekran üstünden)
  const istenenY = m ? 1 - 2 * 0.43 : 1 - 2 * 0.47;
  for (let i = 0; i < 4; i++) {
    const r = olc(D0);
    const halfH = D0 * Math.tan(THREE.MathUtils.degToRad(c.fov / 2));
    const sag = V(1, 0, 0).applyQuaternion(c.quaternion), ust = V(0, 1, 0).applyQuaternion(c.quaternion);
    hedef.addScaledVector(sag, r.cx * halfH * c.aspect).addScaledVector(ust, (r.cy - istenenY) * halfH);
  }
  if (zeminSusu) { const yat = V(d.x, 0, d.z).normalize(); zeminSusu.position.set(0, -0.36, 5.8).addScaledVector(yat, -0.95); }
  return K(0, hedef.clone().addScaledVector(d, D0), hedef.clone(), V(0, 1, 0), c.fov);
}

function girisKeys() {
  const pk = planKam();
  const m = mobil();
  // 4,75: hızlı yükseliş, otobüs ekranı dolduruyor (Df7: salon büyük ve bulanık); plan yönüne dönüş burada biter
  const ara = m ? V(AX, 9.5, 4.2) : V(AX + 1.6, 7.2, 6.0);
  const araHedef = V(AX * 0.5, 0, m ? 6.4 : 6.0);
  const araUst = m ? V(0, 0.35, 1) : V(-1, 0.35, 0.12);
  const yakin = pk.hedef.clone().lerp(pk.pos, 0.78);
  return [
    K(0.00, V(AX, 1.36, 0.95), V(AX, 1.30, 12.2), V(0, 1, 0), 60),
    K(0.50, V(AX, 1.36, 1.12), V(AX, 1.30, 12.2), V(0, 1, 0), 60),
    K(1.00, V(AX, 1.38, 2.00), V(AX, 1.26, 12.2), V(0, 1, 0), 60),
    K(1.50, V(AX, 1.45, 3.40), V(AX, 1.18, 12.2), V(0, 1, 0), 58),
    K(2.00, V(AX, 1.48, 4.50), V(AX + 0.05, 1.0, 12.2), V(0, 1, 0), 56),
    K(3.00, V(AX, 1.42, 5.60), V(AX + 0.25, 0.85, 12.2), V(0, 1, 0), 54),
    K(3.75, V(AX, 1.40, 6.30), V(AX + 0.30, 0.70, 11.6), V(0, 1, 0), 54),
    K(4.00, V(AX, 1.42, 6.70), V(AX, 0.10, 8.60), V(0, 0.7, 0.7), 54),
    K(4.25, V(AX, 1.60, 7.10), V(AX, 0.00, 7.50), V(0, 0.25, 1), 58),
    K(4.50, V(AX, 2.70, 7.29), V(AX, 0.00, 7.30), V(0, 0, 1), 60),
    K(4.62, V(AX, 2.95, 7.29), V(AX, 0.00, 7.30), V(0, 0, 1), 60),
    K(4.75, ara, araHedef, araUst, 50),
    K(5.00, yakin, pk.hedef, pk.up, pk.fov),
    K(5.25, pk.pos, pk.hedef, pk.up, pk.fov),
  ];
}
let GK = null;

function bolumKutu(b) {
  const x = b.tur === 'tekli' ? [-1.19, -0.57] : [0.09, 1.19];
  return { x, z: [SIRA_Z(b.s[0]) - 0.30, SIRA_Z(b.s[1]) + 0.66], y: [0, 1.1] };
}
function cepheKam(b) {
  // Df7 13,0 «bölüm cephesi»: bölüm karşıdan, yatay. Otobüste: koridorun öbür yanından bölümün koltuk dizisine bakış;
  // önde karşı taraf koltukları (Df7 alt mavi sıralar), üstte raf LED bandı, altta bölüm bandı.
  const zm = (SIRA_Z(b.s[0]) + SIRA_Z(b.s[1])) / 2, m = mobil();
  const yon = b.tur === 'tekli' ? -1 : 1;                       // bakış yönü (x)
  const px = yon > 0 ? -0.86 : 0.62;
  return K(0, V(px, 1.46, zm - (m ? 1.7 : 0.95)), V(px + yon * 1.6, 0.8, zm + (m ? 0.35 : 0.25)), V(0, 1, 0), m ? 74 : 54);
}
function bolumDalisKeys(b, sure) {
  const k = bolumKutu(b), zm = (k.z[0] + k.z[1]) / 2;
  const ck = cepheKam(b), f = sure / 1.75, pk = planKam();
  const yon = b.tur === 'tekli' ? -1 : 1;
  return [
    K(0.25 * f, pk.pos.clone().lerp(V(AX, 6.0, zm), 0.5), pk.hedef.clone().lerp(V(AX, 0.3, zm), 0.6), V(0, 0.75, 0.6), pk.fov + 4),
    K(0.60 * f, V(AX, 3.6, zm - 0.25), V(AX + yon * 0.25, 0.3, zm), V(yon * 0.6, 0.25, 0.6), 50),
    K(1.10 * f, V((AX + ck.pos.x) / 2, 2.15, zm - 0.8), V(yon * 0.7, 0.55, zm + 0.1), V(0, 1, 0), 54),
    K(1.45 * f, ck.pos.clone().add(V(0, 0.1, -0.15)), ck.hedef, V(0, 1, 0), ck.fov),
    K(sure, ck.pos, ck.hedef, ck.up, ck.fov),
  ];
}
function koltukGoz(no) {
  const k = koltukBilgi[no];
  // FOTO kapalı: göz biraz geride ve yukarıda, önündeki koltuk ekranı kaplamasın
  return FOTO ? { pos: V(k.x, 1.2, k.z + 0.12), hedef: V(k.x, 1.08, k.z - 3) } : { pos: V(k.x, 1.32, k.z + 0.32), hedef: V(k.x, 1.1, k.z - 3) };
}
function koltukDalisKeys(no, sure) {
  // Df7 14,0–15,5: koltuğa dalış, karşıdan-üstten yakın, yanına süzülme, yerinde 180° savrulma, oturan göz.
  const k = koltukBilgi[no], f = sure / 1.5, yan = k.taraf === 'tekli' ? 1 : -1;
  const g = koltukGoz(no);
  return [
    K(0.25 * f, V((k.x + AX) / 2, 1.9, k.z - 1.1), V(k.x, 0.55, k.z), V(0, 1, 0), 50),
    K(0.50 * f, V(k.x, 2.02, k.z - 0.42), V(k.x, 0.42, k.z + 0.12), V(0, 1, 0), 50),
    K(1.00 * f, V(k.x + yan * 0.2, 1.92, k.z - 0.34), V(k.x, 0.5, k.z + 0.1), V(0, 1, 0), 52),
    K(1.25 * f, V(k.x + yan * 0.08, 1.42, k.z - 0.02), V(k.x + yan * 3, 1.2, k.z - 0.6), V(0, 1, 0), 56),
    K(sure, g.pos, g.hedef, V(0, 1, 0), FOTO ? 58 : 66),
  ];
}
// FOTO kapalıyken koltukta serbest bakış: D.bak.x → sağa/sola dönüş, D.bak.y → yukarı/aşağı (3D modelde, koltuğun gözünden)
function koltukBakKam() {
  const g = koltukGoz(D.koltuk), b = D.bak, yaw = b.x * 1.4, pitch = Math.atan2(g.hedef.y - g.pos.y, g.pos.z - g.hedef.z) - b.y * 0.6;
  const dir = V(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  return K(0, g.pos, g.pos.clone().add(dir), V(0, 1, 0), 66);
}
function gezKam() {
  const g = D.gez, dir = V(Math.sin(g.yaw) * Math.cos(g.pitch), Math.sin(g.pitch), Math.cos(g.yaw) * Math.cos(g.pitch));
  const pos = V(AX, 1.56, g.z);
  return K(0, pos, pos.clone().add(dir), V(0, 1, 0), mobil() ? 70 : 62);
}

// ---------------------------------------------------------------- sahne kurulumu
async function basla() {
  const tuval = $('#tuval');
  renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, AN !== null ? 1 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x04050a);
  kamera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.03, 400);
  boyutla();

  const [yer, buf] = await Promise.all([
    fetch(YERLESIM).then((r) => r.json()),
    getir(MODEL, (o) => { $('#y-oran').textContent = Math.round(o * 100) + '%'; }),
    document.fonts.load('900 40px Montserrat').catch(() => {}),
  ]);
  for (const k of yer.koltuklar) koltukBilgi[k.no] = { no: k.no, sira: k.sira, taraf: k.taraf, x: k.x_m, z: k.z_m };
  const gltf = await new Promise((ok, no) => new GLTFLoader().parse(buf, './model/', ok, no));
  kok = gltf.scene;
  kok.traverse((o) => {
    const n = o.name || '';
    const m = /^koltuk_(\d+)$/.exec(n);
    if (m) {
      const no = +m[1]; koltukNesne[no] = o; koltukMat[no] = [];
      o.traverse((c) => { if (c.isMesh) { c.material = boyaliMalzeme(c.material); koltukMat[no].push(c.material); c.userData.no = no; koltukMesh.push(c); } });
    }
    if (n === 'tavan' || n === 'raf_sag' || n === 'raf_sol') grup.ust.push(o);
    if (n.startsWith('dis_')) grup.dis.push(o);
    if (n === 'duvar_sag' || n.startsWith('cam_sag')) grup.sagDuvar.push(o);
    if (n === 'duvar_sol' || n.startsWith('cam_sol')) grup.solDuvar.push(o);
    if (n === 'on' || n === 'on_cam' || n === 'tabela') grup.on.push(o);
  });
  sahne.add(kok);
  susle();
  koltukRenkleri();
  GK = girisKeys();
  arayuzKur();
  $('#yukleme').style.opacity = '0'; setTimeout(() => $('#yukleme').remove(), 500);

  // Denetim/test kancası (yalnız okuma ve adım): ?test=1
  if (P.get('test') === '1') window.__bilet = { D, adim, koltukBilgi, BOS, cizgiler: () => cizgiler, izdusum, V };
  if (AN !== null) document.body.classList.add('an-kare');
  if (DEMO) demoSenaryo();
  else derinBaglanti();
  if (AN !== null) {
    const dt = 1 / 60;
    while (saat < AN - 1e-6) adim(Math.min(dt, AN - saat), false);
    adim(0, true);
    await fotoHazir();
    adim(0, true);
    document.title = 'HAZIR';
    window.__hazir = true;
    return;
  }
  let son = performance.now();
  const dongu = (s) => { const dt = Math.min(0.05, (s - son) / 1000); son = s; adim(dt, true); requestAnimationFrame(dongu); };
  requestAnimationFrame(dongu);
}

async function getir(url, ilerleme) {
  const r = await fetch(url);
  const toplam = +r.headers.get('content-length') || 0;
  if (!r.body || !toplam) return r.arrayBuffer();
  const rd = r.body.getReader(); const par = []; let al = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; par.push(value); al += value.length; ilerleme(al / toplam); }
  const out = new Uint8Array(al); let o = 0; for (const p of par) { out.set(p, o); o += p.length; }
  return out.buffer;
}

function boyutla() {
  renderer.setSize(innerWidth, innerHeight, false);
  kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix();
  if (kok) { GK = girisKeys(); if (D.mod === 'plan') { kopya(planKam(), kam); kamUygula(); cizgileriHesapla(); } }
}

// ---------- doku yardımcıları
function tuvalDoku(w, h, ciz) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); ciz(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function duzlem(w, h, doku, { saydam = true, ek = false } = {}) {
  const m = new THREE.MeshBasicMaterial({ map: doku, transparent: saydam, depthWrite: !ek, side: THREE.DoubleSide,
    blending: ek ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
}
function bantYazi(g, w, h, parcalar, { zemin = '#101522', boyut = 0.56 } = {}) {
  g.fillStyle = zemin; g.fillRect(0, 0, w, h);
  g.textBaseline = 'middle';
  let x = h * 0.6;
  while (x < w) {
    for (const [metin, kalin, renk] of parcalar) {
      g.font = `${kalin ? 900 : 600} ${Math.round(h * boyut)}px Montserrat`;
      g.fillStyle = renk || '#fff';
      if ('letterSpacing' in g) g.letterSpacing = `${Math.round(h * 0.06)}px`;
      g.fillText(metin, x, h * 0.53);
      x += g.measureText(metin).width + h * 0.5;
    }
    x += h * 1.4;
  }
}

function susle() {
  // Raf önü LED bantları (Df7 «COURTSIDE FROM $1,450» bantları)
  const bolgeler = [['ÖN BÖLÜM', 1, 4], ['ORTA BÖLÜM', 5, 8], ['ARKA BÖLÜM', 9, 12]];
  for (const [taraf, x, ry] of [['sol', -0.636, Math.PI / 2], ['sag', 0.636, -Math.PI / 2]]) {
    for (const [ad, s0, s1] of bolgeler) {
      const z0 = SIRA_Z(s0) - 0.4, z1 = SIRA_Z(s1) + 0.44, L = z1 - z0;
      const baslik = taraf === 'sol' ? 'TEKLİ KOLTUK' : ad;
      const dok = tuvalDoku(1600, 52, (g, w, h) => bantYazi(g, w, h, [[baslik, true], [`${FIYAT} TL'DEN`, false, '#d9dde8'], ['•', false, '#8d93a6'], ['ÖZKAYMAK', true], ['•', false, '#8d93a6']]));
      dok.wrapS = THREE.RepeatWrapping; dok.repeat.x = L / 3.1;
      const p = duzlem(L, 0.1, dok, { saydam: false });
      p.position.set(x, 1.6, (z0 + z1) / 2); p.rotation.y = ry;
      sahne.add(p); grup.bant.push(p); (taraf === 'sol' ? grup.bantSol : grup.bantSag).push(p);
    }
  }
  // Arka duvar yolcu ekranı (Df7 skor tabelası «HALDEN RAVENS VS ATLAS / TONIGHT 7:30 PM»)
  const ekran = duzlem(1.12, 0.40, tuvalDoku(1120, 400, (g, w, h) => {
    g.fillStyle = '#070a12'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.font = '900 92px Montserrat'; g.fillText('KONYA → ANKARA', w / 2, h * 0.34);
    g.font = '700 54px Montserrat'; g.fillStyle = '#e7b15e'; g.fillText('BUGÜN 19:30', w / 2, h * 0.62);
    g.fillStyle = '#152454'; g.fillRect(0, h * 0.8, w, h * 0.2);
    g.font = '800 30px Montserrat'; g.fillStyle = '#fff'; g.fillText('KONYA > ANKARA  ·  BUGÜN 19:30  ·  ÖZKAYMAK', w / 2, h * 0.9);
  }), { saydam: false });
  ekran.position.set(0, 1.55, 12.14); ekran.rotation.y = Math.PI; sahne.add(ekran); grup.bant.push(ekran);
  // Koridor zemini logo (Df7 orta daire logosu)
  const logo = duzlem(0.62, 0.62, tuvalDoku(512, 512, (g, w) => {
    g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, Math.PI * 2); g.fillStyle = '#21396a'; g.fill();
    g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.font = '900 66px Montserrat'; g.fillText('ÖZKAYMAK', w / 2, w / 2);
    g.font = '700 26px Montserrat'; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('KONYA · ANKARA', w / 2, w / 2 + 62);
  }));
  logo.rotation.x = -Math.PI / 2; logo.rotation.z = Math.PI; logo.position.set(AX, 0.018, 7.3); sahne.add(logo);

  // Plan zemini: dış halka (kesik çizgi) + dışa doğru ışık hüzmeleri (Df7 plan)
  const W = 9.6, H = 16.4, pw = 1024, ph = Math.round(pw * H / W), ppm = pw / W;
  zeminSusu = duzlem(W, H, tuvalDoku(pw, ph, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, pw, ph);
    const cx = pw / 2, cy = ph / 2;
    const parla = g.createRadialGradient(cx, cy, 10, cx, cy, ppm * 7);
    parla.addColorStop(0, 'rgba(120,140,210,.42)'); parla.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = parla; g.fillRect(0, 0, pw, ph);
    const rx = 4.4 * ppm, ry = 7.5 * ppm, bx = 1.35 * ppm, by = 6.75 * ppm;
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2 + 0.035;
      const ex = Math.cos(a), ey = Math.sin(a);
      const k = Math.min(bx / Math.abs(ex || 1e-6), by / Math.abs(ey || 1e-6));
      const x0 = cx + ex * k, y0 = cy + ey * k, x1 = cx + ex * rx * 0.97, y1 = cy + ey * ry * 0.97;
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, 'rgba(225,232,255,.0)'); gr.addColorStop(0.18, 'rgba(225,232,255,.30)'); gr.addColorStop(1, 'rgba(225,232,255,0)');
      g.strokeStyle = gr; g.lineWidth = 7 + 10 * Math.abs(ey); g.lineCap = 'round';
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    g.save(); g.setLineDash([26, 18]); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.62)';
    g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.stroke(); g.restore();
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.12)';
    g.beginPath(); g.ellipse(cx, cy, rx * 0.93, ry * 0.95, 0, 0, Math.PI * 2); g.stroke();
  }), { ek: true });
  zeminSusu.rotation.x = -Math.PI / 2; zeminSusu.position.set(0, -0.36, 5.8);
  zeminSusu.material.opacity = 0; sahne.add(zeminSusu); planKam();
}

function cepheTabelaKur(b) {
  for (const p of grup.cephe) { sahne.remove(p); p.material.map.dispose(); }
  grup.cephe.length = 0;
  // Df7 13,0: bölümün altında «LOWER BOWL FROM $240» bandı. Otobüste: bölümün koridor kenarında, zeminde.
  const z0 = SIRA_Z(b.s[0]) - 0.4, z1 = SIRA_Z(b.s[1]) + 0.5, L = z1 - z0;
  const dok = tuvalDoku(2400, 120, (g, w, h) => bantYazi(g, w, h,
    [[b.bolge.toLocaleUpperCase('tr-TR'), true], [`${FIYAT} TL'DEN`, false, '#d9dde8'], ['•', false, '#8d93a6']], { zemin: '#24272f', boyut: 0.52 }));
  const alt = duzlem(L, L * 120 / 2400, dok, { saydam: false });
  const tek = b.tur === 'tekli';
  alt.position.set(tek ? -0.565 : 0.085, L * 60 / 2400 + 0.005, (z0 + z1) / 2); alt.rotation.y = tek ? Math.PI / 2 : -Math.PI / 2;
  alt.renderOrder = 2; sahne.add(alt); grup.cephe.push(alt);
}

const KAR = { value: 0.8 };
function boyaliMalzeme(m0) {
  const m = m0.clone();
  m.userData.renk = { value: new THREE.Color(1, 1, 1) };
  m.userData.kar = { value: 0 };   // koltuk başına boya oranı: 0 = modelin kendi kumaş rengi (koltukRenkleri ayarlar)
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRenk = m.userData.renk; sh.uniforms.uKar = m.userData.kar;
    sh.fragmentShader = 'uniform vec3 uRenk;' + String.fromCharCode(10) + 'uniform float uKar;' + String.fromCharCode(10) + sh.fragmentShader.replace('#include <map_fragment>',
      '#include <map_fragment>' + String.fromCharCode(10) + 'float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = mix(diffuseColor.rgb, uRenk * (0.22 + 1.25 * lum), uKar);');
  };
  m.customProgramCacheKey = () => 'boyali';
  return m;
}
function goster(liste, v) { for (const o of liste) o.visible = v; }
function gorunurluk(on) {
  // on: { ust, dis, sag, sol, onBolum, bant, zemin }
  goster(grup.ust, on.ust); goster(grup.bant, on.ust);
  goster(grup.dis, on.dis); goster(grup.sagDuvar, on.sag); goster(grup.solDuvar, on.sol); goster(grup.on, on.onBolum);
  goster(grup.cephe, !!on.cephe);
  zeminSusu.visible = on.zemin > 0.001; zeminSusu.material.opacity = on.zemin;
}

function koltukRenkleri() {
  for (const no in koltukMat) {
    const n = +no;
    let r = BOS.has(n) ? RENK.bos : RENK.dolu;
    if (D.mod === 'bolum' || (D.mod === 'ucus' && D.bolum)) {
      const b = D.bolum; const k = koltukBilgi[n];
      const ic = b && k.sira >= b.s[0] && k.sira <= b.s[1] && ((b.tur === 'tekli') === (k.taraf === 'tekli'));
      if (!ic && !BOS.has(n)) r = RENK.soluk;
    }
    const vurgu = n === D.hoverKoltuk || n === D.koltuk;
    if (vurgu) r = RENK.vurgu;
    // 2026-12-01 Alican: boş koltuklar orijinal kumaş renginde (sarı boya yok); yalnız vurgulu/dolu/soluk boyanır
    const oran = vurgu ? 0.55 : r === RENK.bos ? 0 : KAR.value;
    for (const m of koltukMat[no]) { m.userData.renk.value.copy(r); m.userData.kar.value = oran; }
  }
}

// ---------------------------------------------------------------- ana adım
function adim(dt, ciz) {
  saat += dt;
  while (olaylar.length && olaylar[0].t <= saat + 1e-6) olaylar.shift().fn();

  if (D.mod === 'giris') {
    if (!DEMO) D.girisT = lerp(D.girisT, D.girisHedef, 1 - Math.exp(-dt * 7));
    yolDeger(GK, D.girisT, kam);
    if (D.girisT > 5.22 && !DEMO) planaGir();
  } else if (ucus) {
    const u = clamp((saat - ucus.t0) / ucus.sure, 0, 1);
    yolDeger(ucus.keys, ucus.ease(u) * ucus.keys[ucus.keys.length - 1].t, kam);
    if (u >= 1) { const b = ucus.bitis; ucus = null; b && b(); }
  } else if (D.mod === 'gez') {
    kopya(gezKam(), kam);
  } else if (D.mod === 'koltuk' && !FOTO && D.koltuk) {
    kopya(koltukBakKam(), kam);
  }
  sahneDurumu();
  kamUygula();
  hareketBulanikligi(dt);
  arayuzGuncelle();
  if (ciz) renderer.render(sahne, kamera);
}

function sahneDurumu() {
  const m = mobil();
  if (D.mod === 'giris') {
    const t = D.girisT;
    gorunurluk({ ust: t < 4.3, bant: true, dis: t < 4.62, sag: m || t < 4.7, sol: true, onBolum: t < 4.62, zemin: sstep(4.7, 5.25, t) });
    sahne.background.setHex(0x04050a);
    return;
  }
  const planda = D.mod === 'plan' || (D.mod === 'ucus' && D.hedefMod === 'plan');
  const gezden = D.kaynak === 'gez' && (D.mod === 'koltuk' || (D.mod === 'ucus' && D.hedefMod === 'koltuk'));
  const ic = D.mod === 'gez' || (D.mod === 'ucus' && D.hedefMod === 'gez') || gezden;
  if (ic) { gorunurluk({ ust: true, dis: true, sag: true, sol: true, onBolum: true, zemin: 0 }); return; }
  // plan / bölüm / koltuk. Tavanın üstündeyken tavansız ve dış ortam kapalı (Df7: zemin siyah).
  const yuk = kam.pos.y, koltuga = D.mod === 'koltuk' || D.hedefMod === 'koltuk';
  const icte = yuk < 1.62 && !planda;
  gorunurluk({ ust: icte && (!koltuga || !FOTO), dis: icte, sag: m || yuk < 3.6, sol: true, onBolum: icte,
    cephe: !planda, zemin: clamp((yuk - 2.6) / 2.5, 0, 1) });
  if (D.bolum && !planda && icte) goster(D.bolum.tur === 'tekli' ? grup.bantSag : grup.bantSol, false);
  KAR.value = 0.5 + 0.35 * clamp((yuk - 1.8) / 3, 0, 1);
}

function kamUygula() {
  kamera.position.copy(kam.pos); kamera.up.copy(kam.up); kamera.lookAt(kam.hedef);
  if (Math.abs(kamera.fov - kam.fov) > 1e-3) { kamera.fov = kam.fov; kamera.updateProjectionMatrix(); }
  kamera.updateMatrixWorld();
}
function hareketBulanikligi(dt) {
  const yon = kam.hedef.clone().sub(kam.pos).normalize();
  let hedef = 0;
  if (dt > 0) {
    const aci = THREE.MathUtils.radToDeg(yon.angleTo(onceki.yon)) / (dt * 60);
    const uz = Math.max(0.6, kam.pos.distanceTo(kam.hedef));
    const yer = kam.pos.distanceTo(onceki.pos) / uz / (dt * 60);
    hedef = clamp(aci * 1.25 + yer * 38 - 0.6, 0, 10);
    bulanik = lerp(bulanik, hedef, 0.5);
  }
  onceki.yon.copy(yon); onceki.pos.copy(kam.pos);
  if (saat < netKalT) bulanik = 0;
  const b = bulanik < 0.25 ? 0 : bulanik;
  const f = b ? `blur(${b.toFixed(2)}px)` : '';
  if (renderer.domElement.style.filter !== f) renderer.domElement.style.filter = f;
}

// ---------------------------------------------------------------- arayüz
const UI = {};
function arayuzKur() {
  UI.baslik = $('.giris-baslik'); UI.kaydir = $('.kaydir'); UI.ipucu = $('#ipucu'); UI.svg = $('#plan-cizgi');
  UI.cubuk = $('#bolum-cubugu'); UI.kart = $('#koltuk-karti'); UI.foto = $('#foto'); UI.fa = $('#foto-a'); UI.fb = $('#foto-b');
  UI.planKare = $('#plan-kare'); UI.tabela = $('#foto-tabela'); UI.kareEtiket = $('#kare-etiket');
  if (DEMO) { const im = document.createElement('div'); im.id = 'imlec'; im.innerHTML = '<svg width="20" height="26" viewBox="0 0 20 26"><path d="M1 1v20l5-5 4 9 3-1-4-9h7z" fill="#fff" stroke="#000" stroke-width="1.2"/></svg>'; im.style.cssText = 'position:fixed;z-index:30;left:0;top:0;pointer-events:none;display:none'; document.body.appendChild(im); UI.imlec = im; }

  addEventListener('resize', boyutla);
  addEventListener('scroll', () => {
    if (D.mod !== 'giris' || DEMO) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    D.girisHedef = clamp(scrollY / Math.max(1, max), 0, 1) * 5.25;
  }, { passive: true });
  addEventListener('wheel', (e) => {
    if (DEMO) return;
    if (D.mod === 'plan' && e.deltaY < -40) { girisDon(); return; }
    if (D.mod === 'gez') { gezIlerle(e.deltaY * 0.0045); }
  }, { passive: true });
  addEventListener('keydown', (e) => {
    if (D.mod === 'gez') {
      if (e.key === 'ArrowUp' || e.key === 'w') gezIlerle(0.35);
      if (e.key === 'ArrowDown' || e.key === 's') gezIlerle(-0.35);
      if (e.key === 'ArrowLeft') D.gez.yaw += 0.15;
      if (e.key === 'ArrowRight') D.gez.yaw -= 0.15;
    }
    if (e.key === 'Escape') { if (!$('#odeme').classList.contains('gizli')) odemeKapat(); else if (D.mod === 'koltuk') digerKoltuklar(); else if (D.mod === 'bolum') tumBolumler(); }
  });

  const s = $('#sahne');
  let bas = null;
  s.addEventListener('pointerdown', (e) => { bas = { x: e.clientX, y: e.clientY, t: performance.now(), hx: D.bak.hx, hy: D.bak.hy, yaw: D.gez.yaw, pitch: D.gez.pitch, surukle: false }; });
  addEventListener('pointermove', (e) => {
    if (DEMO) return;
    if (bas) {
      const dx = e.clientX - bas.x, dy = e.clientY - bas.y;
      if (Math.hypot(dx, dy) > 6) bas.surukle = true;
      if (bas.surukle && D.mod === 'koltuk') bakSurukle(bas, dx, dy);
      if (bas.surukle && D.mod === 'gez') { D.gez.yaw = bas.yaw - dx * 0.004; D.gez.pitch = clamp(bas.pitch + dy * 0.003, -0.9, 0.7); }
    }
    if (e.pointerType === 'mouse' && !(bas && bas.surukle)) uzerinde(e.clientX, e.clientY, false);
  });
  addEventListener('pointerup', (e) => {
    if (!bas) return;
    const tik = !bas.surukle; bas = null;
    if (DEMO || !tik || e.target.closest?.('.hap,.ust,.odeme')) return;
    if (D.mod === 'koltuk') return;
    if (e.pointerType !== 'mouse') { dokun(e.clientX, e.clientY); return; }
    uzerinde(e.clientX, e.clientY, false);
    if (D.mod === 'plan' && D.hoverBolum) bolumSec(D.hoverBolum);
    else if ((D.mod === 'bolum' || D.mod === 'gez') && D.hoverKoltuk && BOS.has(D.hoverKoltuk)) koltukSec(D.hoverKoltuk);
  });

  $('[data-geri="plan"]').addEventListener('click', () => tumBolumler());
  $('[data-geri="bolum"]').addEventListener('click', () => digerKoltuklar());
  $('[data-al]').addEventListener('click', odemeAc);
  document.querySelectorAll('[data-mod]').forEach((b) => b.addEventListener('click', () => modSec(b.dataset.mod)));
  document.querySelectorAll('[data-kapat]').forEach((b) => b.addEventListener('click', odemeKapat));
  document.querySelectorAll('input[name="cins"]').forEach((r) => r.addEventListener('change', odemeKontrol));
  $('[data-o-tamam]').addEventListener('click', odemeTamam);
}

// Mobil: ilk dokunuş vurgu + alt kart, ikinci dokunuş seçim (Df8CS 4.5 / 5.25)
function dokun(x, y) {
  if (D.mod === 'plan') {
    const b = bolumBul(x, y);
    if (!b) { D.onIzleme = null; D.hoverBolum = null; UI.cubuk.classList.add('gizli'); return; }
    if (D.onIzleme === b) { bolumSec(b); return; }
    D.onIzleme = b; D.hoverBolum = b; D.ipucuNokta = { x, y }; onIzlemeGoster(b);
  } else if (D.mod === 'bolum' || D.mod === 'gez') {
    const no = koltukBul(x, y);
    if (!no) { D.onKoltuk = null; D.hoverKoltuk = null; koltukRenkleri(); return; }
    if (D.onKoltuk === no && BOS.has(no)) { koltukSec(no); return; }
    D.onKoltuk = no; D.hoverKoltuk = no; D.ipucuNokta = { x, y }; koltukRenkleri();
  }
}
function uzerinde(x, y) {
  if (D.mod === 'plan') {
    const b = bolumBul(x, y);
    if (b !== D.hoverBolum) { D.hoverBolum = b; D.sonHoverDegisim = saat; }
    D.ipucuNokta = { x, y };
    $('#sahne').style.cursor = b ? 'pointer' : '';
  } else if (D.mod === 'bolum' || D.mod === 'gez') {
    const no = koltukBul(x, y);
    if (no !== D.hoverKoltuk) { D.hoverKoltuk = no; koltukRenkleri(); }
    D.ipucuNokta = { x, y };
    $('#sahne').style.cursor = no && BOS.has(no) ? 'pointer' : (D.mod === 'gez' ? 'grab' : '');
  }
}

// plan bölüm çerçeveleri (izdüşüm dışbükey zarf)
let cizgiler = [];
function izdusum(v) { const p = v.clone().project(kamera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight, z: p.z }; }
function zarf(nok) {
  nok = nok.slice().sort((a, b) => a.x - b.x || a.y - b.y);
  const cap = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const alt = [], ust = [];
  for (const p of nok) { while (alt.length >= 2 && cap(alt[alt.length - 2], alt[alt.length - 1], p) <= 0) alt.pop(); alt.push(p); }
  for (const p of nok.slice().reverse()) { while (ust.length >= 2 && cap(ust[ust.length - 2], ust[ust.length - 1], p) <= 0) ust.pop(); ust.push(p); }
  return alt.slice(0, -1).concat(ust.slice(0, -1));
}
function kutuZarf(x, y, z) {
  const n = [];
  for (const a of x) for (const b of y) for (const c of z) n.push(izdusum(V(a, b, c)));
  return zarf(n);
}
function cizgileriHesapla() {
  cizgiler = BOLUMLER.map((b) => { const k = bolumKutu(b); return { b, z: kutuZarf(k.x, k.y, k.z) }; });
  UI.svg.innerHTML = cizgiler.map((c) => `<polygon class="bolum" data-b="${c.b.id}" points="${c.z.map((p) => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ')}"/>`).join('');
}
function icinde(p, poly) {
  let ic = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) ic = !ic;
  }
  return ic;
}
function bolumBul(x, y) {
  // önce kameraya yakın olan (masaüstünde ikili, mobilde ön)
  const sira = cizgiler.slice().sort((a, b) => yakinlik(b.b) - yakinlik(a.b));
  for (const c of sira) if (icinde({ x, y }, c.z)) return c.b;
  return null;
}
function yakinlik(b) { const k = bolumKutu(b); return -V((k.x[0] + k.x[1]) / 2, 0.5, (k.z[0] + k.z[1]) / 2).distanceTo(kamera.position); }
const ray = new THREE.Raycaster();
function koltukBul(x, y) {
  ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), kamera);
  const hedefler = D.mod === 'bolum' && D.bolum ? koltukMesh.filter((m) => bolumde(m.userData.no, D.bolum)) : koltukMesh;
  const h = ray.intersectObjects(hedefler, false)[0];
  if (!h || (D.mod === 'gez' && h.distance > 6)) return null;
  return h.object.userData.no;
}
function bolumde(no, b) { const k = koltukBilgi[no]; return k.sira >= b.s[0] && k.sira <= b.s[1] && ((b.tur === 'tekli') === (k.taraf === 'tekli')); }
function bolumBos(b) { return [...BOS].filter((n) => bolumde(n, b)).length; }
function koltukAdi(no) { const k = koltukBilgi[no]; return { sira: k.sira, yer: k.taraf === 'tekli' ? 'tekli' : k.taraf === 'ikili-cam' ? 'cam kenarı' : 'koridor', bolum: BOLUMLER.find((b) => bolumde(no, b)) }; }

function ipucuGoster(baslik, alt, x, y, hizala = 'sol') {
  const el = UI.ipucu;
  el.querySelector('b').textContent = baslik; el.querySelector('span').innerHTML = alt;
  el.classList.add('acik');
  const w = el.offsetWidth, h = el.offsetHeight;
  let lx = hizala === 'orta' ? x - w / 2 : x - w + 26, ly = y - h - 12;
  lx = clamp(lx, 8, innerWidth - w - 8); ly = clamp(ly, 8, innerHeight - h - 8);
  el.style.transform = `translate(${lx}px,${ly}px)`;
}
function ipucuGizle() { UI.ipucu.classList.remove('acik'); UI.ipucu.style.transform = 'translate(-9999px,0)'; }

function arayuzGuncelle() {
  const body = document.body;
  for (const m of ['giris', 'plan', 'bolum', 'koltuk', 'gez', 'ucus']) body.classList.toggle('mod-' + m, D.mod === m);
  // S1 başlık: 0,75 sn'de saydamlaşır, 1,0'da yok (Df7)
  const t = D.mod === 'giris' ? D.girisT : 9;
  const op = 1 - sstep(0.55, 1.0, t);
  UI.baslik.style.opacity = op.toFixed(3);
  UI.baslik.style.filter = op < 0.999 ? `blur(${((1 - op) * 7).toFixed(1)}px)` : '';
  UI.baslik.style.transform = `scale(${(1 + (1 - op) * 0.18).toFixed(3)})`;
  UI.kaydir.style.opacity = (1 - sstep(0.3, 0.75, t)).toFixed(3);

  // plan çerçeveleri
  const planda = D.mod === 'plan';
  UI.svg.style.display = planda || D.mod === 'bolum' ? '' : 'none';
  if (planda) {
    const cak = !D.hoverBolum && ((saat - D.cakT) < 0.28);
    UI.svg.classList.toggle('cak', cak);
    if (!DEMO && !D.hoverBolum && saat - D.cakT > 1.0 && saat - D.sonHoverDegisim > 0.15) D.cakT = saat;
    zeminSusu.material.opacity = cak ? 1.25 : 1;
    UI.svg.querySelectorAll('.bolum').forEach((p) => p.classList.toggle('vurgu', D.hoverBolum && p.dataset.b === D.hoverBolum.id));
    UI.svg.querySelectorAll('.sira').forEach((p) => p.remove());
    if (D.hoverBolum) {
      const c = cizgiler.find((c) => c.b === D.hoverBolum);
      const bos = bolumBos(D.hoverBolum);
      let { x, y } = D.ipucuNokta || {};
      if (DEMO || x === undefined || mobil()) { const mx = Math.min(...c.z.map((p) => p.x)), my = Math.min(...c.z.map((p) => p.y)); x = mx + 30; y = my + 4; }
      ipucuGoster(D.hoverBolum.ad, `${bos} BOŞ KOLTUK · <em>${FIYAT} TL</em>`, x, y);
    } else ipucuGizle();
  } else if (D.mod === 'bolum' || D.mod === 'gez') {
    UI.svg.querySelectorAll('.bolum').forEach((p) => p.remove());
    UI.svg.querySelectorAll('.sira').forEach((p) => p.remove());
    const no = D.hoverKoltuk;
    if (no) {
      const k = koltukBilgi[no];
      if (D.mod === 'bolum') {
        const tek = k.taraf === 'tekli';
        const zz = kutuZarf(tek ? [-1.19, -0.57] : [0.09, 1.19], [0, 1.27], [k.z - 0.28, k.z + 0.62]);
        UI.svg.insertAdjacentHTML('beforeend', `<polygon class="sira" points="${zz.map((p) => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ')}"/>`);
      }
      const ust = izdusum(V(k.x, 1.3, k.z + 0.4));
      const a = koltukAdi(no);
      const durum = BOS.has(no) ? `<em>${FIYAT} TL</em> · BOŞ` : 'DOLU';
      ipucuGoster(`Sıra ${k.sira} · Koltuk ${no}`, durum, ust.x, ust.y, 'orta');
    } else ipucuGizle();
  } else ipucuGizle();

  // foto bakışı
  gecisleriUygula();
  if (FOTO && (D.mod === 'koltuk' || +UI.foto.style.opacity > 0)) fotoKonum();
}

// ---------------------------------------------------------------- geçişler
function planaGir() {
  D.mod = 'plan'; D.girisT = 5.25;
  kopya(planKam(), kam); kamUygula(); sahneDurumu();
  renderer.render(sahne, kamera);
  cizgileriHesapla();
  try { planKaresi = renderer.domElement.toDataURL('image/jpeg', 0.85); UI.planKare.src = planKaresi; } catch { planKaresi = null; }
  D.cakT = saat;
  modDugmeleri('plan');
}
function girisDon() {
  D.mod = 'giris'; D.hoverBolum = null; ipucuGizle();
  const max = document.documentElement.scrollHeight - innerHeight;
  D.girisT = 5.2; D.girisHedef = 5.25 * 0.9;
  requestAnimationFrame(() => scrollTo(0, max * 0.9));
}
function modDugmeleri(m) { document.querySelectorAll('[data-mod]').forEach((b) => b.classList.toggle('secili', b.dataset.mod === m)); }

function bolumSec(b, sure = 1.75) {
  D.bolum = b; D.hoverBolum = null; D.onIzleme = null; ipucuGizle(); UI.cubuk.classList.add('gizli');
  D.mod = 'ucus'; D.hedefMod = 'bolum';
  cepheTabelaKur(b); koltukRenkleri();
  ucusBaslat(bolumDalisKeys(b, sure), { sure, ease: (t) => easeOut(t) * 0.25 + t * 0.75, bitis: () => { D.mod = 'bolum'; cubukGoster(); koltukRenkleri(); } });
}
// Df8CS 4,5: ilk dokunuşta alt kart «SECTION 202 / From $118»
function onIzlemeGoster(b) {
  $('[data-bolum-ad]').textContent = b.ad.toLocaleUpperCase('tr-TR');
  $('[data-bolum-alt]').innerHTML = `<em>${FIYAT} TL</em>'den · tekrar dokun, içeri gir`;
  UI.cubuk.classList.remove('gizli'); UI.cubuk.classList.add('on-izleme');
}
function cubukGoster() {
  const b = D.bolum, bos = bolumBos(b);
  $('[data-bolum-ad]').textContent = b.ad.toLocaleUpperCase('tr-TR');
  $('[data-bolum-alt]').innerHTML = `${b.tur === 'tekli' ? 'Tekli koltuklar' : 'İkili koltuklar'} · ${bos} boş · <em>${FIYAT} TL</em>'den`;
  UI.cubuk.classList.remove('gizli', 'on-izleme');
}
function koltukSec(no, sure = 1.5) {
  D.koltuk = no; D.hoverKoltuk = null; D.onKoltuk = null; ipucuGizle();
  UI.cubuk.classList.add('gizli');
  D.kaynak = D.mod === 'gez' ? 'gez' : 'bolum';
  if (D.kaynak === 'gez') D.gezDonus = simdiKey();
  D.mod = 'ucus'; D.hedefMod = 'koltuk';
  koltukRenkleri();
  D.bak = { aktif: 'ileri', x: 0, y: 0, hx: 0, hy: 0 };
  if (FOTO) fotoYukle(no);
  ucusBaslat(koltukDalisKeys(no, sure), { sure, ease: (t) => t, bitis: () => { D.mod = 'koltuk'; kartGoster(); } });
  if (FOTO) zamanla(saat + sure - 0.22, () => fotoAc(0.22));
}
function kartGoster() {
  const no = D.koltuk, a = koltukAdi(no);
  $('[data-koltuk-ad]').textContent = `KOLTUK ${no} · SIRA ${a.sira}`;
  const bos = BOS.has(no);
  $('[data-koltuk-alt]').innerHTML = `${a.bolum.bolge} · ${a.yer} · ${bos ? `<em>${FIYAT} TL</em>` : 'DOLU'}`;
  const al = $('[data-al]'); al.disabled = !bos; al.textContent = bos ? 'Bu koltuğu al →' : 'Bu koltuk dolu';
  UI.kart.classList.remove('gizli');
  $('#bak-ipucu').classList.toggle('gizli', DEMO);
  setTimeout(() => $('#bak-ipucu').classList.add('gizli'), 3500);
}
function digerKoltuklar() {
  if (D.mod !== 'koltuk') return;
  UI.kart.classList.add('gizli'); $('#bak-ipucu').classList.add('gizli');
  const no = D.koltuk;
  fotoKapat(0.22);
  netKalT = saat + 0.6;
  D.mod = 'ucus';
  if (D.kaynak === 'gez') {
    D.hedefMod = 'gez';
    const gd = D.gezDonus;
    ucusBaslat([...koltukDalisKeys(no, 1.0).reverse().slice(1).map((k, i) => ({ ...k, t: 0.25 * (i + 1) })), { ...gd, t: 1.5 }].map((k, i, a) => k), { sure: 1.5, ease: (t) => t, bitis: () => { D.koltuk = null; D.mod = 'gez'; koltukRenkleri(); } });
    return;
  }
  D.hedefMod = 'bolum';
  const ileri = koltukDalisKeys(no, 1.5), ck = cepheKam(D.bolum);
  // ileri yolun tersi: göz → dönüş → koltuk önü → cephe (Df7 23,5–25,0)
  const geri = [
    { ...ileri[2], t: 0.25 }, { ...ileri[1], t: 0.5 }, { ...ileri[0], t: 1.0 }, { ...ck, t: 1.5 },
  ];
  ucusBaslat(geri, { sure: 1.5, ease: (t) => t, bitis: () => { D.koltuk = null; D.mod = 'bolum'; cubukGoster(); koltukRenkleri(); } });
}
function tumBolumler() {
  if (D.mod !== 'bolum') return;
  UI.cubuk.classList.add('gizli'); ipucuGizle();
  D.mod = 'ucus'; D.hedefMod = 'plan';
  const b = D.bolum;
  const ileri = bolumDalisKeys(b, 1.5);
  const pk = planKam();
  const geri = [{ ...ileri[2], t: 0.35 }, { ...ileri[1], t: 0.75 }, { ...ileri[0], t: 1.1 }, { ...pk, t: 1.5 }];
  // Df7 26,0: plan görüntüsü bölüm cephesinin üstüne çapraz geçişle biner
  if (planKaresi) soldur(UI.planKare, 0.85, 0.3);
  zamanla(saat + 0.45, () => soldur(UI.planKare, 0, 0.6));
  ucusBaslat(geri, { sure: 1.5, ease: (t) => easeInOut(t), bitis: () => { D.bolum = null; D.mod = 'plan'; cizgileriHesapla(); koltukRenkleri(); D.cakT = saat; } });
}
function modSec(m, zBas = 2.5) {
  if (D.mod === 'ucus' || D.mod === 'giris') return;
  modDugmeleri(m);
  UI.cubuk.classList.add('gizli'); UI.kart.classList.add('gizli'); ipucuGizle();
  if (D.mod === 'koltuk') fotoKapat(0.2);
  D.koltuk = null; D.hoverKoltuk = null; D.hoverBolum = null;
  if (m === 'gez') {
    if (D.mod === 'gez') return;
    D.mod = 'ucus'; D.hedefMod = 'gez'; D.bolum = null; koltukRenkleri();
    D.gez = { z: zBas, yaw: 0, pitch: -0.08 };
    const gk = gezKam();
    ucusBaslat([K(0.6, V(AX, 5.5, 3.5), V(AX, 0.5, 6), V(0, 0.6, 0.8), 50), K(1.3, gk.pos.clone().add(V(0, 0.4, -0.6)), gk.hedef, V(0, 1, 0), gk.fov), { ...gk, t: 1.6 }],
      { sure: 1.6, ease: easeInOut, bitis: () => { D.mod = 'gez'; $('#gez-ipucu').classList.remove('gizli'); setTimeout(() => $('#gez-ipucu').classList.add('gizli'), 5000); } });
  } else {
    if (D.mod === 'plan') return;
    $('#gez-ipucu').classList.add('gizli');
    D.mod = 'ucus'; D.hedefMod = 'plan'; D.bolum = null; koltukRenkleri();
    const pk = planKam();
    ucusBaslat([K(0.7, V(AX, 5.5, 4.5), V(AX, 0.4, 6.2), V(0, 0.4, 1), 46), { ...pk, t: 1.6 }],
      { sure: 1.6, ease: easeInOut, bitis: () => { D.mod = 'plan'; cizgileriHesapla(); D.cakT = saat; } });
  }
}
function gezIlerle(d) {
  const ileri = Math.cos(D.gez.yaw) >= 0 ? 1 : -1;
  D.gez.z = clamp(D.gez.z + d * ileri, 1.35, 11.9);
}

// ---------------------------------------------------------------- koltuktan görünüm (gerçek fotoğraf)
function camYonu(no) { return koltukBilgi[no].taraf === 'tekli' ? -1 : 1; }   // pencere: tekli solda, ikili sağda
function fotoYukle(no) {
  D.bak = { aktif: 'ileri', x: 0, y: 0, hx: 0, hy: 0 };
  const [ki, kc] = koltukKare(no);
  UI.fa.src = `${KOLTUK_FOTO}${ki}.jpg`;
  UI.fb.src = `${KOLTUK_FOTO}${kc}.jpg`;
  const sahip = kareSahibi(no);
  UI.kareEtiket.textContent = KARE_ETIKET[ki] || (sahip !== no ? `Bu görüntü ${sahip} numaralı koltuktan` : `Bu görüntü ${no} numaralı koltuk bölgesinden`);
  gecisler.delete(UI.fa); gecisler.delete(UI.fb); UI.fa.style.opacity = '1'; UI.fb.style.opacity = '0';
}
function fotoAc(s) { soldur(UI.foto, 1, s); UI.foto.classList.add('acik'); }
function fotoKapat(s) { soldur(UI.foto, 0, s); UI.foto.classList.remove('acik'); }
async function fotoHazir() {
  if (UI.foto && +UI.foto.style.opacity > 0) await Promise.all([UI.fa, UI.fb].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));

}
const ASIRI = 1.32;   // görünüm payı: sürükleyerek bakmak için foto ekrandan büyük
function fotoOlcek(img) {
  const iw = img.naturalWidth || 1920, ih = img.naturalHeight || 1440;
  return Math.max(innerWidth / iw, innerHeight / ih) * ASIRI;
}
function fotoKonum() {
  const b = D.bak;
  for (const [img, ad] of [[UI.fa, 'ileri'], [UI.fb, 'cam']]) {
    const s = fotoOlcek(img), w = (img.naturalWidth || 1920) * s, h = (img.naturalHeight || 1440) * s;
    const px = (w - innerWidth) / 2, py = (h - innerHeight) / 2;
    const x = ad === b.aktif ? b.x : -camYonu(D.koltuk || 1) * (ad === 'cam' ? 1 : -1);
    img.style.width = w + 'px'; img.style.height = h + 'px';
    img.style.transform = `translate(-50%,-50%) translate(${(-x * px).toFixed(1)}px,${(-b.y * py).toFixed(1)}px)`;
    if (ad === 'ileri') {
      // Df7 20,0–20,25: yukarı bakınca ön tavandaki yolcu ekranı «KONYA → ANKARA / BUGÜN 19:30» (DOM bindirme, foto üstünde)
      const ust = innerHeight / 2 - h / 2 - b.y * py;          // fotoğrafın üst kenarı (ekran y)
      const op = b.aktif === 'ileri' ? clamp((-b.y - 0.35) / 0.4, 0, 1) : 0;
      UI.tabela.style.opacity = op.toFixed(3);
      UI.kareEtiket.style.opacity = (1 - op).toFixed(3);
      UI.tabela.style.transform = `translate(-50%,0) translate(${(-x * px).toFixed(1)}px,${(ust + h * 0.07).toFixed(1)}px)`;
    }
  }
}
// bakış: x ∈ [-1,1] etkin fotoğrafta; cam yönünde kenarı geçince cam fotoğrafına çapraz geçiş
function bakSurukle(bas, dx, dy) {
  const b = D.bak;
  const yeniX = bas.hx - dx / innerWidth * 1.6, yeniY = clamp(bas.hy - dy / innerHeight * 1.6, -1, 1);
  b.y = yeniY;
  if (!FOTO) { b.x = clamp(yeniX, -1.7, 1.7); b.hx = b.x; b.hy = b.y; return; }
  const yon = camYonu(D.koltuk);
  if (b.aktif === 'ileri' && yeniX * yon > 1.12) { bakGec('cam', -yon * 0.85); bas.x += dx; bas.hx = b.x; return; }
  if (b.aktif === 'cam' && yeniX * yon < -1.12) { bakGec('ileri', yon * 0.85); bas.x += dx; bas.hx = b.x; return; }
  b.x = clamp(yeniX, -1, 1); b.hx = b.x; b.hy = b.y;
  bas.hx = bas.hx; // hareket bas'a göre
}
function bakGec(ad, x) {
  const b = D.bak; b.aktif = ad; b.x = x;
  const [acil, kapan] = ad === 'cam' ? [UI.fb, UI.fa] : [UI.fa, UI.fb];
  soldur(acil, 1, 0.35); soldur(kapan, 0, 0.35);
}
function bakAyarla(x, y, ad) { const b = D.bak; if (ad && ad !== b.aktif) bakGec(ad, x); b.x = x; b.y = y; b.hx = x; b.hy = y; }

// ---------------------------------------------------------------- DEMO ödeme + bilet
function odemeAc() {
  const no = D.koltuk; if (!no) return;
  const a = koltukAdi(no);
  $('[data-o-koltuk]').textContent = `${no} · sıra ${a.sira} · ${a.yer}`;
  $('[data-o-fiyat]').textContent = `${FIYAT} TL`;
  document.querySelectorAll('input[name="cins"]').forEach((r) => { r.checked = false; });
  $('[data-o-uyari]').classList.add('gizli'); $('[data-o-tamam]').disabled = true;
  $('[data-adim="1"]').classList.remove('gizli'); $('[data-adim="2"]').classList.add('gizli');
  $('#odeme').classList.remove('gizli');
}
function odemeKapat() { $('#odeme').classList.add('gizli'); }
function komsu(no) {
  const k = koltukBilgi[no]; if (k.taraf === 'tekli') return null;
  return k.taraf === 'ikili-cam' ? no - 1 : no + 1;
}
function odemeKontrol() {
  const c = document.querySelector('input[name="cins"]:checked')?.value;
  const n = komsu(D.koltuk), uy = $('[data-o-uyari]');
  let hata = '';
  if (c && n && !BOS.has(n)) {
    const kG = BAYAN.has(n) ? 'K' : 'E';
    if (kG !== c) hata = kG === 'K' ? `Yanındaki ${n} numaralı koltukta bayan yolcu var; bu koltuk yalnız bayan yolcuya satılır. Diğer koltuklara dönebilirsin.` : `Yanındaki ${n} numaralı koltukta bay yolcu var; bu koltuk yalnız bay yolcuya satılır. Diğer koltuklara dönebilirsin.`;
  }
  uy.textContent = hata; uy.classList.toggle('gizli', !hata);
  $('[data-o-tamam]').disabled = !c || !!hata;
}
function odemeTamam() {
  const no = D.koltuk, c = document.querySelector('input[name="cins"]:checked')?.value;
  const ad = ($('input[name="ad"]').value || '').trim();
  const pnr = 'DM' + Math.random().toString(36).slice(2, 8).toUpperCase();
  $('[data-b-koltuk]').textContent = String(no);
  $('[data-b-yolcu]').textContent = ad || (c === 'K' ? 'Bayan yolcu' : 'Bay yolcu');
  $('[data-b-pnr]').textContent = pnr;
  $('[data-b-fiyat]').textContent = `${FIYAT} TL`;
  const q = qrcode(0, 'M'); q.addData(`DEMO ${pnr} KONYA-ANKARA K${no}`); q.make();
  const n = q.getModuleCount(), m = 2; let yol = '';
  for (let r = 0; r < n; r++) for (let cc = 0; cc < n; cc++) if (q.isDark(r, cc)) yol += `M${cc + m} ${r + m}h1v1h-1z`;
  $('[data-b-qr]').innerHTML = `<svg viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges" role="img" aria-label="Demo bilet kodu"><rect width="100%" height="100%" fill="#fff"/><path d="${yol}" fill="#20386c"/></svg>`;
  $('[data-adim="1"]').classList.add('gizli'); $('[data-adim="2"]').classList.remove('gizli');
}

// ---------------------------------------------------------------- site bağlantıları: ?mod=kus|ic&koltuk=N
// (site-v3/bilet.html ve ana sayfa «Koltuğunu seç / Kuş bakışı / İçeride gez» buraya bu parametrelerle gelir)
function derinBaglanti() {
  const mod = P.get('mod'), no = parseInt(P.get('koltuk'), 10);
  const gecerli = Number.isInteger(no) && koltukBilgi[no];
  if (mod !== 'kus' && mod !== 'ic' && !gecerli) return;           // parametre yok: kapıdan giriş (kaydır)
  if (gecerli) { BOS.add(no); BAYAN.delete(no); koltukRenkleri(); } // ana sayfada boş seçilen koltuk burada da boş (doluluk örnek)
  planaGir();
  if (mod === 'ic') {
    modSec('gez', gecerli ? clamp(koltukBilgi[no].z - 1.2, 1.35, 11.9) : 2.5);
    if (gecerli) zamanla(saat + 1.75, () => { if (D.mod === 'gez') koltukSec(no); });
    return;
  }
  if (gecerli) {
    const b = BOLUMLER.find((x) => bolumde(no, x));
    zamanla(saat + 0.4, () => bolumSec(b, 1.5));
    zamanla(saat + 2.1, () => { if (D.mod === 'bolum') koltukSec(no); });
  }
}

// ---------------------------------------------------------------- Df7 senaryosu (?demo=1 gerçek zamanlı, ?an=T donuk kare)
function demoSenaryo() {
  if (mobil()) return demoSenaryoMobil();
  const B = (id) => BOLUMLER.find((b) => b.id === id);
  const imlec = (x, y) => { if (!UI.imlec) return; UI.imlec.style.display = 'block'; UI.imlec.style.transform = `translate(${x}px,${y}px)`; };
  const imlecBolum = (b) => { const c = cizgiler.find((c) => c.b === b); if (!c) return; const cx = c.z.reduce((s, p) => s + p.x, 0) / c.z.length, cy = c.z.reduce((s, p) => s + p.y, 0) / c.z.length; imlec(cx, cy); };
  const imlecKoltuk = (no) => { const k = koltukBilgi[no]; const p = izdusum(V(k.x, 0.9, k.z)); imlec(p.x, p.y); };
  const hover = (t, id) => zamanla(t, () => { D.hoverBolum = id ? B(id) : null; if (id) imlecBolum(B(id)); });
  const cak = (t) => zamanla(t, () => { D.hoverBolum = null; D.cakT = saat; });
  // S1–S4: giriş, Df7 saniyesiyle birebir
  const girisAdim = () => { if (D.mod === 'giris') { D.girisT = Math.min(saat, 5.25); if (saat >= 5.25) planaGir(); else zamanla(saat + 1 / 120, girisAdim); } };
  zamanla(0, girisAdim);
  zamanla(5.25, () => { if (D.mod === 'giris') planaGir(); });
  cak(5.75);
  hover(6.0, 'on-ikili'); hover(6.25, 'orta-ikili'); hover(6.5, 'arka-ikili'); cak(6.75);
  hover(7.0, 'arka-tekli'); hover(7.25, 'orta-tekli'); hover(7.5, 'on-tekli'); cak(7.75);
  hover(8.0, 'on-ikili'); hover(8.25, 'on-tekli'); hover(8.5, 'orta-tekli'); hover(8.75, 'arka-tekli');
  hover(9.0, 'arka-ikili'); hover(9.25, 'orta-ikili'); hover(9.75, 'on-ikili'); hover(10.0, 'on-tekli'); cak(10.25);
  hover(10.5, 'orta-ikili');
  zamanla(11.25, () => bolumSec(B('orta-ikili'), 1.75));                     // S5 dalış 1,75 sn
  zamanla(13.5, () => { D.hoverKoltuk = 21; koltukRenkleri(); imlecKoltuk(21); });
  zamanla(14.0, () => koltukSec(21, 1.5));                                     // S7 1,5 sn
  // S8 serbest bakış (Df7 16,25–23,25): sağa, sola, hızlı pan, yukarı, aşağı, sağa (cam), ortaya
  const bak = (t, x, y, ad) => zamanla(t, () => bakAyarla(x, y, ad));
  const bakYol = (anahtar) => { for (let i = 0; i < anahtar.length - 1; i++) { const [t0, x0, y0, a0] = anahtar[i], [t1, x1, y1] = anahtar[i + 1]; for (let t = t0; t < t1; t += 1 / 30) { const f = easeInOut((t - t0) / (t1 - t0)); bak(t, lerp(x0, x1, f), lerp(y0, y1, f), a0); } } const s = anahtar[anahtar.length - 1]; bak(s[0], s[1], s[2], s[3]); };
  zamanla(15.6, () => imlec(innerWidth * 0.55, innerHeight * 0.5));
  bakYol([[16.0, 0, 0, 'ileri'], [17.25, 0.85, 0.1, 'ileri'], [18.0, -0.6, 0.05, 'ileri'], [18.75, -1, 0, 'ileri'], [19.25, -0.9, -0.2, 'ileri'], [20.25, -0.2, -1, 'ileri'], [20.75, 0, 0.9, 'ileri'], [21.0, 0.6, 0.4, 'ileri']]);
  bakYol([[21.0, -0.85, 0.3, 'cam'], [21.25, -0.4, 0.2, 'cam'], [21.5, 0.2, 0, 'cam']]);
  bakYol([[21.6, 0.85, 0, 'ileri'], [23.25, 0, 0, 'ileri']]);
  zamanla(23.5, () => digerKoltuklar());                                       // geri: koltuk → cephe
  zamanla(26.0, () => tumBolumler());                                          // «Tüm bölümler»: çapraz geçiş
  cak(28.0); hover(28.25, 'arka-tekli');
  zamanla(29.25, () => bolumSec(B('arka-tekli'), 1.25));                      // S9 dönerek dalış 1,25 sn
  zamanla(31.0, () => { D.hoverKoltuk = 31; koltukRenkleri(); imlecKoltuk(31); });
  zamanla(32.0, () => koltukSec(31, 1.25));                                    // S11 1,25 sn
  bakYol([[33.25, 0, 0, 'ileri'], [34.5, 0.2, 0, 'ileri'], [35.5, 1, -0.1, 'ileri'], [36.5, 0.4, -1, 'ileri'], [37.75, 0.3, -0.9, 'ileri'], [38.75, 0, 1, 'ileri'], [39.5, -1, 0.3, 'ileri']]);
}

// Df8CS-zxLJL (telefon) zamanlaması: plan 3,5; ilk dokunuş 4,5; seçim 5,25; cephe 6,75; koltuk ipucu 7,75;
// dalış 8,5; koltuktan görünüm 10,0; sürükleyerek bakış 11–16,75; diğer koltuklar 16,75; tüm bölümler 19,5.
function demoSenaryoMobil() {
  const B = (id) => BOLUMLER.find((b) => b.id === id);
  const girisAdim = () => { if (D.mod === 'giris') { D.girisT = Math.min(saat * 5.25 / 3.5, 5.25); if (saat >= 3.5) planaGir(); else zamanla(saat + 1 / 120, girisAdim); } };
  zamanla(0, girisAdim);
  zamanla(3.5, () => { if (D.mod === 'giris') planaGir(); });
  zamanla(4.5, () => { const b = B('arka-tekli'); D.onIzleme = b; D.hoverBolum = b; D.ipucuNokta = undefined; onIzlemeGoster(b); });
  zamanla(5.25, () => bolumSec(B('arka-tekli'), 1.25));
  zamanla(7.75, () => { D.hoverKoltuk = 31; D.onKoltuk = 31; koltukRenkleri(); });
  zamanla(8.5, () => koltukSec(31, 1.5));
  const bak = (t, x, y, ad) => zamanla(t, () => bakAyarla(x, y, ad));
  const bakYol = (a) => { for (let i = 0; i < a.length - 1; i++) { const [t0, x0, y0, n] = a[i], [t1, x1, y1] = a[i + 1]; for (let t = t0; t < t1; t += 1 / 30) { const f = easeInOut((t - t0) / (t1 - t0)); bak(t, lerp(x0, x1, f), lerp(y0, y1, f), n); } } const z = a[a.length - 1]; bak(z[0], z[1], z[2], z[3]); };
  bakYol([[11.0, 0, 0, 'ileri'], [12.0, 1, 0, 'ileri'], [13.5, 0.6, -1, 'ileri'], [14.75, 0.2, -0.9, 'ileri'], [16.0, 0, 1, 'ileri'], [16.75, 0, 0.4, 'ileri']]);
  zamanla(16.75, () => digerKoltuklar());
  zamanla(19.5, () => tumBolumler());
}

basla().catch((e) => {
  console.error(e);
  const y = $('#yukleme'); if (y) y.innerHTML = '<b>Otobüs açılamadı</b><span>Sayfayı yerel sunucuyla aç: python -m http.server</span>';
});
