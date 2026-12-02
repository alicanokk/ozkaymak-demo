// Özkaymak premium: sayfa düzeni, kaydırma, kabin etkileşimi, harita, filo, zaman çizelgesi.
import * as THREE from 'three';
import { sahneKur, KABIN } from './sahne.js';
const kz = (z) => KABIN.O + KABIN.K * z;   // kabin modelinin z'si -> sahne z'si (gerçek gövdeye hizalı)
import { haritaKur } from './harita.js';
import { filoKur } from './filo.js';
import { ustAltKur } from './ortak.js';
ustAltKur({ anaSayfa: true });   // ortak üst menü, alt bilgi, WhatsApp, çerez bandı

// Bilet akışı (ayrı oturumun uçak tarzı akışı). Depoda kök/satis/seferler.html; bu site kök/premium/ altında yayınlanır.
// Akış hazır olunca yalnız bu satır değişir. Parametreler: ?nereden=&nereye=&tarih=YYYY-MM-DD
const BILET_ADRESI = '../satis/seferler.html';

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sinirla = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- Durum ----------
const _v = new THREE.Vector3();
let koltuklar = [], kameralar = {};
let secili = null;
const isaretKap = document.querySelector('#isaretler');
const isaretler = {};

// ---------- Üst çubuk ----------
const ust = $('#ust');
addEventListener('scroll', () => ust.classList.toggle('dolu', scrollY > document.querySelector('#yolculuk').offsetHeight - innerHeight * 0.5), { passive: true });

// ---------- Bilet bağlantıları ----------
function biletAdresi(ek = {}) {
  const q = new URLSearchParams();
  const n = ek.nereden ?? $('#a-nereden').value, y = ek.nereye ?? $('#a-nereye').value, t = ek.tarih ?? $('#a-tarih').value;
  // bilet akışı şehirleri parantezsiz adla tanır: «İstanbul (Esenler)» → «İstanbul»
  const sade = (x) => x.replace(/\s*\(.*\)\s*$/, '');
  if (n) q.set('nereden', sade(n));
  if (y) q.set('nereye', sade(y));
  if (t) q.set('tarih', t);
  return BILET_ADRESI + (q.toString() ? '?' + q : '');
}
function biletBaglantilariniGuncelle() {
  for (const a of $$('.bilet-baglanti, #bilet-ana')) a.href = biletAdresi();
}

// ---------- Arama kutusu (hat verisinden) ----------
let HARITA = null;
async function aramaKur() {
  HARITA = await fetch('veri/harita.json').then((r) => r.json());
  const kalkis = Object.keys(HARITA.hat);
  const sn = $('#a-nereden'), sy = $('#a-nereye');
  sn.innerHTML = kalkis.map((k) => `<option>${k}</option>`).join('');
  sn.value = 'Konya';
  const varisDoldur = (secili) => {
    const l = (HARITA.hat[sn.value] || []).map((h) => h.v).sort((a, b) => a.localeCompare(b, 'tr'));
    sy.innerHTML = l.map((k) => `<option>${k}</option>`).join('');
    sy.value = l.includes(secili) ? secili : (l.includes('Ankara') ? 'Ankara' : l[0]);
  };
  varisDoldur('Ankara');
  const yarin = new Date(Date.now() + 864e5);
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  $('#a-tarih').value = iso(yarin); $('#a-tarih').min = iso(new Date());
  sn.addEventListener('change', () => { varisDoldur(sy.value); biletBaglantilariniGuncelle(); });
  sy.addEventListener('change', biletBaglantilariniGuncelle);
  $('#a-tarih').addEventListener('change', biletBaglantilariniGuncelle);
  $('#a-degistir').addEventListener('click', () => {
    const a = sn.value, b = sy.value;
    if (HARITA.hat[b]) { sn.value = b; varisDoldur(a); }
    biletBaglantilariniGuncelle();
  });
  $('#arama').addEventListener('submit', (e) => { e.preventDefault(); location.href = biletAdresi(); });
  biletBaglantilariniGuncelle();
  return HARITA;
}

// ---------- 3D sahne ----------
const yuk = { dis: 0, kabin: 0 };
function ilerleme(ne, o) {
  yuk[ne] = o;
  const top = yuk.dis * 0.1 + yuk.kabin * 0.9;
  $('#y-cubuk').style.width = Math.round(top * 100) + '%';
  $('#y-yazi').textContent = yuk.dis < 1 ? 'Otobüs hazırlanıyor' : 'Kabin hazırlanıyor';
  if (yuk.kabin >= 1) $('#yukleniyor').classList.add('bitti');
}
const sahne = sahneKur({ tuval: $('#tuval'), ilerleme });

