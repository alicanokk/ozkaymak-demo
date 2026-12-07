// Tourismo 15 RHD ortak yükleyici (ES modül, bağımlılıksız).
// Premium site (three modern, ES modül) ve satis/koltuk.html (three r128, klasik betik, dinamik import) aynı dosyayı kullanır.
// Bu yüzden three, GLTFLoader ve MeshoptDecoder DIŞARIDAN verilir; bu dosya hiçbir şey import etmez.
//
// Eksen sözleşmesi (cg-model/SPEC.md §1):
//   Blender: +Y ön, +X aracın sağı (kapı tarafı), +Z yukarı; orijin ön tampon ucu + zemin; araç -Y'ye uzanır.
//   glTF/three'ye gelince: x = x, y = yukarı, ön = -Z. Yani modelde z=0 ön tampon ucu, arka uç z=+L, kapı tarafı +x.
// Sitelerin ekseni (eski kabin/dış model): y=0 YOLCU TABANI, z=0 ÖN CAM, arkaya +z, kapı tarafı +x.
//   => site = model - (0, yolcu_taban_z, onCamZ). Hizalama düğümlere gömülür (gltf.scene dönüşümü kimliktir),
//      böylece bir parçayı başka gruba taşıyan kodlar (satis/koltuk.html: roofGroup) bozulmaz.
//
// Nesne adı sözleşmesi: dis_* (dış kabuk), ic_* (iç kabin), sur_* (sürücü yeri). Koltuk düğümü: ic_koltuk_NN
// (NN = koltuk no, 1'den; düğüm orijini = oturma yüzeyi önü ortası, yolcu tabanında; yüz ön).

export const VARSAYILAN = {
  onCamZ: 0.45,        // ön cam tabanının ön tampon ucundan uzaklığı (m). Eski sitenin dış gövde ucu z=-0.45 idi. GERÇEK MODELDE ÖLÇÜLÜP DOĞRULANMALI.
  koridorX: -0.24,     // koridor ortası (site koordinatı; eski kabin modeli ve sahne.js AYAKTA_X ile aynı)
  gozY: 1.2,           // oturan yolcunun göz yüksekliği (yolcu tabanından)
  koltukSirasiX: ['tekli', 'ikili-koridor', 'ikili-cam'],
};

const KOLTUK_AD = /^(?:ic_)?koltuk_?(\d+)$/i;
const UST_AD = /^ic_(tavan|raf|tabela|havaland|perde_ust)/i;

/** Modelsiz, olcu.json'dan koltuk ızgarası (site koordinatı). SPEC: ic_koltuk_NN düğümleri tam bu ızgarada olmalı.
 *  Satis sayfası koltuk verisini model inmeden kurduğu için bunu kullanır; model gelince düğümler bu konumlara oturtulur. */
export function koltukIzgara(olcu, ayar = {}) {
  const a = { ...VARSAYILAN, ...ayar }, X = [-0.85, 0.37, 0.92], liste = [];
  let no = 0;
  for (let r = 0; r < olcu.koltuk_sira; r++) for (let i = 0; i < 3; i++) {
    no++; liste.push({ no, sira: r + 1, taraf: a.koltukSirasiX[i], x: X[i], z: -olcu.ilk_sira_y + r * olcu.koltuk_aralik - a.onCamZ });
  }
  return liste;
}

export function olcuOku(url) {
  return fetch(url).then((r) => { if (!r.ok) throw new Error('olcu.json ' + r.status); return r.json(); });
}

// ---- yardımcılar ----
const onekli = (o, on) => { for (let p = o; p; p = p.parent) if (p.name && p.name.toLowerCase().startsWith(on)) return true; return false; };
export const disMi = (o) => onekli(o, 'dis_');
export const icMi = (o) => onekli(o, 'ic_');
export const surMi = (o) => onekli(o, 'sur_');

function ustDugumler(kok, on) {   // önek taşıyan en üstteki düğümler (altlarına inilmez)
  const sonuc = [];
  (function gez(o) {
    for (const c of o.children) {
      if (c.name && c.name.toLowerCase().startsWith(on)) sonuc.push(c); else gez(c);
    }
  })(kok);
  return sonuc;
}

function hizaGom(THREE, sahne, olcek, kayma) {   // her üst düğüme: konum = konum*olcek + kayma, ölçek *= olcek
  for (const c of sahne.children) {
    c.position.multiplyScalar(olcek).add(kayma);
    c.scale.multiplyScalar(olcek);
  }
  sahne.updateMatrixWorld(true);
}

