// Varyasyon 3 · Yolculuk haritası: 3D Türkiye, ışıklı hat ağı, Konya → İstanbul rotasında ilerleyen otobüs.
// Harita verisi: ../veri/harita.json (Natural Earth dış hattı, Özkaymak sefer arama servisi 02.12.2026).
// Koordinat: SVG (x, y) → dünya (X, Z) = ((x - 500) * S, (y - 217) * S); kara üstü y = 0, kuzey -Z.
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/meshopt_decoder.module.js';
import { sehirBul } from '../../js/ortak.js';

const S = 0.1, CX = 500, CY = 217;
export const dunya = (x, y, h = 0) => new THREE.Vector3((x - CX) * S, h, (y - CY) * S);
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kaba = matchMedia('(pointer: coarse)').matches;
const sinir = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, x) => { const t = sinir((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const kar = (a, b, t) => a + (b - a) * t;
const v3r = (h) => new THREE.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);   // sRGB ham renk (özel gölgelendiriciler ton eşlemesiz)
const kolay = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DERECE = Math.PI / 180;

// ---------- ortak gölgelendirici parçaları ----------
const SIS = `
uniform vec3 sisRenk; uniform float sisYakin; uniform float sisUzak;
float sisPay(vec3 w){ return smoothstep(sisYakin, sisUzak, distance(w, cameraPosition)); }`;

export function haritaSahnesi({ renderer, H, telefon }) {
  const sahne = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, 0.05, 4000);
  const U = {
    zaman: { value: 0 }, safak: { value: 0 },
    sisRenk: { value: v3r(0x050a18) }, sisYakin: { value: 120 }, sisUzak: { value: 420 },
  };

  // ---------- gökyüzü ----------
  const gokMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { safak: U.safak, sisRenk: U.sisRenk, gunes: { value: new THREE.Vector3(0.75, 0.1, -0.66).normalize() } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); vec4 m = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*m; gl_Position.z = gl_Position.w*0.9999; }',
    fragmentShader: `uniform float safak; uniform vec3 sisRenk; uniform vec3 gunes; varying vec3 p;
      void main(){
        float y = p.y;
        vec3 gUst = mix(vec3(.008,.014,.04), vec3(.11,.16,.36), safak);
        vec3 gOrta = mix(vec3(.03,.05,.12), vec3(.62,.38,.46), safak);
        vec3 gUfuk = mix(vec3(.05,.08,.18), vec3(1.0,.62,.38), safak);
        vec3 c = mix(gUfuk, gOrta, smoothstep(0.0, 0.10, y));
        c = mix(c, gUst, smoothstep(0.08, 0.55, y));
        float g = max(dot(p, gunes), 0.);
        c += vec3(1.0,.70,.42) * pow(g, 24.) * 0.9 * safak + vec3(1.,.55,.35) * pow(g, 4.) * .25 * safak;
        c = mix(sisRenk, c, smoothstep(-0.015, 0.09, y));
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const gok = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), gokMat);
  gok.renderOrder = -10; sahne.add(gok);

  // yıldızlar
  const yildizMat = new THREE.PointsMaterial({ color: 0xc8d4ff, size: 1.3, sizeAttenuation: false, transparent: true, opacity: 0.8, depthWrite: false, fog: false });
  {
    const n = 1400, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, e = 0.03 + Math.pow(Math.random(), 0.7) * 1.4;
      pos.set([Math.cos(a) * Math.cos(e) * 1500, Math.sin(e) * 1500, Math.sin(a) * Math.cos(e) * 1500], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sahne.add(new THREE.Points(g, yildizMat));
  }

  // ---------- deniz / zemin ----------
  const denizMat = new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float safak; ${SIS} varying vec3 vW;
      void main(){
        vec3 c = mix(vec3(.012,.022,.05), vec3(.10,.085,.11), safak);
        vec2 g = abs(fract(vW.xz/5.0 - .5) - .5) / fwidth(vW.xz/5.0);
        float cizgi = 1. - min(min(g.x, g.y), 1.);
        float yakin = exp(-dot(vW.xz, vW.xz) / 5200.);
        c += vec3(.10,.16,.38) * cizgi * .22 * (0.35 + yakin);
        c += vec3(.05,.09,.25) * yakin * .55;
        gl_FragColor = vec4(mix(c, sisRenk, sisPay(vW)), 1.);
      }`,
  });
  const deniz = new THREE.Mesh(new THREE.PlaneGeometry(3400, 3400), denizMat);
  deniz.rotation.x = -Math.PI / 2; deniz.position.y = -0.09; sahne.add(deniz);

  // ---------- Türkiye: kabartma kara ----------
  const KALIN = 0.07;
  const poligonlar = H.yol.map((d) => {
    const p = []; d.replace(/[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g, (_, x, y) => { p.push([+x, +y]); return ''; }); return p;
  });
  const karaUst = new THREE.ShaderMaterial({
    uniforms: { ...U, odak: { value: new THREE.Vector3() }, odakGuc: { value: 0 }, hucre: { value: telefon ? 11 : 8 }, noktaGuc: { value: 1 }, odakR: { value: 7 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float safak; uniform vec3 odak; uniform float odakGuc; uniform float hucre; uniform float noktaGuc; uniform float odakR; ${SIS} varying vec3 vW;
      float katman(vec2 xz, float c){ vec2 f = fract(xz / c) - .5; float d = length(f); float w = fwidth(d); float n = 1. - smoothstep(.17 - w, .17 + w, d); return mix(n, .09, smoothstep(.1, .4, w)); }
      void main(){
        // ekranda sabit boyutlu nokta ızgarası: yakınlaştıkça ince katmana geçer
        vec2 fw = fwidth(vW.xz);
        float px = max(fw.x, fw.y);
        float lv = clamp(log2(px * hucre / .42), -6., 6.);
        float l0 = floor(lv), fr = smoothstep(0., 1., lv - l0);
        float c0 = .42 * exp2(l0);
        float nokta = mix(katman(vW.xz, c0), katman(vW.xz, c0 * 2.), fr);
        vec3 taban = mix(vec3(.022,.036,.085), vec3(.04,.05,.09), safak);
        vec3 nr = mix(vec3(.22,.33,.68), vec3(.46,.55,.8), safak * .6) * noktaGuc;
        float yak = exp(-pow(length(vW.xz - odak.xz) / odakR, 2.)) * odakGuc;
        vec3 c = taban + nr * nokta * (.5 + yak * 1.1) + vec3(.16,.24,.6) * yak * .14;
        gl_FragColor = vec4(mix(c, sisRenk, sisPay(vW)), 1.);
      }`,
  });
  const karaYan = new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float safak; ${SIS} varying vec3 vW;
      void main(){
        float t = clamp((vW.y + ${KALIN.toFixed(2)}) / ${KALIN.toFixed(2)}, 0., 1.);
        vec3 c = mix(vec3(.008,.012,.03), mix(vec3(.25,.38,1.0), vec3(.9,.66,.55), safak*.5), pow(t, 6.) * .75);
        gl_FragColor = vec4(mix(c, sisRenk, sisPay(vW)), 1.);
      }`,
  });
  const kara = new THREE.Group(); sahne.add(kara);
  const kiyiNoktalari = [];
  for (const p of poligonlar) {
    const shp = new THREE.Shape(p.map(([x, y]) => new THREE.Vector2((x - CX) * S, -(y - CY) * S)));
    const geo = new THREE.ExtrudeGeometry(shp, { depth: KALIN, bevelEnabled: false, curveSegments: 1 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, -KALIN, 0);
    kara.add(new THREE.Mesh(geo, [karaUst, karaYan]));
    kiyiNoktalari.push(p.map(([x, y]) => dunya(x, y, 0.012)));
  }

  // karanın altından yayılan yumuşak ışık (masa ışığı hissi)
  const altIsikTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const altIsik = new THREE.Mesh(new THREE.PlaneGeometry(170, 85), new THREE.MeshBasicMaterial({ map: altIsikTex, color: 0x2f4bc0, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  altIsik.rotation.x = -Math.PI / 2; altIsik.position.set(-4, -0.085, 2); altIsik.renderOrder = 1; sahne.add(altIsik);

  // ---------- şerit (ribbon) üretici ----------
  function seritGeo(noktalar, yari, kapali = false, ek = null) {
    const n = noktalar.length, pos = [], ser = [], rot = [], idx = [];
    let d = 0;
    for (let i = 0; i < n; i++) {
      const p = noktalar[i];
      const a = noktalar[i > 0 ? i - 1 : (kapali ? n - 1 : 0)], b = noktalar[i < n - 1 ? i + 1 : (kapali ? 0 : n - 1)];
      let tx = b.x - a.x, tz = b.z - a.z; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L;
      if (i > 0) d += p.distanceTo(noktalar[i - 1]);
      pos.push(p.x - tz * yari, p.y, p.z + tx * yari, p.x + tz * yari, p.y, p.z - tx * yari);
      ser.push(d, -yari, d, yari);
      if (ek) rot.push(...ek, ...ek);
      if (i < n - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    if (kapali) { const k = (n - 1) * 2; idx.push(k, k + 1, 0, k + 1, 1, 0); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('serit', new THREE.Float32BufferAttribute(ser, 2));
    if (ek) g.setAttribute('rota', new THREE.Float32BufferAttribute(rot, ek.length));
    g.setIndex(idx); g.userData.L = d;
    return g;
  }
  const birlestir = (geos, ekBoy) => {
    const g = new THREE.BufferGeometry(); let pos = [], ser = [], rot = [], idx = [], ofs = 0;
    for (const x of geos) {
      pos.push(...x.attributes.position.array); ser.push(...x.attributes.serit.array);
      if (ekBoy) rot.push(...x.attributes.rota.array);
      for (const i of x.index.array) idx.push(i + ofs);
      ofs += x.attributes.position.count;
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('serit', new THREE.Float32BufferAttribute(ser, 2));
    if (ekBoy) g.setAttribute('rota', new THREE.Float32BufferAttribute(rot, ekBoy));
    g.setIndex(idx); return g;
  };

  // ---------- kıyı ışığı ----------
  const kiyiMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { ...U, genislik: { value: 0.3 }, acilis: { value: 0 }, yakin: { value: 1 } },
    vertexShader: 'attribute vec2 serit; varying vec2 vS; varying vec3 vW; void main(){ vS = serit; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float safak; uniform float genislik; uniform float acilis; uniform float yakin; ${SIS} varying vec2 vS; varying vec3 vW;
      void main(){
        float v = vS.y / genislik; if (abs(v) > 1.) discard;
        float a = exp(-v*v*30.) * .9 + exp(-v*v*3.) * .22;
        a *= smoothstep(0., 1., acilis * 1.15 - fract(vS.x / 420.) );
        vec3 c = mix(vec3(.42,.58,1.0), vec3(1.,.74,.58), safak * .65);
        gl_FragColor = vec4(c, a * yakin * (1. - sisPay(vW)));
      }`,
  });
  const kiyiCizgiMat = new THREE.LineBasicMaterial({ color: 0x9fb2ff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  for (const n of kiyiNoktalari) { const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(n), kiyiCizgiMat); l.renderOrder = 2; sahne.add(l); }
  const kiyi = new THREE.Mesh(birlestir(kiyiNoktalari.map((n) => seritGeo(n, 0.45, true))), kiyiMat);
  kiyi.renderOrder = 2; sahne.add(kiyi);

  // ---------- hat ağı (tüm kalkışların benzersiz güzergâhları) ----------
  const nokta = (ad) => { const s = sehirBul(H, ad); return s ? { ad: s.ad, p: dunya(s.x, s.y, 0.03) } : null; };
  function egriNoktalar(duraklar, adim = 0.14) {
    const pts = [];
    for (const d of duraklar) { if (!pts.length || pts[pts.length - 1].distanceTo(d) > 0.08) pts.push(d.clone()); }
    if (pts.length < 2) return null;
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const n = Math.max(8, Math.ceil(c.getLength() / adim));
    return { egri: c, noktalar: c.getSpacedPoints(n), kont: pts };
  }
  const gorulen = new Set(), agGeo = [];
  const KONYA = nokta('Konya').p;
  let rs = 1;
  for (const [kalkis, liste] of Object.entries(H.hat)) for (const h of liste) {
    const anahtar = h.g.join('>');
    if (gorulen.has(anahtar)) continue; gorulen.add(anahtar);
    const dur = h.g.map(nokta).filter(Boolean).map((x) => x.p);
    const e = egriNoktalar(dur); if (!e) continue;
    rs = (rs * 9301 + 49297) % 233280;
    agGeo.push(seritGeo(e.noktalar, 0.5, false, [rs / 233280, 0, kalkis === 'Konya' ? 1 : 0]));
    const L = agGeo[agGeo.length - 1].userData.L;
    const r = agGeo[agGeo.length - 1].attributes.rota.array; for (let i = 1; i < r.length; i += 3) r[i] = L;
  }
  const agMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { ...U, genislik: { value: 0.3 }, acilis: { value: 0 }, genel: { value: 1 }, akis: { value: 1 } },
    vertexShader: 'attribute vec2 serit; attribute vec3 rota; varying vec2 vS; varying vec3 vR; varying vec3 vW; void main(){ vS = serit; vR = rota; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float zaman; uniform float safak; uniform float genislik; uniform float acilis; uniform float genel; uniform float akis; ${SIS}
      varying vec2 vS; varying vec3 vR; varying vec3 vW;
      void main(){
        float v = vS.y / genislik; if (abs(v) > 1.) discard;
        float L = vR.y, t = vS.x;
        float on = acilis * (L + 8.) - t;
        float ac = smoothstep(0., 2.5, on);
        float bas = exp(-pow(on - 1.2, 2.) * .8) * step(acilis, .999);
        float s = fract(t / 6.5 - zaman * .42 * akis + vR.x * 7.);
        float kuyruk = pow(s, 8.) * 2.2 * akis;
        float govde = exp(-v*v*16.), hale = exp(-v*v*2.2) * .42;
        float g = (.34 + kuyruk) * ac + bas * 2.;
        g *= smoothstep(0., .5, t) * smoothstep(0., .5, L - t);
        g *= mix(.55, 1., vR.z) * genel;
        vec3 mavi = mix(vec3(.38,.52,1.0), vec3(.85,.62,.78), safak * .5);
        vec3 c = mix(mavi, vec3(1.,.97,.92), clamp(kuyruk * .45 + bas, 0., 1.));
        gl_FragColor = vec4(c, (govde + hale) * g * (1. - sisPay(vW)));
      }`,
  });
  const ag = new THREE.Mesh(birlestir(agGeo, 3), agMat);
  ag.renderOrder = 3; sahne.add(ag);

  // ---------- şehir noktaları ----------
  const sehirler = [];
  for (const [ad, s] of Object.entries(H.sehir)) {
    if (/\(|Tren|Garaj|Kavşağı|Laura|Esenler$/.test(ad) && !/İstanbul \(Esenler\)/.test(ad)) continue;
    sehirler.push({ ad, p: dunya(s.x, s.y, 0.05), kalkis: !!H.hat[ad] });
  }
  const noktaGeo = new THREE.BufferGeometry();
  noktaGeo.setAttribute('position', new THREE.Float32BufferAttribute(sehirler.flatMap((x) => [x.p.x, x.p.y, x.p.z]), 3));
  noktaGeo.setAttribute('boy', new THREE.Float32BufferAttribute(sehirler.map((x) => (x.ad === 'Konya' ? 2.6 : x.kalkis ? 1.5 : 0.9)), 1));
  const noktaMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...U, olcek: { value: 400 }, genel: { value: 1 } },
    vertexShader: `attribute float boy; uniform float olcek; varying float vB; varying vec3 vW;
      void main(){ vB = boy; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 m = viewMatrix*w; gl_Position = projectionMatrix*m; gl_PointSize = clamp(boy * olcek / -m.z, 2.5, 46.); }`,
    fragmentShader: `uniform float genel; ${SIS} varying float vB; varying vec3 vW;
      void main(){ vec2 q = gl_PointCoord - .5; float d = length(q) * 2.; if (d > 1.) discard;
        float a = smoothstep(.42, .28, d) + exp(-d*d*5.) * .45;
        vec3 c = vB > 2. ? vec3(1.,.86,.78) : vec3(.78,.86,1.);
        gl_FragColor = vec4(c, a * genel * (1. - sisPay(vW))); }`,
  });
  const noktalar = new THREE.Points(noktaGeo, noktaMat); noktalar.renderOrder = 4; sahne.add(noktalar);

  // Konya nabız halkaları
  const halkaMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { faz: { value: 0 }, genel: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float faz; uniform float genel; varying vec2 vU;
      void main(){ float d = length(vU - .5) * 2.; float r = faz; float a = exp(-pow((d - r) * 14., 2.)) * (1. - r) * genel; gl_FragColor = vec4(1.,.86,.8, a); }`,
  });
  const halkalar = [0, 0.5].map((f) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), halkaMat.clone());
    m.rotation.x = -Math.PI / 2; m.position.copy(KONYA).setY(0.06); m.userData.f = f; m.renderOrder = 5;
    sahne.add(m); return m;
  });

  // Konya ışık sütunu (açılışta merkez işareti)
  const sutunMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { guc: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float guc; varying vec2 vU;
      void main(){ float x = abs(vU.x - .5) * 2.; float a = (exp(-x*x*90.) * .85 + exp(-x*x*9.) * .3) * pow(1. - vU.y, 1.4) * smoothstep(0., .04, vU.y) * guc; gl_FragColor = vec4(1.,.88,.74, a); }`,
  });
  const isikSutun = [0, Math.PI / 2].map((r) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 16), sutunMat);
    m.position.copy(KONYA).setY(8); m.rotation.y = r + 0.6; m.renderOrder = 7; sahne.add(m); return m;
  });

  // ---------- seçili rota: Konya → İstanbul (gerçek durak sırası) ----------
  const konyaIst = (H.hat.Konya || []).find((h) => h.v === 'İstanbul');
  const rotaDuraklar = (konyaIst ? konyaIst.g : ['Konya', 'Akşehir', 'Çay', 'Afyon', 'Kütahya', 'Bozüyük', 'İnegöl', 'Bursa', 'Gebze', 'İst(Dudullu)', 'İst(Alibeyköy)', 'İst(Esenler)'])
    .map((g) => { const n = nokta(g); return n ? { ham: g, ad: n.ad, p: n.p } : null; }).filter(Boolean);
  const rotaE = egriNoktalar(rotaDuraklar.map((d) => d.p), 0.05);
  const rotaEgri = rotaE.egri;
  const rotaL = rotaEgri.getLength();
  {   // her durağın rota üzerindeki uzaklığı
    const n = rotaE.kont.length - 1, bol = n * 60, boylar = rotaEgri.getLengths(bol);
    let k = 0;
    for (const d of rotaDuraklar) {
      while (k < n && rotaE.kont[k].distanceTo(d.p) > 0.081) k++;
      d.u = boylar[Math.min(bol, k * 60)] / rotaL;
      d.d = d.u * rotaL;
    }
  }
  const rotaMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { ...U, genislik: { value: 0.2 }, dolu: { value: 0 }, gorunur: { value: 0 } },
    vertexShader: 'attribute vec2 serit; varying vec2 vS; varying vec3 vW; void main(){ vS = serit; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float zaman; uniform float safak; uniform float genislik; uniform float dolu; uniform float gorunur; ${SIS}
      varying vec2 vS; varying vec3 vW;
      void main(){
        float v = vS.y / genislik; if (abs(v) > 1.) discard;
        float t = vS.x;
        float arka = step(t, dolu);
        float yakin = exp(-(dolu - t) * .22);
        float govde = exp(-v*v*13.), hale = exp(-v*v*1.8) * .4;
        float on = (1. - arka) * step(.45, fract((t - zaman * .9) / .55)) * exp(-(t - dolu) * .08);
        float a = arka * (govde * (1.1 + 1.6 * yakin) + hale * (.5 + yakin)) + on * govde * .55;
        vec3 sicak = mix(vec3(1.,.86,.62), vec3(1.,.93,.85), safak);
        vec3 c = mix(vec3(.45,.6,1.), sicak, clamp(yakin * 1.2, 0., 1.));
        c = mix(c, vec3(.8,.86,1.), 1. - arka);
        gl_FragColor = vec4(c, a * gorunur * (1. - sisPay(vW) * .85));
      }`,
  });
  const rota = new THREE.Mesh(seritGeo(rotaEgri.getSpacedPoints(Math.ceil(rotaL / 0.05)).map((p) => p.setY(0.045)), 0.6), rotaMat);
  rota.renderOrder = 6; sahne.add(rota);

  // durak ışık direkleri
  const direkMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { guc: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float guc; varying vec2 vU;
      void main(){ float x = abs(vU.x - .5) * 2.; float a = exp(-x*x*7.) * pow(1. - vU.y, 2.2) * guc * .75; gl_FragColor = vec4(1.,.9,.78, a); }`,
  });
  const direkler = rotaDuraklar.map((d) => {
    const g = new THREE.Group(); g.position.copy(d.p).setY(0);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.9), direkMat.clone()); m.position.y = 0.45;
    const m2 = m.clone(); m2.material = m.material; m2.rotation.y = Math.PI / 2;
    g.add(m, m2); g.scale.y = 0.001; g.visible = false; sahne.add(g); return g;
  });

  // ---------- otobüs ----------
  const otobus = new THREE.Group(); sahne.add(otobus);
  const OLCEK = 0.11;
  const ic = new THREE.Group(); ic.scale.setScalar(OLCEK); otobus.add(ic);
  // zeminde sıcak ışık halesi + far ışığı
  const haleTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const farTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, 'rgba(255,240,215,.9)'); g.addColorStop(1, 'rgba(255,240,215,0)');
    x.filter = 'blur(7px)'; x.fillStyle = g; x.beginPath(); x.moveTo(27, 250); x.lineTo(37, 250); x.lineTo(56, 20); x.lineTo(8, 20); x.closePath(); x.fill();
    return new THREE.CanvasTexture(c);
  })();
  const zeminHale = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: haleTex, color: 0xffb070, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  zeminHale.rotation.x = -Math.PI / 2; zeminHale.position.y = 0.06; otobus.add(zeminHale);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.6), new THREE.MeshBasicMaterial({ map: farTex, color: 0xffe9c8, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  far.rotation.x = -Math.PI / 2; far.position.set(0, 0.07, -0.7 - 1.3); otobus.add(far);
  const isaret = new THREE.Sprite(new THREE.SpriteMaterial({ map: haleTex, color: 0xffd2a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: false }));
  isaret.scale.set(0.05, 0.05, 1); isaret.position.y = 0.5; otobus.add(isaret);
  otobus.position.copy(rotaDuraklar[0].p).setY(0);
  otobus.visible = false;

  // ışıklar (yalnız otobüsü aydınlatır)
  const hemi = new THREE.HemisphereLight(0x8ea0d8, 0x0a0c14, 0.6); sahne.add(hemi);
  const gunesIsik = new THREE.DirectionalLight(0xb8c8ff, 0.6); sahne.add(gunesIsik); sahne.add(gunesIsik.target);
  const dolgu = new THREE.DirectionalLight(0x5a74ff, 0.5); sahne.add(dolgu); sahne.add(dolgu.target);
  {   // ortam yansıması: lacivert gök + sıcak ufuk bandı
    const es = new THREE.Scene();
    es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 p; void main(){ float y = p.y; vec3 c = mix(vec3(.5,.35,.3), vec3(.10,.14,.30), smoothstep(0.,.5,y)); c = mix(vec3(.02,.02,.03), c, smoothstep(-.05,.02,y)); c += vec3(1.,.75,.5)*pow(max(dot(p, normalize(vec3(.6,.15,-.8))),0.),30.)*2.; gl_FragColor = vec4(c,1.); }' })));
    const pm = new THREE.PMREMGenerator(renderer);
    sahne.environment = pm.fromScene(es, 0.02).texture; sahne.environmentIntensity = 0.7;
  }

  let otobusHazir = false;
  const hazir = new Promise((ok) => {
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load('../model/dis.glb', (g) => {
      const m = g.scene;
      m.traverse((o) => {
        if (!o.isMesh) return;
        const mt = o.material, ad = mt.name;
        if (ad === 'cam_koyu') { o.material = new THREE.MeshPhysicalMaterial({ color: 0x0a0e16, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.82, envMapIntensity: 1.8 }); }
        if (ad === 'cam_ic_isik') o.material = new THREE.MeshBasicMaterial({ color: 0xffc98e, toneMapped: false });
        if (/^boya_(sag|sol|on|arka)$/.test(ad)) { const map = mt.map; if (map) map.anisotropy = renderer.capabilities.getMaxAnisotropy(); o.material = new THREE.MeshPhysicalMaterial({ map, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08 }); }
        if (ad === 'teker_yuvasi') o.material = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 1 });
        if (ad === 'govde_beyaz') o.material = new THREE.MeshPhysicalMaterial({ color: 0xf5f6f8, roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 });
        if (ad === 'jant_krom') o.material = new THREE.MeshStandardMaterial({ color: 0xeef1f5, metalness: 0.8, roughness: 0.18, envMapIntensity: 2 });
        if (ad === 'lastik') o.material = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.9 });
        if (ad === 'siyah_parlak') o.material = new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
        if (ad === 'ozkaymak_mavi') { o.material = mt.clone(); o.material.color.set(0x3550b8); }
      });
      const kutu = new THREE.Box3().setFromObject(m), mer = kutu.getCenter(new THREE.Vector3());
      m.position.set(-mer.x, -kutu.min.y, -mer.z);
      // far parıltıları (gövde önü: model -z yönüne bakar)
      for (const sx of [-1, 1]) {
        const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: haleTex, color: 0xfff1da, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
        f.scale.set(1.5, 0.9, 1); f.position.set(sx * 1.1, kutu.min.y + 0.85, kutu.min.z - 0.05); f.userData.far = true; m.add(f);
      }
      ic.add(m);
      otobusHazir = true; otobus.userData.boy = (kutu.max.z - kutu.min.z) * OLCEK;
      renderer.compile(sahne, cam);
      ok();
    }, undefined, (e) => { console.warn('Otobüs modeli yüklenemedi', e); ok(); });
  });

  // ---------- kamera ----------
  const durum = { p: 0, t0: performance.now(), fare: 0, gecici: null };
  const kamera = { T: new THREE.Vector3(), D: 100, fi: 54 * DERECE, te: 0, fov: 38, ox: 0, oy: 0, ilk: true };
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _t = new THREE.Vector3();
  const BASLIK = Math.atan2(-(rotaDuraklar.at(-1).p.x - KONYA.x), -(rotaDuraklar.at(-1).p.z - KONYA.z));   // rota genel yönünün tersinden bakan kamera açısı
  function sigdir(D) {   // dikey ekranda yatay görüşü koru
    const a = cam.aspect;
    return a >= 1 ? D : D * Math.min(2.1, 1 + (1 / a - 1) * 0.55);
  }
  function acilisDurumu(sn) {
    const a = cam.aspect;
    const vfov = (a >= 1 ? 36 : 46) * DERECE;
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * a);
    const pay = a >= 1.2 ? 0.8 : a >= 0.9 ? 0.9 : a < 0.6 ? 1.22 : 1.05;
    let D = (100 / pay / 2) / Math.tan(hfov / 2) * 1.02;
    const giris = azHareket ? 1 : kolay(sinir(sn / 3.2, 0, 1));
    D *= kar(1.35, 1, giris);
    return {
      T: _t.set(a >= 1.2 ? 2 : a < 0.9 ? -5 : 0, 0, a >= 1 ? 4 : 2),
      D, fi: kar(78, a >= 1 ? 46 : 48, giris) * DERECE,
      te: (a >= 1.2 ? 12 : 0) * DERECE + (azHareket ? 0 : Math.sin(sn * 0.12) * 4 * DERECE) + durum.fare * 3 * DERECE,
      fov: a >= 1 ? 36 : 46,
      ox: a >= 1.2 ? -0.2 : 0, oy: a >= 1.2 ? -0.1 : (a >= 0.9 ? -0.14 : a < 0.6 ? -0.2 : -0.22),
    };
  }
  const _y = new THREE.Vector3();
  let yumBaslik = BASLIK;
  function yolculukDurumu(s, dt) {
    const u = sinir(s, 0, 1);
    rotaEgri.getPointAt(u, _a); rotaEgri.getTangentAt(Math.min(0.999, u + 0.01), _y);
    const yerel = Math.atan2(-_y.x, -_y.z);
    let fark = yerel - BASLIK; fark = Math.atan2(Math.sin(fark), Math.cos(fark));
    const hedefBaslik = BASLIK + fark * 0.35;
    yumBaslik = dt == null ? hedefBaslik : kar(yumBaslik, hedefBaslik, 1 - Math.exp(-dt * 2));
    const a = cam.aspect;
    return {
      T: new THREE.Vector3().copy(_a).addScaledVector(_y, 1.2),
      D: sigdir(kar(30, 12.5, ss(0, 1, u))),
      fi: kar(50, 15, ss(0.4, 1, u)) * DERECE,
      te: yumBaslik, fov: a >= 1 ? 40 : 52,
      ox: a >= 1.2 ? -0.1 : 0, oy: a >= 1.2 ? 0 : 0.1,
    };
  }
  function varisDurumu(k) {   // k: 0 → 1 kahraman çekimi, 1 → 2 ön camdan içeri
    rotaEgri.getPointAt(1, _a); rotaEgri.getTangentAt(0.999, _y);
    const on = Math.atan2(_y.x, _y.z);   // otobüsün ön yönü (kamera bu yönden bakar)
    const a = cam.aspect;
    if (k <= 1) {
      const e = kolay(k);
      return { T: _a.clone().setY(0.2), D: a >= 1 ? kar(5.5, 3.4, e) : kar(4.4, 3.0, e), fi: kar(15, 6, e) * DERECE, te: on - 58 * DERECE, fov: a >= 1 ? 34 : 46, ox: a >= 1.2 ? -0.06 : 0, oy: a >= 1.2 ? 0 : 0.04 };
    }
    const e = kolay(k - 1), boy = (otobus.userData.boy || 1.35) / 2;
    const onNokta = _a.clone().addScaledVector(_y, boy * 0.55).setY(0.2);
    return { T: onNokta, D: kar(a >= 1 ? 3.4 : 3.0, a >= 1 ? 1.5 : 1.35, e), fi: kar(6, 3, e) * DERECE, te: on + kar(-58, -34, e) * DERECE, fov: kar(a >= 1 ? 34 : 46, a >= 1 ? 44 : 54, e), ox: 0, oy: 0 };
  }
  function karistir(A, B, t) {
    let d = B.te - A.te; d = Math.atan2(Math.sin(d), Math.cos(d));
    return { T: A.T.clone().lerp(B.T, t), D: Math.exp(kar(Math.log(A.D), Math.log(B.D), t)), fi: kar(A.fi, B.fi, t), te: A.te + d * t, fov: kar(A.fov, B.fov, t), ox: kar(A.ox, B.ox, t), oy: kar(A.oy, B.oy, t) };
  }
  // kaydırma payları
  const P = { acilisSon: 0.05, yolBas: 0.15, yolSon: 0.78, varis: 0.88, son: 1 };
  const yolS = (p) => kolayYol(sinir((p - P.yolBas) / (P.yolSon - P.yolBas), 0, 1));
  function kolayYol(t) { return t < 0.06 ? (t * t) / 0.12 + 0 : t > 0.94 ? 1 - ((1 - t) * (1 - t)) / 0.12 : (t - 0.03) / 0.94; }
  function hedefDurum(p, sn, dt) {
    const A = acilisDurumu(sn);
    if (p <= P.acilisSon) return A;
    if (p < P.yolBas) return karistir(A, yolculukDurumu(0, dt), kolay((p - P.acilisSon) / (P.yolBas - P.acilisSon)));
    if (p < P.yolSon) return yolculukDurumu(yolS(p), dt);
    if (p < P.varis) return karistir(yolculukDurumu(1, dt), varisDurumu(0), kolay((p - P.yolSon) / (P.varis - P.yolSon)));
    return varisDurumu(1 + sinir((p - P.varis) / (P.son - P.varis), 0, 1));
  }

  function kameraUygula(h, dt) {
    const k = kamera.ilk || dt == null ? 1 : 1 - Math.exp(-dt * 7);
    kamera.ilk = false;
    kamera.T.lerp(h.T, k);
    kamera.D = Math.exp(kar(Math.log(kamera.D), Math.log(h.D), k));
    kamera.fi = kar(kamera.fi, h.fi, k);
    let d = h.te - kamera.te; d = Math.atan2(Math.sin(d), Math.cos(d)); kamera.te += d * k;
    kamera.fov = kar(kamera.fov, h.fov, k); kamera.ox = kar(kamera.ox, h.ox, k); kamera.oy = kar(kamera.oy, h.oy, k);
    const { T, D, fi, te } = kamera;
    cam.position.set(T.x + D * Math.cos(fi) * Math.sin(te), T.y + D * Math.sin(fi), T.z + D * Math.cos(fi) * Math.cos(te));
    cam.lookAt(T);
    cam.fov = kamera.fov;
    const w = innerWidth, hh = innerHeight;
    if (Math.abs(kamera.ox) + Math.abs(kamera.oy) > 0.002) cam.setViewOffset(w, hh, kamera.ox * w, kamera.oy * hh, w, hh); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    U.sisYakin.value = D * 0.85; U.sisUzak.value = D * 3.4;
  }

  // ---------- durak etiketleri ve genel şehir adları (HTML) ----------
  const etiketKap = document.getElementById('etiketler');
  const ANA = telefon ? ['Konya', 'İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Adana'] : ['Konya', 'İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Adana', 'Mersin', 'Bursa', 'Kayseri', 'Alanya', 'Samsun', 'Gaziantep'];
  const genelEtiket = ANA.map((ad) => {
    const n = nokta(ad); if (!n) return null;
    const e = document.createElement('span'); e.className = 'h-etiket' + (ad === 'Konya' ? ' ana' : ''); e.textContent = ad;
    etiketKap.appendChild(e); return { e, p: n.p, ad, oncelik: ad === 'Konya' ? 10 : 1 };
  }).filter(Boolean);
  const durakAdi = (d) => d.ham.replace(/^İst\((.*)\)$/, 'İstanbul $1').replace(/^İstanbul \((.*)\)$/, 'İstanbul $1');
  const durakEtiket = rotaDuraklar.map((d, i) => {
    const e = document.createElement('span'); e.className = 'd-etiket';
    e.innerHTML = `<i>${String(i + 1).padStart(2, '0')}</i>${durakAdi(d)}`;
    etiketKap.appendChild(e); return { e, p: d.p, i, oncelik: 0 };
  });
  const _p = new THREE.Vector3();
  let engeller = [], otobusKutu = [];
  const _k = new THREE.Vector3();
  function otobusKutusu() {   // otobüsün ekrandaki kutusu: durak rozetleri üstüne binmesin
    otobusKutu = [];
    if (!otobus.visible) return;
    const w = innerWidth, h = innerHeight; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const L = (otobus.userData.boy || 1.35) / 2;
    for (const [dz, dy] of [[-L, 0], [L, 0], [-L, 0.42], [L, 0.42], [0, 0.2]]) {
      _k.set(0, dy, dz).applyMatrix4(otobus.matrixWorld).project(cam);
      const sx = (_k.x + 1) / 2 * w, sy = (1 - _k.y) / 2 * h;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    otobusKutu = [[x0 - 14, y0 - 14, x1 + 14, y1 + 10]];
  }
  function etiketYerlestir(liste) {
    const w = innerWidth, h = innerHeight, kutular = [];
    const sirali = liste.filter((x) => x.gor > 0.02).sort((a, b) => b.oncelik - a.oncelik);
    for (const x of liste) if (!(x.gor > 0.02)) { if (x.e.style.opacity !== '0') x.e.style.opacity = '0'; }
    for (const x of sirali) {
      _p.copy(x.p); _p.project(cam);
      const sx = (_p.x + 1) / 2 * w, sy = (1 - _p.y) / 2 * h;
      const gw = x.gw || (x.gw = x.e.offsetWidth || 80), gh = 22;
      const kutu = [sx - 6, sy - gh - 8, sx + gw + 10, sy + 4];
      const ekranda = _p.z < 1 && sx > 8 && sx + gw + 16 < w && sy > 78 && sy < h - 10;
      const engelde = [...engeller, ...otobusKutu].some((k) => !(kutu[2] < k[0] || kutu[0] > k[2] || kutu[3] < k[1] || kutu[1] > k[3]));
      const carpisma = kutular.some((k) => !(kutu[2] < k[0] || kutu[0] > k[2] || kutu[3] < k[1] || kutu[1] > k[3]));
      const gor = ekranda && !carpisma && !engelde ? x.gor : 0;
      if (gor > 0) kutular.push(kutu);
      x.e.style.opacity = gor.toFixed(3);
      x.e.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
    }
  }

  // ---------- durum çıktısı (sayfa için) ----------
  const cikti = { s: 0, durak: 0, safak: 0, mod: 'acilis', perde: 0 };

  // ---------- boyut ----------
  function boyutla() {
    const w = innerWidth, h = innerHeight;
    cam.aspect = w / h; cam.updateProjectionMatrix();
    noktaMat.uniforms.olcek.value = h * 0.9;
    for (const x of [...genelEtiket, ...durakEtiket]) x.gw = 0;
  }
  boyutla();

  // ---------- kare ----------
  let acilis = azHareket ? 1 : 0;
  function guncelle(dt, gercek) {
    const sn = (performance.now() - durum.t0) / 1000;
    if (!azHareket) U.zaman.value += dt;
    const p = durum.p;
    acilis = azHareket ? 1 : Math.min(1, acilis + dt / 2.8);
    agMat.uniforms.acilis.value = kolay(acilis);
    kiyiMat.uniforms.acilis.value = kolay(Math.min(1, acilis * 1.25));

    const h = hedefDurum(p, sn, dt);
    kameraUygula(h, gercek ? dt : null);

    // yolculuk payı
    const s = p < P.yolBas ? 0 : p < P.yolSon ? yolS(p) : 1;
    const yolda = ss(P.acilisSon, P.yolBas, p);
    const safak = p < P.yolBas ? 0 : ss(0.32, 0.95, s);
    U.safak.value = safak;
    U.sisRenk.value.set(kar(0.02, 0.17, safak), kar(0.04, 0.125, safak), kar(0.095, 0.15, safak));
    yildizMat.opacity = 0.8 * (1 - safak);

    // ağ: yolculukta söner; rota parlar
    agMat.uniforms.genel.value = kar(1, 0.32, yolda);
    agMat.uniforms.akis.value = kar(1, 0.5, yolda);
    noktaMat.uniforms.genel.value = kar(1, 0.55, yolda);
    noktaMat.uniforms.olcek.value = innerHeight * 0.9 * sinir(kamera.D / 120, 0.22, 1.2);
    const gen = sinir(kamera.D * 0.0024, 0.045, 0.5);
    agMat.uniforms.genislik.value = gen;
    kiyiMat.uniforms.genislik.value = sinir(kamera.D * 0.0019, 0.03, 0.45);
    const kiyiYakin = ss(5, 16, kamera.D);   // yakında kalın kıyı şeridi keskin dönemeçlerde kırılır: ince çizgiye geçilir
    kiyiMat.uniforms.yakin.value = kiyiYakin; kiyiCizgiMat.opacity = (1 - kiyiYakin) * 0.75;
    rotaMat.uniforms.genislik.value = sinir(kamera.D * 0.0042, 0.05, 0.6);
    rotaMat.uniforms.gorunur.value = yolda;
    rotaMat.uniforms.dolu.value = s * rotaL;
    karaUst.uniforms.odakGuc.value = 0.7 + yolda * 0.3;
    altIsik.material.opacity = kar(0.5, 0.18, yolda);
    karaUst.uniforms.odakR.value = kar(16, 7, yolda);
    karaUst.uniforms.noktaGuc.value = sinir(kamera.D / 30, 0.32, 1);
    for (const m of isikSutun) { m.material.uniforms.guc.value = (1 - yolda) * kolay(Math.min(1, acilis * 1.3)); m.visible = yolda < 0.99; }

    // Konya halkaları
    for (const m of halkalar) {
      const f = azHareket ? 0.5 : (sn * 0.45 + m.userData.f) % 1;
      m.material.uniforms.faz.value = f; m.material.uniforms.genel.value = 1 - yolda * 0.6;
      const r = sinir(kamera.D * 0.075, 1.2, 10); m.scale.setScalar(r);
    }

    // otobüs
    otobus.visible = otobusHazir && yolda > 0.02;
    if (otobus.visible) {
      rotaEgri.getPointAt(s, _a); rotaEgri.getTangentAt(Math.min(0.9995, Math.max(0.0005, s)), _y);
      otobus.position.set(_a.x, 0.035, _a.z);
      otobus.rotation.y = Math.atan2(-_y.x, -_y.z);
      const sallanma = azHareket ? 0 : Math.sin(sn * 9) * 0.004;
      ic.position.y = sallanma;
      const gece = 1 - safak;
      far.material.opacity = 0.32 * gece * yolda; zeminHale.material.opacity = 0.5 * (0.4 + gece * 0.6) * yolda;
      isaret.material.opacity = sinir((kamera.D - 6) / 10, 0, 1) * yolda;
      karaUst.uniforms.odak.value.copy(_a);
    } else karaUst.uniforms.odak.value.copy(KONYA);
    // ışık: gece mavisi → şafak sıcağı
    const gunesYon = _b.set(0.75, kar(0.6, 0.2, safak), -0.66).normalize();
    gunesIsik.position.copy(otobus.position).addScaledVector(gunesYon, 20); gunesIsik.target.position.copy(otobus.position);
    gunesIsik.color.setRGB(kar(0.62, 1.0, safak), kar(0.7, 0.72, safak), kar(1.0, 0.5, safak));
    gunesIsik.intensity = kar(0.7, 2.6, safak);
    hemi.intensity = kar(0.55, 1.1, safak); hemi.color.setRGB(kar(0.55, 1.0, safak), kar(0.62, 0.78, safak), kar(0.9, 0.75, safak));
    dolgu.position.copy(otobus.position).add(_b.set(-8, 4, 6)); dolgu.target.position.copy(otobus.position);
    dolgu.intensity = kar(0.8, 0.4, safak);

    // durak direkleri ve etiketleri
    const dolu = s * rotaL;
    let sonDurak = 0;
    rotaDuraklar.forEach((d, i) => {
      const yak = yolda * ss(d.d - 3.5, d.d - 0.4, dolu);
      if (dolu >= d.d - 0.05) sonDurak = i;
      const g = direkler[i];
      g.visible = yak > 0.01;
      const gecti = dolu - d.d;
      g.scale.y = Math.max(0.001, yak * (gecti > 0 ? kar(1, 0.45, ss(0, 4, gecti)) : 1));
      g.scale.x = g.scale.z = sinir(kamera.D * 0.03, 0.35, 1.2); g.scale.y *= sinir(kamera.D * 0.05, 0.5, 1.4);
      g.children[0].material.uniforms.guc.value = gecti > 0 ? kar(1.3, 0.6, ss(0, 4, gecti)) : 1;
      const et = durakEtiket[i];
      et.gor = yak * (1 - ss(P.yolSon + 0.015, P.yolSon + 0.045, p));
      et.oncelik = i === sonDurak ? 50 : gecti > 0 ? 20 - (rotaDuraklar.length - i) * 0.1 + i : 30 - i;
      et.e.classList.toggle('simdi', i === sonDurak && yolda > 0.5);
    });
    for (const x of genelEtiket) x.gor = (1 - yolda) * ss(0.4, 0.9, acilis);
    otobus.updateMatrixWorld(); otobusKutusu();
    etiketYerlestir([...genelEtiket, ...durakEtiket]);

    cikti.s = s; cikti.durak = sonDurak; cikti.safak = safak; cikti.yolda = yolda;
    cikti.perde = ss(0.93, 0.995, p);
  }

  return {
    sahne, cam, hazir, cikti, durak: rotaDuraklar.map((d) => ({ ad: durakAdi(d), u: d.u })), konyaIst,
    set ilerleme(p) { durum.p = p; },
    set fare(x) { durum.fare = x; },
    set engeller(l) { engeller = l || []; },
    guncelle, boyutla,
    etiketGoster(v) { etiketKap.classList.toggle('gizli-etiket', !v); },
  };
}