const yolculuk = $('#yolculuk'), icerde = $('#icerde'), tuvalKap = $('#tuval-kap');
const giris = $('#giris'), sahneYazilari = $$('.sahne-yazi'), kapiPerde = $('#kapi-perde');
function kaydirma() {
  const r = yolculuk.getBoundingClientRect();
  const boy = r.height - innerHeight;
  const p = sinirla(-r.top / boy, 0, 1);
  sahne.ilerleme = p;
  // kapıdan geçerken kısa kararma (dar kapı aralığı görünmesin)
  kapiPerde.style.opacity = sinirla(1 - Math.abs(p - 0.645) / 0.03, 0, 1).toFixed(3);
  // giriş yazısı ve arama: ilk %10'da kaybolur
  const g = sinirla(1 - p / 0.1, 0, 1);
  giris.style.opacity = g; giris.style.transform = `translateY(${(1 - g) * -40}px)`;
  giris.style.pointerEvents = g > 0.5 ? 'auto' : 'none';
  for (const el of sahneYazilari) {
    const a = +el.dataset.bas, b = +el.dataset.son, m = 0.05;
    const v = Math.min(sinirla((p - a) / m, 0, 1), sinirla((b - p) / m, 0, 1));
    el.style.opacity = v; el.style.transform = `translateY(${(1 - v) * 24}px)`;
  }
  // içeride gez bölümü: ekranı kapladığında etkileşim
  const ri = icerde.getBoundingClientRect();
  const gezde = ri.top < innerHeight * 0.35;
  sahne.modAyarla(gezde ? 'gez' : 'acilis');
  icerde.classList.toggle('etkin', gezde);
  if (!gezde && secili && typeof kalk === 'function') kalk();   // bölümden çıkınca koltuktan kalk
  // tuval: içeride gez bölümü yukarı kayıp giderken söner
  const gorunur = ri.bottom > 0;
  tuvalKap.style.opacity = ri.top < 0 ? sinirla(ri.bottom / innerHeight, 0, 1) : 1;
  sahne.calis(gorunur);
  if (gezde) isaretleriKonumla();
}
addEventListener('scroll', kaydirma, { passive: true });
addEventListener('resize', kaydirma);
kaydirma();

// ---------- İçeride gez ----------
const TARAF = { 'tekli': 'Tekli koltuk · cam kenarı', 'ikili-koridor': 'İkili koltuk · koridor', 'ikili-cam': 'İkili koltuk · cam kenarı' };

sahne.hazir.kabin.then(({ yerlesim, kameralar: k }) => {
  koltuklar = yerlesim.koltuklar.map((k) => ({ ...k, z_m: kz(k.z_m) }));
  for (const c of k.kameralar) kameralar[c.no] = { pos: new THREE.Vector3(c.pos[0], c.pos[1], kz(c.pos[2])), hedef: new THREE.Vector3(c.hedef[0], c.hedef[1], kz(c.hedef[2])) };
  const enSon = Math.max(...koltuklar.map((x) => x.sira));
  $('#k-konum').max = enSon;
  for (const ko of koltuklar) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'isaret'; b.textContent = ko.no;
    b.setAttribute('aria-label', `Koltuk ${ko.no}, ${TARAF[ko.taraf] || ''}. Otur ve bak.`);
    b.addEventListener('click', () => otur(ko.no));
    isaretKap.appendChild(b); isaretler[ko.no] = b;
  }
  isaretleriKonumla();
}).catch((e) => { console.error(e); $('#y-yazi').textContent = 'Kabin yüklenemedi'; });

function isaretleriKonumla() {
  const w = innerWidth, h = innerHeight;
  const oturdu = !!secili || !!sahne.gez.gecis;
  for (const ko of koltuklar) {
    const b = isaretler[ko.no];
    _v.set(ko.x_m, 0.95, ko.z_m + 0.05);
    const uzak = Math.abs(ko.z_m - sahne.cam.position.z);
    _v.project(sahne.cam);
    const ekranda = _v.z < 1 && Math.abs(_v.x) < (innerWidth < 700 ? 0.86 : 0.95) && Math.abs(_v.y) < 0.95;   // kenarda yarım kesilen işaret gösterilmez
    const goster = !oturdu && ekranda && uzak < (innerWidth < 700 ? 3.6 : 4.6) && ko.z_m > sahne.cam.position.z + 0.3;
    b.hidden = !goster;
    if (goster) {
      const s = sinirla(1.25 - uzak / 8, 0.55, 1.1);
      b.style.transform = `translate(${((_v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - _v.y) / 2 * h).toFixed(1)}px) scale(${s.toFixed(2)})`;
      b.style.opacity = sinirla(1.5 - uzak / 4.6, 0.35, 1);
    }
  }
}
(function izle() { if (icerde.classList.contains('etkin')) isaretleriKonumla(); requestAnimationFrame(izle); })();