// ---- malzemeler: SPEC adlarından gerçek-zamanlı görünüm. Doku/renk korunur, yalnız tür ve parlaklık ayarlanır. ----
export function malzemeUyarla(THREE, kok, { boya = null, anisotropy = 4, camOpaklik = 0.5 } = {}) {
  const yapilan = new Map();
  kok.traverse((o) => {
    if (!o.isMesh) return;
    const liste = [].concat(o.material), yeni = liste.map((m) => {
      if (!m) return m;
      if (yapilan.has(m.uuid)) return yapilan.get(m.uuid);
      let y = m;
      const ad = m.name || '';
      const ortak = { map: m.map || null, normalMap: m.normalMap || null, name: ad };
      if (ad === 'cam_dis' || ad === 'cam_on') {
        y = new THREE.MeshPhysicalMaterial({ ...ortak, color: m.color ? m.color.clone() : 0x1a2026, roughness: 0.05, metalness: 0, transparent: true, opacity: camOpaklik, depthWrite: false, side: THREE.DoubleSide });
        o.renderOrder = 2;
      } else if (ad === 'boya_yesil') {
        y = new THREE.MeshPhysicalMaterial({ ...ortak, color: boya != null ? new THREE.Color(boya) : (m.color ? m.color.clone() : 0x9aa87c), roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 });
      } else if (ad === 'krom' || ad === 'jant') {
        y = new THREE.MeshStandardMaterial({ ...ortak, color: m.color ? m.color.clone() : 0xd8d8d8, metalness: 0.85, roughness: 0.2 });
      } else if (ad === 'lastik') {
        y = new THREE.MeshStandardMaterial({ ...ortak, color: m.color ? m.color.clone() : 0x151515, roughness: 0.92, metalness: 0 });
      }
      if (y.map) y.map.anisotropy = anisotropy;
      yapilan.set(m.uuid, y);
      return y;
    });
    o.material = Array.isArray(o.material) ? yeni : yeni[0];
  });
}

// ---- iç aydınlatma (pişmiş ışık yok): koridor boyunca birkaç nokta ışık. Modern three (>=155) fiziksel birim ister. ----
export function icAydinlat(THREE, ebeveyn, model, { guc = 1 } = {}) {
  const fiziksel = parseInt(THREE.REVISION, 10) >= 155;
  const g = new THREE.Group(); g.name = 'ic_isik_grubu';
  const o = model.olcu, z0 = model.sinir.zOn + 1.2, z1 = model.sinir.zArka - 0.8, y = model.sinir.tabanY + o.ic_tavan_z - o.yolcu_taban_z - 0.25;
  const n = 5;
  for (let i = 0; i < n; i++) {
    const l = new THREE.PointLight(0xfff0dc, (fiziksel ? 9 : 0.55) * guc, 7, fiziksel ? 1.6 : 1);
    l.position.set(model.koridorX ?? VARSAYILAN.koridorX, y, z0 + ((z1 - z0) * i) / (n - 1));
    g.add(l);
  }
  const h = new THREE.HemisphereLight(0xdfe6f2, 0x3a3128, (fiziksel ? 0.9 : 0.35) * guc); g.add(h);
  ebeveyn.add(g);
  return g;
}

/**
 * GLB'yi yükler, siteye hizalar, dış/iç/sürücü gruplarını ve koltukları çıkarır.
 * @param {object} s
 *   THREE, GLTFLoader, MeshoptDecoder  (zorunlu)
 *   url | buffer      GLB yolu ya da ArrayBuffer (satis sayfası kendi ilerleme çubuğuyla indirir)
 *   olcu | olcuUrl    ortak/olcu.json içeriği ya da yolu
 *   ilerle(oran)      yükleme ilerlemesi (0..1)
 *   onCamZ, yaz       hizalama (bkz VARSAYILAN); yaz = yerleştirme yapılsın mı (varsayılan true)
 *   malzeme           true: malzemeUyarla uygula (varsayılan true); boya: gövde rengi geçersiz kılma (örn 0xf5f6f8 beyaz)
 */
