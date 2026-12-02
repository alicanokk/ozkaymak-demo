// Özkaymak v2 «Gündüz / Stüdyo»: 3D stüdyo sahnesi.
// Otobüs yumuşak ışıklı, sonsuz fonlu bir stüdyoda döner tabla üstünde yavaşça döner; parlak zeminde yansıması görünür.
// Kaydırınca kamera otobüsün etrafında dolaşır, sağ ön kapıya yaklaşır ve kabine girer.
// Koordinat (kabin modeliyle aynı): Y yukarı, kabin zemini y=0; ön uç z≈-0,45, arka z≈11,85; x>0 sağ (kapı tarafı).
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/meshopt_decoder.module.js';

export const KABIN = { K: 0.935, O: 0.30 };   // kabin boyuna ölçek ve kayma (gerçek gövdeye hizalı; v1 ile aynı)
const ON_UC = -0.45;
const PIVOT_Z = 5.7;                           // döner tablanın merkezi: gövdenin boyuna ortası
const telefon = matchMedia('(max-width: 860px)').matches || matchMedia('(pointer: coarse)').matches;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Y = new THREE.Vector3(0, 1, 0);

// Stüdyo renkleri (sRGB, doğrudan ekrana yazılır; CSS .studyo-zemin ile aynı)
const hex = (h) => new THREE.Vector3(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const RENK = { tepe: hex('#d9dde5'), ufuk: hex('#f4f5f8'), zeminYakin: hex('#e7eaef'), zeminUzak: hex('#f4f5f8') };
const IC_RENK = { tepe: hex('#8e949e'), ufuk: hex('#b4b9c1'), zeminYakin: hex('#7f858e'), zeminUzak: hex('#a3a8b0') };   // kabinden bakınca dışarısı: yumuşak stüdyo grisi

export function studyoKur({ tuval, ilerleme }) {
  const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefon ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const sahne = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 600);

  // ---- Ortam yansıması: stüdyo softbox'ları (gövde cilasında ve camda ışık şeritleri) ----
  {
    const es = new THREE.Scene();
    es.background = new THREE.Color(0x8e949e);
    const isik = (s) => new THREE.MeshBasicMaterial({ color: new THREE.Color(s, s, s), side: THREE.DoubleSide });
    const ekle = (w, h, s, pos, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), isik(s)); m.position.set(...pos); m.rotation.set(...rot); es.add(m); };
    ekle(16, 7, 5, [0, 12, 2], [Math.PI / 2, 0, 0]);           // tavan softbox
    ekle(2, 10, 3.2, [-12, 5, 0], [0, Math.PI / 2, 0]);         // sol şerit
    ekle(2, 10, 3.2, [12, 5, 4], [0, -Math.PI / 2, 0]);         // sağ şerit
    ekle(12, 5, 1.6, [0, 3, -15], [0, 0, 0]);                   // ön dolgu
    ekle(12, 5, 1.2, [0, 3, 16], [0, Math.PI, 0]);              // arka dolgu
    const z = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: 0xc9ced6 }));
    z.rotation.x = -Math.PI / 2; z.position.y = -2; es.add(z);
    const pm = new THREE.PMREMGenerator(renderer);
    sahne.environment = pm.fromScene(es, 0.025).texture;
    sahne.environmentIntensity = 0.9;
    pm.dispose();
  }

  // ---- Işık ----
  sahne.add(new THREE.HemisphereLight(0xffffff, 0xc4c9d2, 1.15));
  const anaIsik = new THREE.DirectionalLight(0xffffff, 1.5);
  anaIsik.position.set(-8, 14, -6);
  sahne.add(anaIsik);
  const dolgu = new THREE.DirectionalLight(0xe6ebff, 0.55);
  dolgu.position.set(10, 5, 14);
  sahne.add(dolgu);

  // ---- Sonsuz fon (cyclorama): kameraya bağlı degrade küre ----
  const fon = new THREE.Mesh(
    new THREE.SphereGeometry(300, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false,
      uniforms: { tepe: { value: RENK.tepe.clone() }, ufuk: { value: RENK.ufuk.clone() } },
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform vec3 tepe; uniform vec3 ufuk; varying vec3 p; void main(){ float h = smoothstep(0.0, 0.75, p.y); gl_FragColor = vec4(mix(ufuk, tepe, pow(h, 0.7)), 1.); }',
    }));
  fon.renderOrder = -10;
  sahne.add(fon);

  // ---- Parlak zemin: yakında yarı saydam (alttaki yansıma görünür), uzakta fona karışır ----
  let YER = -1.6;
  const zemin = new THREE.Mesh(
    new THREE.PlaneGeometry(600, 600),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: true,
      uniforms: { yakin: { value: RENK.zeminYakin.clone() }, uzak: { value: RENK.zeminUzak.clone() }, yans: { value: 0.8 }, merkez: { value: new THREE.Vector2(0, PIVOT_Z) } },
      vertexShader: 'varying vec3 w; void main(){ vec4 d = modelMatrix*vec4(position,1.); w = d.xyz; gl_Position = projectionMatrix*viewMatrix*d; }',
      fragmentShader: `uniform vec3 yakin; uniform vec3 uzak; uniform float yans; uniform vec2 merkez; varying vec3 w;
        void main(){ float r = length(w.xz - merkez);
          vec3 c = mix(yakin, uzak, smoothstep(9., 80., r));
          c = mix(c, vec3(1.), 0.42 * (1. - smoothstep(0., 15., r)));
          float a = mix(yans, 1., smoothstep(8., 22., r));
          gl_FragColor = vec4(c, a); }`,
    }));
  zemin.rotation.x = -Math.PI / 2; zemin.renderOrder = 1;
  sahne.add(zemin);

  // ---- Otobüs düzeni: arac (döner tabla, pivot) → govde (model koordinatı) ----
  const arac = new THREE.Group(); arac.position.set(0, 0, PIVOT_Z); sahne.add(arac);
  const govde = new THREE.Group(); govde.position.set(0, 0, -PIVOT_Z); arac.add(govde);
  const yansKap = new THREE.Group(); yansKap.scale.y = -1; sahne.add(yansKap);   // zemine göre ayna
  const yansGovde = new THREE.Group(); yansGovde.position.set(0, 0, -PIVOT_Z); yansKap.add(yansGovde);

  // temas gölgesi: gövde izdüşümü + teker temasları, bulanık
  const golge = (() => {
    const W = 4.6, L = 16, olc = 64;
    const c = document.createElement('canvas'); c.width = W * olc; c.height = L * olc;
    const x = c.getContext('2d');
    const kutu = (gx, gz, gw, gl, r, a, blur) => {
      x.save(); x.shadowColor = `rgba(0,0,0,${a})`; x.shadowBlur = blur; x.shadowOffsetX = 4000;
      x.fillStyle = '#000'; x.beginPath();
      const px = (W / 2 + gx - gw / 2) * olc - 4000, pz = (L / 2 + gz - gl / 2) * olc;
      if (x.roundRect) x.roundRect(px, pz, gw * olc, gl * olc, r * olc); else x.rect(px, pz, gw * olc, gl * olc);
      x.fill(); x.restore();
    };
    const oz = (z) => z - PIVOT_Z;
    kutu(0, oz(5.7), 3.0, 13.2, 0.5, 0.22, 60);     // geniş yumuşak
    kutu(0, oz(5.7), 2.5, 12.3, 0.3, 0.35, 22);     // gövde altı
    for (const tz of [3.315, 9.405]) for (const tx of [-1.02, 1.02]) kutu(tx, oz(tz), 0.36, 0.7, 0.15, 0.75, 10);
    const t = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: 0x1a2236, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 2;
    arac.add(m);
    return m;
  })();

  // ---- Kabin (iç) ----
  const kabinGrup = new THREE.Group();
  kabinGrup.position.z = KABIN.O; kabinGrup.scale.z = KABIN.K;
  govde.add(kabinGrup);
  const kabinUst = [], kabinDuvar = [];
  let onDugum = null;
  const _ileri = new THREE.Vector3();
  // kabin tavanı ile yan duvar arasındaki ince ekleri içeriden örten koyu kabuk (açık stüdyo fonu sızmasın)
  const ustOrtu = new THREE.Mesh(new THREE.BoxGeometry(2.66, 1.0, 12.8), new THREE.MeshBasicMaterial({ color: 0x8b8e93, side: THREE.BackSide, toneMapped: false }));
  ustOrtu.position.set(0, 2.36, 5.9); ustOrtu.visible = false; govde.add(ustOrtu);   // tavan ve raflar: dışarıdan bakınca alçalan ön çatıdan taşmasın diye gizlenir
  // dışarıdan camdan bakınca kabin içi: koltukların arkasında koyu iç kabuk (karşı camlar ve stüdyo görünüp yama gibi durmasın)
  // Gövde camları: dışarıdayken gerçek araç fotoğrafındaki gibi koyu ve yansımalı (opak); kabin ve iç kabuk o sırada hiç çizilmez
  // dışarıdan cam: ışıktan etkilenmeyen tek düz ton; gerçek fotoğraftaki pencere koyuluğundan ölçüldü (doku_sag.jpg ön yan pencere medyanı rgb 37,44,54)
  const camOpak = new THREE.MeshBasicMaterial({ color: new THREE.Color('rgb(37,44,54)'), side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const camSaydam = new THREE.MeshPhysicalMaterial({ color: 0x232a2f, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.82, depthWrite: false, envMapIntensity: 1.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const camlar = [], camArkalar = [];
  let dis = null, disYans = null, kabin = null, klima = null;
  const govdeOpak = [];   // içeriden bakınca kabin tavanındaki açıklıktan görünen gövde iç yüzleri gizlenir; camlar kalır

  // Yansıma: zeminden uzaklaştıkça zemin rengine karışır (parlak zemin hissi, ayna değil)
  const yansU = { y: { value: -1.6 }, renk: { value: hex('#f1f3f6') } };
  function yansMalzeme(m) {
    const y = m.clone();
    y.onBeforeCompile = (sh) => {
      sh.uniforms.yansY = yansU.y; sh.uniforms.yansRenk = yansU.renk;
      sh.vertexShader = 'varying float vYw;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vYw = (modelMatrix * vec4(transformed, 1.0)).y;');
      sh.fragmentShader = 'uniform float yansY; uniform vec3 yansRenk; varying float vYw;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb, yansRenk, 0.3 + 0.7 * smoothstep(0.0, 2.4, yansY - vYw));\n#include <dithering_fragment>');
    };
    return y;
  }
  // ---- Tekerlek: lastik (yuvarlatılmış kesitli torna) + jant (çanak, el delikleri, göbek, bijon) ----
  const lastikMat = new THREE.MeshStandardMaterial({ color: 0x17181b, roughness: 0.9 });
  const lastikYanMat = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.75 });
  const jantMat = new THREE.MeshStandardMaterial({ color: 0xe9ecf0, metalness: 1, roughness: 0.16, envMapIntensity: 1.2, side: THREE.DoubleSide });
  const jantIcMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 1, roughness: 0.35, side: THREE.DoubleSide });
  const delikMat = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 1, side: THREE.DoubleSide });
  const bijonMat = new THREE.MeshStandardMaterial({ color: 0xcfd3d9, metalness: 1, roughness: 0.25 });
  function tekerYap(R, W, yon) {
    // +x tarafı dış yüz; yon (-1) ile aynalanır
    const g = new THREE.Group();
    const ri = R * 0.6, y2 = W / 2, k = Math.min(0.07, W * 0.22);
    const kesit = [[ri, -y2 + 0.01], [R - k * 0.9, -y2], [R - k * 0.25, -y2 + k * 0.35], [R, -y2 + k], [R, y2 - k], [R - k * 0.25, y2 - k * 0.35], [R - k * 0.9, y2], [ri, y2 - 0.01]];
    const lg = new THREE.LatheGeometry(kesit.map(([r, y]) => new THREE.Vector2(r, y)), 72); lg.rotateZ(-Math.PI / 2);
    g.add(new THREE.Mesh(lg, lastikMat));
    const yanak = new THREE.Mesh(new THREE.RingGeometry(R * 0.8, R * 0.84, 72), lastikYanMat); yanak.rotation.y = Math.PI / 2; yanak.position.x = y2 + 0.001; g.add(yanak);
    // jant çanağı: kenardan içe çukurlaşan yüz (x ekseninde, yüz +x'e bakar)
    const yuz = y2 - 0.03;
    const canak = [[0.001, yuz - 0.02], [R * 0.27, yuz - 0.02], [R * 0.3, yuz - 0.05], [ri * 0.78, yuz - 0.045], [ri - 0.025, yuz], [ri + 0.004, yuz + 0.004]];
    const cg = new THREE.LatheGeometry(canak.map(([r, y]) => new THREE.Vector2(r, y)), 72); cg.rotateZ(-Math.PI / 2); cg.scale(-1, 1, 1);
    g.add(new THREE.Mesh(cg, jantMat));
    const namlu = new THREE.Mesh(new THREE.CylinderGeometry(ri, ri, W * 0.9, 48, 1, true), jantIcMat); namlu.rotation.z = Math.PI / 2; g.add(namlu);
    const dr = (ri * 0.78 + R * 0.3) / 2;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.03, 18), delikMat);
      d.position.set(yuz - 0.04, Math.sin(a) * dr, Math.cos(a) * dr);
      d.rotation.set(-a, Math.PI / 2, 0, 'YXZ');
      d.scale.set(1, 1.55, 1); g.add(d);
    }
    const gobek = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.2, R * 0.23, 0.05, 40), jantMat); gobek.rotation.z = Math.PI / 2; gobek.position.x = yuz - 0.02; g.add(gobek);
    const kapak = new THREE.Mesh(new THREE.SphereGeometry(R * 0.12, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.6), jantMat); kapak.rotation.z = -Math.PI / 2; kapak.position.x = yuz - 0.005; g.add(kapak);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.31;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 6), bijonMat); b.rotation.z = Math.PI / 2;
      b.position.set(yuz + 0.008, Math.sin(a) * R * 0.205, Math.cos(a) * R * 0.205); g.add(b);
    }
    g.scale.x = yon;
    return g;
  }

  const yukleyici = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const getir = (url, ilerle) => new Promise((ok, hata) => yukleyici.load(url, ok, (e) => e.total && ilerle && ilerle(e.loaded / e.total), hata));

  const durum = { ic: 0, p: 0, beta: azHareket ? 0.62 : -0.55, hizK: 1, isik: azHareket ? 1 : 0, t0: 0, bakis: new THREE.Vector2(), bakisH: new THREE.Vector2() };
  const hazir = {};
  hazir.dis = getir('../model/dis.glb', (o) => ilerleme('dis', o)).then((g) => {
    dis = g.scene;
    const ani = renderer.capabilities.getMaxAnisotropy();
    const dikmeler = [];
    dis.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      o.userData.malzemeAdi = m.name;
      if (m.name === 'siyah_parlak' && /^dikme/.test(o.name)) dikmeler.push(o);
      if (m.name === 'cam_koyu') {
        o.material = camOpak; camlar.push(o);   // dışarıdan: koyu, yansımalı, opak cam; kabine girince saydam
        o.renderOrder = 3;
      }
      if (m.name === 'cam_ic_isik') o.visible = false;
      if (/^boya_(sag|sol|on|arka)$/.test(m.name)) {
        const map = m.map;
        if (map) map.anisotropy = ani;
        o.material = new THREE.MeshPhysicalMaterial({ map, roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.85 });
      }
      if (m.name === 'teker_yuvasi') o.material = new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 1 });
      if (m.name === 'govde_beyaz') o.material = new THREE.MeshPhysicalMaterial({ color: 0xf2f3f5, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.85 });
      if (m.name === 'jant_krom') o.material = new THREE.MeshStandardMaterial({ color: 0xd4d8de, metalness: 0.9, roughness: 0.22, envMapIntensity: 1.1 });
      if (m.name === 'lastik') o.material = new THREE.MeshStandardMaterial({ color: 0x18191c, roughness: 0.86 });
      if (m.name === 'siyah_parlak') o.material = /^dikme/.test(o.name) ? camOpak : new THREE.MeshPhysicalMaterial({ color: 0x08090b, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.2 });   // cam dikmeleri camla aynı tonda: ayrı çizgi görünmesin
    });
    // Dışarıdan cam: gövdeyle aynı gerçek yan fotoğrafı (doku_sag/doku_sol) cam yüzeyine de kaplanır; cam bandı fotoğraftaki
    // gibi gövdeyle tek parça görünür (ayrı levha, kenar, ton farkı kalmaz). UV, gövdeyle aynı kuraldan hesaplanır:
    // u (arka uçtan m) = 11.845 - z, yerden yükseklik = y + 1.6; doku 200 px/m, 2559x800, pay 0.25 m (bkz. _uretim/tersine/dis_v2.py UV()).
    dis.updateMatrixWorld(true);
    {
      let haritaSag = null, haritaSol = null;
      dis.traverse((o) => {
        if (!o.isMesh) return;
        const ad = (o.userData.malzemeAdi || '');
        if (ad === 'boya_sag') haritaSag = o.material.map; if (ad === 'boya_sol') haritaSol = o.material.map;
      });
      const ters = new THREE.Matrix4().copy(dis.matrixWorld).invert(), m = new THREE.Matrix4(), v = new THREE.Vector3();
      const fotoCam = {};
      camArkalar.length = 0;
      for (const o of [...camlar, ...dikmeler]) {
        m.multiplyMatrices(ters, o.matrixWorld);
        // yalnız dışa bakan yüzler kalır: kutunun yan/iç yüzleri tek texel sütunu çekip ince koyu/açık çizgi yapıyordu
        let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        {
          const p0 = g.attributes.position, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
          const tut = [];
          for (let t = 0; t < p0.count; t += 3) {
            A.fromBufferAttribute(p0, t).applyMatrix4(m); B.fromBufferAttribute(p0, t + 1).applyMatrix4(m); C.fromBufferAttribute(p0, t + 2).applyMatrix4(m);
            const n = B.clone().sub(A).cross(C.clone().sub(A)).normalize();
            if (Math.abs(n.x) > 0.5) tut.push(t, t + 1, t + 2);   // dış ve iç yüz kalır, yan yüzler gider
          }
          if (tut.length) {
            const yeni = new THREE.BufferGeometry();
            for (const ad of Object.keys(g.attributes)) {
              const at = g.attributes[ad], dz = new at.array.constructor(tut.length * at.itemSize);
              tut.forEach((k, j) => { for (let c = 0; c < at.itemSize; c++) dz[j * at.itemSize + c] = at.array[k * at.itemSize + c]; });
              yeni.setAttribute(ad, new THREE.BufferAttribute(dz, at.itemSize, at.normalized));   // sıkıştırılmış (nicemlenmiş) veri: bayrak korunmalı
            }
            g = yeni;
          }
        }
        const pos = g.attributes.position; const uv = new Float32Array(pos.count * 2);
        let sx = 0;
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(m); sx += v.x;
          uv[i * 2] = ((11.845 - v.z) + 0.25) * 200 / 2559; uv[i * 2 + 1] = (4 - (v.y + 1.6)) * 200 / 800;
        }
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.geometry = g;
        const taraf = sx > 0 ? 'sag' : 'sol', map = taraf === 'sag' ? haritaSag : haritaSol;
        if (map && !fotoCam[taraf]) fotoCam[taraf] = new THREE.MeshPhysicalMaterial({ map, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        if (fotoCam[taraf]) { o.userData.disMalzeme = fotoCam[taraf]; o.material = fotoCam[taraf]; }
        // cam kenarı ile gövde kesiği arasındaki ince aralıktan arka plan sızmasın: camın biraz büyütülmüş, biraz içeri alınmış
        // bir kopyası (aynı dokuyla, UV yine konumdan) arkaya konur; dışarıdan yalnız aralıklarda görünür
        if (fotoCam[taraf]) {
          g.computeBoundingBox(); const mrk = new THREE.Vector3(); const kutu = new THREE.Box3();
          const P = new Float32Array(pos.count * 3), U = new Float32Array(pos.count * 2);
          for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); kutu.expandByPoint(v); }
          kutu.getCenter(mrk);
          for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(m);
            v.y = mrk.y + (v.y - mrk.y) * 1.04 + 0; v.z = mrk.z + (v.z - mrk.z) * 1.015; v.x -= Math.sign(v.x) * 0.006;
            P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
            U[i * 2] = ((11.845 - v.z) + 0.25) * 200 / 2559; U[i * 2 + 1] = (4 - (v.y + 1.6)) * 200 / 800;
          }
          const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(P, 3)); g2.setAttribute('uv', new THREE.BufferAttribute(U, 2));
          if (g.index) g2.setIndex(g.index.clone()); g2.computeVertexNormals();
          const arka = new THREE.Mesh(g2, fotoCam[taraf]);
          arka.userData.camArka = true; dis.add(arka); camArkalar.push(arka);
        }
      }
    }
    // modelin düz disk tekerlekleri yerine ayrıntılı lastik + parlak alüminyum jant (yalnız bu sahnede; model dosyası değişmez)
    const eskiTeker = [];
    dis.traverse((o) => { if (o.isMesh && /^(lastik|jant)_/.test(o.name)) eskiTeker.push(o); });
    for (const l of eskiTeker.filter((o) => o.name.startsWith('lastik_'))) {
      const b = new THREE.Box3().setFromObject(l), c = b.getCenter(new THREE.Vector3()), o3 = b.getSize(new THREE.Vector3());
      const t = tekerYap(o3.y / 2, o3.x, Math.sign(c.x) || 1); t.position.copy(c); dis.add(t);
    }
    for (const o of eskiTeker) o.visible = false;
    dis.traverse((o) => { if (o.name === 'klima') klima = o; if (o.isMesh && /^govde/.test(o.name) && !o.material.transparent) govdeOpak.push(o); });
    const kutu = new THREE.Box3().setFromObject(dis);
    YER = kutu.min.y;
    zemin.position.y = YER - 0.002;
    golge.position.y = YER + 0.004;
    yansKap.position.set(0, 2 * YER, PIVOT_Z);
    govde.add(dis);
    disYans = dis.clone(true);
    yansU.y.value = YER;
    const onbellek = new Map();
    disYans.traverse((o) => { if (o.isMesh) { if (!onbellek.has(o.material)) onbellek.set(o.material, yansMalzeme(o.material)); o.material = onbellek.get(o.material); } });
    yansGovde.add(disYans);
    renderer.compile(sahne, cam);
    durum.t0 = performance.now();
    ilerleme('dis', 1);
  });

  const bosta = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 1500 }) : setTimeout(ok, 500)));
  hazir.kabin = hazir.dis.then(bosta).then(() => getir('../model/kabin.glb', (o) => ilerleme('kabin', o))).then((g) => {
    kabin = g.scene;
    kabin.traverse((o) => {
      if (['tavan', 'raf_sag', 'raf_sol', 'tabela', 'on', 'on_cam', 'arka'].includes(o.name)) kabinUst.push(o);
      if (o.name === 'on') onDugum = o;
      // yan duvar ve kabin camları dışarıdan gizlenir: üst kenarları gövdenin alçalan çatı köşelerinden siyah üçgen olarak taşıyordu
      if (/^(duvar_(sag|sol)|cam_(sag|sol)_\d+)$/.test(o.name)) kabinDuvar.push(o);
      if (o.isMesh) for (const mt of [].concat(o.material)) { mt.toneMapped = false; if (mt.color && mt.map) mt.color.multiplyScalar(1.12); }   // pişmiş ışık; gündüz stüdyosunda bir tık aydınlık
    });
    kabinGrup.add(kabin); kabinGrup.visible = true;   // gölgelendiriciler önceden derlensin (döngü sonra dışarıda gizler)
    renderer.compile(sahne, cam);
    kabin.traverse((o) => { if (o.isMesh) for (const mt of [].concat(o.material)) if (mt.map) renderer.initTexture(mt.map); });
    ilerleme('kabin', 1);
  });

  // ---- Kamera yolu (otobüs koordinatında). p: 0 → 1 kaydırma ilerlemesi ----
  const KARE = [
    { p: 0.00, pos: [0.0, 2.6, -22.6], hedef: [0.0, 0.15, 5.7], fov: 26 },       // açılış: stüdyo kamerası, otobüs tablada döner
    { p: 0.15, pos: [-15.5, 0.45, -8.2], hedef: [0.0, 0.2, 4.9], fov: 30 },     // sol ön çapraz, alçak
    { p: 0.29, pos: [-6.5, 5.6, -13.0], hedef: [0.0, -0.2, 5.0], fov: 31 },     // vinç: önden yukarıdan
    { p: 0.42, pos: [21.5, 1.4, 5.9], hedef: [0.0, 0.25, 5.7], fov: 31 },       // sağ yan profil
    { p: 0.535, pos: [8.6, 0.7, -7.6], hedef: [0.9, 0.25, 0.2], fov: 36 },      // kapıya doğru: ön yüz ve kapı kadrajda, yan pencere bandı yandan kısalır
    { p: 0.615, pos: [5.6, 0.5, -3.0], hedef: [0.9, 0.35, 0.45], fov: 40 },      // kapı önü (önden çapraz)
    { p: 0.655, pos: [1.7, 0.6, 0.5], hedef: [0.2, 0.9, 0.6], fov: 56 },        // eşik (beyaz parlama)
    { p: 0.69, pos: [0.0, 1.55, 1.55], hedef: [-0.26, 1.4, 8.5], fov: 63 },     // içeride
    { p: 0.86, pos: [-0.15, 1.6, 1.85], hedef: [-0.26, 1.38, 9.0], fov: 62 },
    { p: 1.00, pos: [-0.24, 1.6, 2.1], hedef: [-0.24, 1.35, 9.0], fov: 60 },
  ];
  const v3 = (a) => new THREE.Vector3(...a);
  const posEgri = new THREE.CatmullRomCurve3(KARE.map((k) => v3(k.pos)), false, 'centripetal');
  const hedefEgri = new THREE.CatmullRomCurve3(KARE.map((k) => v3(k.hedef)), false, 'centripetal');
  function egriT(p) {
    const n = KARE.length - 1;
    for (let i = 0; i < n; i++) if (p <= KARE[i + 1].p) { const t = (p - KARE[i].p) / (KARE[i + 1].p - KARE[i].p); return { u: (i + t) / n, i, t }; }
    return { u: 1, i: n - 1, t: 1 };
  }
  // dikey ekranda yatay görüşü koru (otobüs sığsın)
  function fovAyar(f, yatayKat) {
    const a = cam.aspect;
    if (a >= 1.15) return f;
    const yatay = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f) / 2) * yatayKat);
    return THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(yatay / 2) / a)), f, 88);
  }
  // açılış kadrajı: masaüstünde otobüs sağa, telefonda aşağıya kayar (yazıya yer açılır)
  function kadraj(k) {
    const w = window.innerWidth, h = window.innerHeight;
    if (k <= 0.001) { cam.clearViewOffset(); return; }
    if (w / h >= 1.15) cam.setViewOffset(w, h, 0, -h * 0.085 * k, w, h);
    else if (w / h >= 0.7) cam.setViewOffset(w, h, 0, -h * 0.065 * k, w, h);
    else cam.setViewOffset(w, h, 0, -h * 0.06 * k, w, h);
  }

  const _p = new THREE.Vector3(), _t = new THREE.Vector3(), _yerel = new THREE.Vector3();
  function kamera(p, simdi) {
    const { u, i, t } = egriT(p);
    posEgri.getPoint(Math.min(1, u), _p);
    hedefEgri.getPoint(Math.min(1, u), _t);
    _yerel.copy(_p);
    // açılışta kamera stüdyoya sabit, otobüs döner; kaydırma başlayınca kamera otobüse bağlanır (dönüş açısıyla yumuşak geçiş)
    const w = THREE.MathUtils.smoothstep(p, 0.002, 0.12);
    const a = durum.beta * w;
    _p.z -= PIVOT_Z; _t.z -= PIVOT_Z; _p.applyAxisAngle(Y, a); _t.applyAxisAngle(Y, a); _p.z += PIVOT_Z; _t.z += PIVOT_Z;
    // giriş: ilk 2,6 sn kamera hafifçe yaklaşır
    if (durum.t0 && !azHareket) {
      const g = Math.min(1, (simdi - durum.t0) / 2600), e = 1 - Math.pow(1 - g, 3);
      const yak = (1 - e) * 0.14 * (1 - w);
      _p.x += (_p.x - _t.x) * yak; _p.y += (_p.y - _t.y) * yak * 0.5; _p.z += (_p.z - _t.z) * yak;
    }
    // kabinde imleçle hafif bakınma (masaüstü)
    const m = THREE.MathUtils.smoothstep(p, 0.7, 0.8);
    if (m > 0) { _t.x += durum.bakisH.x * 1.3 * m; _t.y += durum.bakisH.y * 0.45 * m; }
    const f = THREE.MathUtils.lerp(KARE[i].fov, KARE[i + 1].fov, t * t * (3 - 2 * t));
    const dar = cam.aspect < 0.7 ? THREE.MathUtils.lerp(1.02, 1.3, THREE.MathUtils.smoothstep(p, 0.3, 0.6)) : 1.4;
    cam.fov = fovAyar(f, p < 0.62 ? dar : 1.45);
    // dikey ekranda açılış: otobüs hangi açıda dönerse dönsün yatayda sığsın (gerekirse kamera geri çekilir)
    const sigma = 1 - THREE.MathUtils.smoothstep(p, 0.45, 0.53);
    if (cam.aspect < 1.15 && sigma > 0) {
      const yarimYatay = Math.atan(Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * cam.aspect);
      const gerek = 7.2 / Math.tan(yarimYatay) + 5.0;
      const dx = _p.x, dz = _p.z - PIVOT_Z, d = Math.hypot(dx, dz);
      if (gerek > d) { const k = 1 + (gerek / d - 1) * sigma; _p.x = dx * k; _p.z = PIVOT_Z + dz * k; _p.y = _t.y + (_p.y - _t.y) * k; }
    }
    cam.position.copy(_p);
    cam.lookAt(_t);
    kadraj(1 - THREE.MathUtils.smoothstep(p, 0.01, 0.16));
    cam.updateProjectionMatrix();
    return _yerel;
  }

  // ---- Boyut ----
  function boyutla() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', boyutla);
  boyutla();
  if (!telefon) addEventListener('pointermove', (e) => { durum.bakis.set((e.clientX / innerWidth - 0.5) * 2, -(e.clientY / innerHeight - 0.5) * 2); }, { passive: true });

  // ---- Döngü ----
  const saat = new THREE.Clock();
  let calisiyor = true;
  let ilkKare = null;
  const ilkKareSoz = new Promise((ok) => { ilkKare = ok; });
  function ciz() {
    if (!calisiyor) return;
    const dt = Math.min(0.05, saat.getDelta());
    const simdi = performance.now();
    // döner tabla: sayfanın başındayken döner, kaydırınca yavaşlayıp durur
    const hedefHiz = durum.p > 0.0015 ? 0 : 1;
    durum.hizK += (hedefHiz - durum.hizK) * Math.min(1, dt * 2.5);
    if (!azHareket) {
      let hiz = (Math.PI * 2) / 46;
      if (durum.t0) { const g = Math.min(1, (simdi - durum.t0) / 2600); hiz *= 1 + 5 * Math.pow(1 - g, 2); }   // açılışta hızlı başlar, yavaşlar
      durum.beta += hiz * durum.hizK * dt;
      if (durum.p < 0.002 && durum.beta > Math.PI) durum.beta -= Math.PI * 2;
    }
    arac.rotation.y = durum.beta; yansKap.rotation.y = durum.beta;
    durum.isik = Math.min(1, durum.isik + dt / 1.6);
    renderer.toneMappingExposure = 0.55 + 0.45 * (1 - Math.pow(1 - durum.isik, 2));
    durum.bakisH.lerp(durum.bakis, Math.min(1, dt * 3));

    const c = kamera(durum.p, simdi);
    fon.position.copy(cam.position);
    const icerde = Math.abs(c.x) < 1.22 && c.z > ON_UC + 0.15 && c.z < 11.8 && c.y > -0.6 && c.y < 2.3;
    // içeride dış gövde görünür kalır: arka yüzleri çizilmez, koyu camı içeriden karartılmış pencere olur
    if (dis) dis.visible = true;
    if (disYans) disYans.visible = !icerde;
    for (const o of kabinDuvar) o.visible = icerde;
    kabinGrup.visible = icerde;
    for (const o of camlar) o.material = icerde ? camSaydam : (o.userData.disMalzeme || camOpak);
    for (const o of camArkalar) o.visible = !icerde;
    if (klima) klima.visible = !icerde;
    for (const o of govdeOpak) o.visible = !icerde;   // klima kutusunun alt yüzü kabin tavanındaki açıklıktan görünmesin
    durum.ic += ((icerde ? 1 : 0) - durum.ic) * Math.min(1, dt * 8);
    fon.material.uniforms.tepe.value.lerpVectors(RENK.tepe, IC_RENK.tepe, durum.ic);
    fon.material.uniforms.ufuk.value.lerpVectors(RENK.ufuk, IC_RENK.ufuk, durum.ic);
    zemin.material.uniforms.yakin.value.lerpVectors(RENK.zeminYakin, IC_RENK.zeminYakin, durum.ic);
    zemin.material.uniforms.uzak.value.lerpVectors(RENK.zeminUzak, IC_RENK.zeminUzak, durum.ic);
    golge.visible = !icerde;
    for (const o of kabinUst) o.visible = icerde;
    // arkaya (koridora) bakarken ön bölümün tavandaki koyu kenarı kadraja şerit gibi girmesin
    if (onDugum && icerde) { cam.getWorldDirection(_ileri).applyAxisAngle(Y, -durum.beta); onDugum.visible = _ileri.z < 0.35; }
    ustOrtu.visible = icerde && !!kabin;
    renderer.render(sahne, cam);
    if (dis && ilkKare) { ilkKare(); ilkKare = null; }
    requestAnimationFrame(ciz);
  }
  requestAnimationFrame(ciz);

  return {
    hazir, ilkKare: ilkKareSoz,
    set ilerleme(p) { durum.p = p; },
    calis(v) { if (v && !calisiyor) { calisiyor = true; saat.getDelta(); requestAnimationFrame(ciz); } else if (!v) calisiyor = false; },
  };
}