// koridor konumu: sıra -> z
const siraZ = (s) => kz(2.3 + (s - 1) * 0.84) - 0.5;
const zSira = (z) => ((z + 0.5 - KABIN.O) / KABIN.K - 2.3) / 0.84 + 1;
const konum = $('#k-konum');
function siraYaz() { $('#k-sira').textContent = `${Math.round(sinirla(zSira(sahne.gez.hedefZ), 1, +konum.max))}. sıra`; }
konum.addEventListener('input', () => { sahne.yuru(siraZ(+konum.value)); siraYaz(); });
$('#k-ileri').addEventListener('click', () => { konum.value = sinirla(+konum.value + 1.5, 1, +konum.max); sahne.yuru(siraZ(+konum.value)); siraYaz(); });
$('#k-geri').addEventListener('click', () => { konum.value = sinirla(+konum.value - 1.5, 1, +konum.max); sahne.yuru(siraZ(+konum.value)); siraYaz(); });

// sürükleyerek bakma (yatay), dikey kaydırma sayfaya kalır
const surukle = $('#surukle');
let surukDurum = null;
surukle.addEventListener('pointerdown', (e) => { surukDurum = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
surukle.addEventListener('pointermove', (e) => {
  if (!surukDurum || e.pointerId !== surukDurum.id) return;
  const dx = e.clientX - surukDurum.x, dy = e.clientY - surukDurum.y;
  surukDurum.x = e.clientX; surukDurum.y = e.clientY;
  sahne.bak(dx * 0.005, e.pointerType === 'mouse' ? dy * 0.004 : 0);
});
const birak = () => { surukDurum = null; };
surukle.addEventListener('pointerup', birak); surukle.addEventListener('pointercancel', birak); surukle.addEventListener('pointerleave', birak);
surukle.addEventListener('wheel', (e) => {
  if (!icerde.classList.contains('etkin') || secili || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  sahne.bak(-e.deltaX * 0.003, 0);
}, { passive: true });

const kart = $('#koltuk-kart');
function otur(no) {
  const ko = koltuklar.find((k) => k.no === no), c = kameralar[no];
  if (!ko || !c) return;
  secili = no;
  icerde.classList.add('oturdu');
  isaretleriKonumla();
  sahne.otur({ pos: c.pos, hedef: c.hedef, camYonu: ko.taraf === 'tekli' ? 1 : -1, koridor: ko.taraf === 'ikili-koridor' });
  $('#kk-no').textContent = `Koltuk ${no}`;
  $('#kk-taraf').textContent = `${ko.sira}. sıra · ${TARAF[ko.taraf] || ko.taraf}`;
  $$('.kk-bakis button').forEach((b) => b.classList.toggle('secili', b.dataset.bak === 'on'));
  kart.hidden = false;
}
function kalk() {
  secili = null; kart.hidden = true;
  sahne.kalk(() => { icerde.classList.remove('oturdu'); });
  konum.value = sinirla(zSira(sahne.cam.position.z), 1, +konum.max); siraYaz();
}
$('#kk-kalk').addEventListener('click', kalk);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && secili) kalk(); });
$$('.kk-bakis button').forEach((b) => b.addEventListener('click', () => {
  const ko = koltuklar.find((k) => k.no === secili); if (!ko) return;
  const yon = ko.taraf === 'tekli' ? 1 : -1;
  const yaw = { cam: yon * 1.05, on: 0, koridor: -yon * 0.95 }[b.dataset.bak];
  sahne.bakisYon(yaw);
  $$('.kk-bakis button').forEach((x) => x.classList.toggle('secili', x === b));
}));

// ---------- Görünme animasyonları ----------
const gozcu = new IntersectionObserver((l) => l.forEach((g) => { if (g.isIntersecting) { g.target.classList.add('acik'); gozcu.unobserve(g.target); } }), { threshold: 0.15 });
function gozle() { $$('.gorun:not(.acik)').forEach((el) => gozcu.observe(el)); }

// zaman çizelgesi dolumu
const zaman = $('#zaman');
addEventListener('scroll', () => {
  const r = zaman.getBoundingClientRect();
  const o = sinirla((innerHeight * 0.6 - r.top) / r.height, 0, 1);
  zaman.style.setProperty('--dolu', (o * 100).toFixed(1) + '%');
}, { passive: true });

// ---------- Başlat ----------
aramaKur().then((h) => { haritaKur($('#harita'), $('#kalkislar'), $('#harita-panel'), h, biletAdresi); gozle(); });
filoKur($('#kartlar'));
gozle();
