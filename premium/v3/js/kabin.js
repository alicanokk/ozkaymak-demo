// Varyasyon 3: kabin sahnesi (kabin.glb, pişmiş ışık). Koordinat kabin modelinin kendisi: ön cam z=0, arka z artar,
// x<0 tekli taraf, x>0 ikili (kapı tarafı). Dış gövdeye hizalama (KABIN K/O) burada gerekmez: kabin tek başına çizilir.
import * as THREE from 'three';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';
import { MeshoptDecoder } from '../../vendor/meshopt_decoder.module.js';

const sinir = (v, a, b) => Math.min(b, Math.max(a, v));
const kar = (a, b, t) => a + (b - a) * t;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function kabinSahnesi({ renderer, ilerle }) {
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x05070d);
  const cam = new THREE.PerspectiveCamera(62, 1, 0.03, 60);
  let kabin = null, koltuklar = [], kameralar = {};
  const durum = { q: 0, yaw: 0, pitch: -0.07, oturan: null, gecis: null, hazir: false };

  let yukleniyor = null;
  function yukle() {
    if (yukleniyor) return yukleniyor;
    const getir = (url) => new Promise((ok, hata) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(url, ok, (e) => e.total && ilerle && ilerle(e.loaded / e.total), hata));
    yukleniyor = Promise.all([
      getir('../model/kabin.glb'),
      fetch('../model/yerlesim.json').then((r) => r.json()),
      fetch('../model/kameralar.json').then((r) => r.json()),
    ]).then(([g, y, k]) => {
      kabin = g.scene;
      kabin.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { m.toneMapped = false; if (m.map) renderer.initTexture(m.map); } });
      sahne.add(kabin);
      koltuklar = y.koltuklar;
      for (const c of k.kameralar) kameralar[c.no] = { pos: new THREE.Vector3(...c.pos), hedef: new THREE.Vector3(...c.hedef) };
      renderer.compile(sahne, cam);
      durum.hazir = true; ilerle && ilerle(1);
      return { koltuklar };
    });
    return yukleniyor;
  }

  function fovAyar(f) {   // dikey ekranda yatay görüş korunur
    const a = cam.aspect; if (a >= 1) return f;
    const yatay = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(f) / 2) * 1.45);
    return sinir(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(yatay / 2) / a)), f, 92);
  }
  const _e = new THREE.Euler(0, 0, 0, 'YXZ');
  function ayakta(q) {   // koridorda: q ile önden arkaya doğru yürür, arkaya (koltuklara) bakar
    const z = kar(1.75, 5.6, q);
    return { pos: new THREE.Vector3(kar(-0.18, -0.24, q), 1.58 + Math.sin(z * 4) * 0.008, z), yaw: Math.PI + durum.yaw + kar(0.16, 0, q), pitch: durum.pitch - 0.02 };
  }
  function ciz(dt) {
    if (durum.gecis) {
      const g = durum.gecis; g.t = Math.min(1, g.t + dt / g.sure);
      const e = g.t < 0.5 ? 4 * g.t ** 3 : 1 - (-2 * g.t + 2) ** 3 / 2;
      cam.position.lerpVectors(g.p0, g.p1, e); cam.quaternion.slerpQuaternions(g.q0, g.q1, e);
      if (g.t >= 1) { durum.gecis = null; g.bitti && g.bitti(); }
    } else if (durum.oturan) {
      const o = durum.oturan;
      cam.position.copy(o.pos);
      cam.quaternion.setFromEuler(_e.set(durum.pitch, o.yaw0 + durum.yaw, 0, 'YXZ'));
    } else {
      const a = ayakta(durum.q);
      const k = durum.basladi ? 1 - Math.exp(-dt * 6) : 1; durum.basladi = true;
      cam.position.lerp(a.pos, k);
      const hedefQ = new THREE.Quaternion().setFromEuler(_e.set(a.pitch, a.yaw, 0, 'YXZ'));
      cam.quaternion.slerp(hedefQ, k);
    }
    cam.fov = fovAyar(62); cam.updateProjectionMatrix();
  }
  function gecis(pos, quat, sure, bitti) {
    durum.gecis = { t: 0, sure: azHareket ? 0.01 : sure, p0: cam.position.clone(), p1: pos, q0: cam.quaternion.clone(), q1: quat, bitti };
  }

  return {
    sahne, cam, yukle, durum,
    get koltuklar() { return koltuklar; },
    boyutla() { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); },
    set ilerleme(q) { durum.q = sinir(q, 0, 1); },
    ciz,
    bak(dy, dp) {
      durum.yaw = sinir(durum.yaw + dy, durum.oturan ? -1.4 : -1.1, durum.oturan ? 1.4 : 1.1);
      durum.pitch = sinir(durum.pitch + dp, -0.5, 0.35);
    },
    otur(no, bitti) {
      const k = koltuklar.find((x) => x.no === no), c = kameralar[no]; if (!k || !c) return null;
      const yon = c.hedef.clone().sub(c.pos);
      const yaw0 = Math.atan2(-yon.x, -yon.z);
      const camYonu = k.taraf === 'tekli' ? 1 : -1;
      durum.yaw = camYonu * THREE.MathUtils.degToRad(k.taraf === 'ikili-koridor' ? 8 : 20); durum.pitch = -0.05;
      durum.oturan = null;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(durum.pitch, yaw0 + durum.yaw, 0, 'YXZ'));
      gecis(c.pos.clone(), q, 1.2, () => { durum.oturan = { pos: c.pos.clone(), yaw0, camYonu }; bitti && bitti(); });
      return k;
    },
    bakis(ne) {
      const o = durum.oturan; if (!o) return;
      durum.yaw = { cam: o.camYonu * 1.05, on: 0, koridor: -o.camYonu * 0.95 }[ne]; durum.pitch = -0.05;
    },
    kalk(bitti) {
      durum.oturan = null; durum.yaw = 0; durum.pitch = -0.07;
      const a = ayakta(durum.q);
      gecis(a.pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(a.pitch, a.yaw, 0, 'YXZ')), 0.9, bitti);
    },
    get oturuyor() { return !!durum.oturan || !!durum.gecis; },
  };
}