export async function tourismoYukle(s) {
  const { THREE, GLTFLoader, MeshoptDecoder } = s;
  if (!THREE || !GLTFLoader) throw new Error('tourismoYukle: THREE ve GLTFLoader verilmeli');
  const ayar = { ...VARSAYILAN, ...(s.ayar || {}) };
  if (s.onCamZ != null) ayar.onCamZ = s.onCamZ;
  const olcu = s.olcu || (await olcuOku(s.olcuUrl || 'model/olcu.json'));
  const uyarilar = [];

  const yukleyici = new GLTFLoader();
  if (MeshoptDecoder && yukleyici.setMeshoptDecoder) yukleyici.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await new Promise((ok, hata) => {
    if (s.buffer) yukleyici.parse(s.buffer, s.taban || '', ok, hata);
    else yukleyici.load(s.url, ok, (e) => e && e.total && s.ilerle && s.ilerle(e.loaded / e.total), hata);
  });
  const sahne = gltf.scene;
  sahne.updateMatrixWorld(true);

  // 1) ölçü ve orijin denetimi (ham model, SPEC ekseni)
  const kutu = new THREE.Box3().setFromObject(sahne), boyut = kutu.getSize(new THREE.Vector3());
  let olcek = 1;
  const oran = boyut.z / olcu.L;
  if (oran < 0.8 || oran > 1.25) { olcek = olcu.L / boyut.z; uyarilar.push(`birim uyuşmazlığı: model boyu ${boyut.z.toFixed(2)} m, beklenen ${olcu.L}; ölçek ${olcek.toFixed(4)} uygulandı`); }
  else if (Math.abs(oran - 1) > 0.02) uyarilar.push(`model boyu ${boyut.z.toFixed(2)} m, olcu.json L=${olcu.L} (sapma %${((oran - 1) * 100).toFixed(1)})`);
  if (Math.abs(boyut.x / olcek - olcu.W) > 0.1) uyarilar.push(`model eni ${boyut.x.toFixed(2)} m, olcu.json W=${olcu.W}`);
  if (Math.abs(boyut.y / olcek - olcu.H) > 0.15) uyarilar.push(`model yüksekliği ${boyut.y.toFixed(2)} m, olcu.json H=${olcu.H}`);
  const duzelt = new THREE.Vector3(0, 0, 0);   // orijin kaçıksa ön uç z=0, zemin y=0, orta çizgi x=0'a çek
  const cx = (kutu.min.x + kutu.max.x) / 2;
  if (Math.abs(cx) > 0.1) { duzelt.x = -cx * olcek; uyarilar.push(`orta çizgi x=${cx.toFixed(2)} m kaçık, düzeltildi`); }
  if (Math.abs(kutu.min.y) > 0.05) { duzelt.y = -kutu.min.y * olcek; uyarilar.push(`zemin y=${kutu.min.y.toFixed(2)} m, düzeltildi`); }
  // ön uç: aynalar, silecek vb. tamponun 0,2 m kadar önüne çıkabilir (gerçek modelde min z=-0.19); yalnız büyük kaçıklık düzeltilir
  if (Math.abs(kutu.min.z) > 0.5) { duzelt.z = -kutu.min.z * olcek; uyarilar.push(`ön uç z=${kutu.min.z.toFixed(2)} m, düzeltildi`); }

  // 2) site eksenine hizala
  const tabanY = 0;                       // site: yolcu tabanı y=0
  const yZemin = -olcu.yolcu_taban_z;     // site: zemin
  const zOn = -ayar.onCamZ;               // site: ön tampon ucu
  if (s.yaz !== false) hizaGom(THREE, sahne, olcek, new THREE.Vector3(duzelt.x, yZemin + duzelt.y, zOn + duzelt.z));
  const sinir = { zemin: yZemin, tabanY, zOn, zArka: zOn + olcu.L, xYari: olcu.ic_yari_en };

  // 3) grupları çıkar
  const disler = ustDugumler(sahne, 'dis_'), icler = ustDugumler(sahne, 'ic_'), surler = ustDugumler(sahne, 'sur_');
  const tanimli = new Set([...disler, ...icler, ...surler]);
  const digerleri = sahne.children.filter((c) => !tanimli.has(c));
  if (digerleri.length) uyarilar.push(`dis_/ic_/sur_ öneksiz ${digerleri.length} üst düğüm: ${digerleri.slice(0, 5).map((c) => c.name).join(', ')} (dış sayıldı)`);
  const icUst = [];
  sahne.traverse((o) => { if (o.name && UST_AD.test(o.name)) icUst.push(o); });

  // 4) malzeme
  if (s.malzeme !== false) malzemeUyarla(THREE, sahne, { boya: s.boya ?? null, anisotropy: s.anisotropy || 4 });

  // 5) koltuklar
  const koltukDugum = {};
  sahne.traverse((o) => { const m = o.name && KOLTUK_AD.exec(o.name); if (m) koltukDugum[+m[1]] = o; });
  const ham = [];
  const v = new THREE.Vector3();
  for (const no of Object.keys(koltukDugum).map(Number).sort((a, b) => a - b)) {
    koltukDugum[no].getWorldPosition(v);
    // düğüm orijini koltuk kutusunun ortasında olabilir (gerçek modelde öyle): ön yüz (zOn) ve taban (yTaban) kutudan okunur
    const kb = new THREE.Box3().setFromObject(koltukDugum[no]);
    ham.push({ no, x: v.x, y: v.y, z: v.z, zOn: kb.min.z, zArka: kb.max.z, yTaban: kb.min.y, dugum: koltukDugum[no] });
  }
  if (!ham.length) {   // GLB'de koltuk düğümü yoksa olcu.json'dan üret (geçici güvenlik ağı)
    uyarilar.push('ic_koltuk_NN düğümü bulunamadı: konumlar olcu.json ve VARSAYILAN sütun x değerlerinden üretildi');
    const X = [-0.85, 0.37, 0.92]; let no = 0;
    for (let r = 0; r < olcu.koltuk_sira; r++) for (let i = 0; i < 3; i++) { no++; ham.push({ no, x: X[i], y: tabanY, z: zOn + -olcu.ilk_sira_y + r * olcu.koltuk_aralik, dugum: null }); }
  }
  // Sıralar fiziksel sıraya göre gruplanır (2026-12-07): sıra aralığı = ardışık koltuk z farklarının (>5 cm) ortancası; sıranın ilk
  // koltuğundan yarım aralıktan az gerideki koltuk aynı sıradadır. Eski Math.round(z/0.05) gruplaması ön sıra cam koltuğunu (0,23 m geride) ayrı sıra sayıyordu.
  const zSirali = ham.map((k) => k.z).sort((a, b) => a - b);
  const zFark = []; for (let i = 1; i < zSirali.length; i++) if (zSirali[i] - zSirali[i - 1] > 0.05) zFark.push(zSirali[i] - zSirali[i - 1]);
  zFark.sort((a, b) => a - b);
  const siraAralik = zFark.length ? zFark[Math.floor(zFark.length / 2)] : (olcu.koltuk_aralik || 0.75);
  const siraAnahtar = [];   // her sıranın en öndeki koltuğunun z'si
  for (const z of zSirali) if (!siraAnahtar.length || z - siraAnahtar[siraAnahtar.length - 1] >= siraAralik / 2) siraAnahtar.push(z);
  const satirlar = {};
  for (const k of ham) { let r = 0; while (r + 1 < siraAnahtar.length && k.z >= siraAnahtar[r + 1]) r++; k.sira = r + 1; (satirlar[k.sira] ||= []).push(k); }
  // Düzen otomatik: sırada 3 koltuk varsa eski 1+2 (tekli/ikili); yoksa 2+2 (gerçek Tourismo modeli). 2+2'de koridor ortası
  // dört koltuklu sıraların iç koltuk çiftinin orta noktasıdır (modelde x=0); kapı boşluğu sırasında koltuk eksik olabilir.
  const koridor = (() => {
    const dortlu = Object.values(satirlar).filter((r) => r.length === 4);
    if (!dortlu.length) return ayar.koridorX;
    const o = dortlu.map((r) => { const s = r.map((k) => k.x).sort((a, b) => a - b); return (s[1] + s[2]) / 2; }).sort((a, b) => a - b);
    return o[Math.floor(o.length / 2)];
  })();
  // 2+1 düzende (3 koltuklu tam sıralar var) sütun x'leri tam sıraların ortancasıdır; 2 koltuklu sıra (dolap) koltukları en yakın sütuna atanır
  const sutunX = (() => {
    const t3 = Object.values(satirlar).filter((r) => r.length === 3);
    if (!t3.length) return null;
    return [0, 1, 2].map((i) => { const a = t3.map((r) => r.map((k) => k.x).sort((p, q) => p - q)[i]).sort((p, q) => p - q); return a[Math.floor(a.length / 2)]; });
  })();
  for (const sira of Object.keys(satirlar)) {
    const r = satirlar[sira].sort((a, b) => a.x - b.x);
    r.forEach((k, i) => {
      if (r.length === 3) k.taraf = ayar.koltukSirasiX[i];
      else if (sutunX && r.length < 3) { let j = 0; for (let c = 1; c < 3; c++) if (Math.abs(k.x - sutunX[c]) < Math.abs(k.x - sutunX[j])) j = c; k.taraf = ayar.koltukSirasiX[j]; }
      else { const d = k.x - koridor; k.taraf = (d < 0 ? 'sol-' : 'sag-') + (Math.abs(d) > 0.7 ? 'cam' : 'koridor'); }
    });
  }
  // koltuk sayısı modelden okunur; sözleşme: numaralar 1..N kesintisiz, sıra sayısı olcu.koltuk_sira
  const nolar = ham.map((k) => k.no);
  if (nolar.some((n, i) => n !== i + 1)) uyarilar.push(`koltuk numaraları 1..${ham.length} kesintisiz değil`);
  if (olcu.koltuk_sira && siraAnahtar.length !== olcu.koltuk_sira) uyarilar.push(`koltuk sıra sayısı ${siraAnahtar.length}, olcu.json koltuk_sira=${olcu.koltuk_sira}`);

  const model = {
    kok: sahne, gltf, olcu, ayar, sinir, uyarilar, koridorX: koridor, koltukSayisi: ham.length, siraSayisi: siraAnahtar.length, gecici: !!(sahne.userData && sahne.userData.gecici),
    disler, icler, surler, icUst, koltuklar: ham, koltukDugum,
    olcum: { boyut: boyut.clone().multiplyScalar(olcek), olcek, duzelt },

    /** Koltuk konumları (site koordinatı). */
    koltukKonumlari() { return ham.map((k) => ({ no: k.no, sira: k.sira, taraf: k.taraf, x: k.x, y: k.y, z: k.z })); },
    /** sayfa.js / koltuk sayfasının beklediği yerlesim.json biçimi. */
    yerlesim() {
      return { uyari: 'Konumlar tourismo.glb koltuk düğümlerinden üretildi', olcu: { uzunluk_m: olcu.L, zemin_yukseklik_m: olcu.yolcu_taban_z },
        koltuklar: ham.map((k) => ({ no: k.no, sira: k.sira, taraf: k.taraf, x_m: +k.x.toFixed(3), z_m: +k.z.toFixed(3), ozel: k.sira === 1 ? 'on-sira' : null })) };
    },
    /** kameralar.json biçimi: oturan yolcunun göz konumu ve ileri bakış. */
    kameralar() {
      return { kameralar: ham.map((k) => ({ no: k.no, sira: k.sira, taraf: k.taraf, pos: [+k.x.toFixed(3), tabanY + ayar.gozY, +(k.z + 0.25).toFixed(3)], hedef: [+k.x.toFixed(3), tabanY + ayar.gozY - 0.08, +(k.z - 2.75).toFixed(3)] })) };
    },
    /** Kamera (dünya koordinatı) içeride mi? */
    icerdeMi(p) {
      const o = olcu, yTav = tabanY + (o.ic_tavan_z - o.yolcu_taban_z) + 0.1;
      return Math.abs(p.x) < o.ic_yari_en + 0.02 && p.z > zOn + 0.15 && p.z < zOn + o.L - 0.35 && p.y > tabanY - 0.6 && p.y < yTav;
    },
    /** Dış kabuğu göster/gizle (sürücü yeri ve iç etkilenmez). */
    disGoster(g) { for (const o of disler) o.visible = g; for (const o of digerleri) o.visible = g; },
    icUstGoster(g) { for (const o of icUst) o.visible = g; },
    /** Her karede çağır: kamera içerideyse dış kabuğu gizler, iç tavan/rafları açar. */
    guncelle(kamPos) { const i = model.icerdeMi(kamPos); model.disGoster(!i); model.icUstGoster(i); return i; },
    /** Yalnız bir parçayı göster (inceleme/hata ayıklama). */
    yalnizca(ad) { const m = { dis: disler, ic: icler, sur: surler }; for (const k of Object.keys(m)) for (const o of m[k]) o.visible = (ad == null || k === ad); },
  };
  // ölçüm/hata ayıklama: son yüklenen model ve hepsi (olc.py "model gerçekten yüklendi" denetimi bunu okur)
  try { globalThis.__tourismo = model; (globalThis.__tourismoListe ||= []).push(model); } catch (e) { /* yok say */ }
  return model;
}
