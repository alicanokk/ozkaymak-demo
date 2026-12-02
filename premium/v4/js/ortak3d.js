// v4 · iki 3D sahnenin ortak parçaları: yükleyici, stüdyo ortam ışığı, dış gövde malzemeleri.
// Koordinat (kabin modeliyle aynı): Y yukarı, kabin zemini y≈0, yer y=-1.6; ön cam z≈0, arka z≈12; x<0 tekli, x>0 kapı (ikili).
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/meshopt_decoder.module.js';

export const YER = -1.6;
// Kabin tahmini ölçülerle çizildi; gerçek dış gövdeye 0,935 boy ölçeği ve 0,30 m geri alma ile oturur (site-premium/js/sahne.js ile aynı).
export const KABIN = { K: 0.935, O: 0.30 };
export const kz = (z) => KABIN.O + KABIN.K * z;
export const MODEL = (ad) => new URL('../../model/' + ad, import.meta.url).href;
export const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

const yukleyici = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export function getir(url, ilerle) {
  return new Promise((ok, hata) => yukleyici.load(url, ok, (e) => e.total && ilerle && ilerle(e.loaded / e.total), hata));
}
let disSoz = null;
export function disGetir(ilerle) { return (disSoz ||= getir(MODEL('dis.glb'), ilerle)); }

/** Yumuşak stüdyo yansıması: tavanda geniş ışık panelleri, yanlarda şeritler. */
export function studyoOrtam(renderer, { zemin = 0x1b2340, guc = 1 } = {}) {
  const es = new THREE.Scene();
  es.background = new THREE.Color(zemin);
  const panel = (w, h, x, y, z, c) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(guc), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m);
  };
  panel(26, 8, 0, 16, 0, 0xffffff);
  panel(4, 30, 18, 6, 0, 0xdfe6ff);
  panel(4, 30, -18, 6, 0, 0xc8d2ff);
  panel(18, 3, 0, 4, 20, 0xffffff);
  panel(18, 3, 0, 4, -20, 0xffe8d6);
  const ufuk = new THREE.Mesh(new THREE.BoxGeometry(80, 1, 80), new THREE.MeshBasicMaterial({ color: 0x0a0f22, side: THREE.BackSide }));
  ufuk.position.y = -3; es.add(ufuk);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(es, 0.04).texture;
  pm.dispose();
  return tex;
}

/** Dış gövdenin malzemelerini gün ışığı stüdyosuna göre kurar. kes: kesit düzlemi (varsa iç yüzler düz renk kapak olur). */
export function disHazirla(kok, renderer, { kes = null, kapakRenk = 0xe4e8f1 } = {}) {
  const kp = kes ? [kes] : null;
  const ani = renderer.capabilities.getMaxAnisotropy();
  const kapaklar = [];
  kok.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    let yeni = null;
    switch (m.name) {
      case 'cam_koyu':
        yeni = new THREE.MeshPhysicalMaterial({ color: 0x0b1120, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.62, depthWrite: false, envMapIntensity: 1.8, side: THREE.DoubleSide });
        o.renderOrder = 2; break;
      case 'cam_ic_isik': o.visible = false; return;
      case 'boya_sag': case 'boya_sol': case 'boya_on': case 'boya_arka':
        if (m.map) m.map.anisotropy = ani;
        yeni = new THREE.MeshPhysicalMaterial({ map: m.map, roughness: 0.34, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9 }); break;
      case 'govde_beyaz': yeni = new THREE.MeshPhysicalMaterial({ color: 0xf4f5f8, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9 }); break;
      case 'teker_yuvasi': yeni = new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 1 }); break;
      case 'jant_krom': yeni = new THREE.MeshStandardMaterial({ color: 0xeef1f5, metalness: 0.85, roughness: 0.16, envMapIntensity: 1.6 }); break;
      case 'lastik': yeni = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.92 }); break;
      case 'siyah_parlak': yeni = new THREE.MeshPhysicalMaterial({ color: 0x07080a, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.2 }); break;
      default: break;
    }
    if (yeni) { yeni.name = m.name; o.material = yeni; }
    if (kp) {
      o.material.clippingPlanes = kp;
      // kesilen gövdenin iç yüzü: düz açık renk, duvar kalınlığı gibi okunur
      if (m.name !== 'cam_koyu') kapaklar.push(o);
    }
  });
  if (kp) {
    const kapakMat = new THREE.MeshBasicMaterial({ color: kapakRenk, side: THREE.BackSide, clippingPlanes: kp });
    for (const o of kapaklar) { const k = new THREE.Mesh(o.geometry, kapakMat); k.name = 'kapak'; o.add(k); }
  }
  return kok;
}

/** Yuvarlak yumuşak leke dokusu (gölge ve parıltı). */
export function lekeDoku(ic = 'rgba(255,255,255,1)', dis = 'rgba(255,255,255,0)', boy = 128) {
  const c = document.createElement('canvas'); c.width = c.height = boy;
  const x = c.getContext('2d'); const g = x.createRadialGradient(boy / 2, boy / 2, 0, boy / 2, boy / 2, boy / 2);
  g.addColorStop(0, ic); g.addColorStop(1, dis);
  x.fillStyle = g; x.fillRect(0, 0, boy, boy);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const yumusak = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const sinir = (v, a, b) => Math.min(b, Math.max(a, v));
