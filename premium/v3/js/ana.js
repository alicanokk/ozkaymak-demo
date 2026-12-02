// Özkaymak premium · Varyasyon 3 · Yolculuk haritası: sayfa düzeni, kaydırma, tuval, arama, kabin, hat ağı, filo.
import * as THREE from 'three';
import { ustAltKur, haritaVerisi, sade, yarin, isoGun, esc } from '../../js/ortak.js';
import { haritaSahnesi } from './harita3d.js';
import { kabinSahnesi } from './kabin.js';
import { agKur } from './ag.js';

ustAltKur({ anaSayfa: true });   // ortak üst menü, alt bilgi, WhatsApp, çerez bandı, «Tanıtım demosu» ibaresi

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sinir = (v, a, b) => Math.min(b, Math.max(a, v));
const ss = (a, b, x) => { const t = sinir((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const telefon = matchMedia('(max-width: 860px)').matches || matchMedia('(pointer: coarse)').matches;
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TARIH = '02.12.2026';

// ---------- bilet akışı (depoda kök/satis/seferler.html; bu sayfa kök/premium/v3/ altında) ----------
const BILET = '../../satis/seferler.html';
function biletAdresi(nereden, nereye, tarih) {
  const q = new URLSearchParams();
  if (nereden) q.set('nereden', sade(nereden));
  if (nereye) q.set('nereye', sade(nereye));
  q.set('tarih', tarih || $('[data-arama] [data-tarih]')?.value || yarin());
  return `${BILET}?${q}`;
}

// ---------- arama kutuları ----------
let H = null;
function aramaKur(form) {
  const sn = $('[data-nereden]', form), sy = $('[data-nereye]', form), st = $('[data-tarih]', form);
  const kalkis = Object.keys(H.hat).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : a.localeCompare(b, 'tr')));
  sn.innerHTML = kalkis.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
  sn.value = 'Konya';
  const varis = (secili) => {
    const l = (H.hat[sn.value] || []).map((h) => h.v).sort((a, b) => a.localeCompare(b, 'tr'));
    sy.innerHTML = l.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
    sy.value = l.includes(secili) ? secili : (l.includes('İstanbul') ? 'İstanbul' : l.includes('Konya') ? 'Konya' : l[0]);
  };
  varis('İstanbul');
  st.value = yarin(); st.min = isoGun(new Date());
  const guncelle = () => { for (const a of $$('.bilet-baglanti')) a.href = biletAdresi(sn.value, sy.value, st.value); };
  sn.addEventListener('change', () => { varis(sy.value); guncelle(); });
  sy.addEventListener('change', guncelle); st.addEventListener('change', guncelle);
  $('[data-degistir]', form).addEventListener('click', () => {
    const a = sn.value, b = sy.value;
    const hedef = H.hat[b] ? b : Object.keys(H.hat).find((k) => sade(k) === b);
    if (hedef) { sn.value = hedef; varis(sade(a)); } guncelle();
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); location.href = biletAdresi(sn.value, sy.value, st.value); });
  return guncelle;
}

// ---------- sahne ----------
const tuval = $('#tuval');
const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefon ? 1.5 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const yolculuk = $('#yolculuk'), icerde = $('#icerde'), sahneKap = $('#sahne-kap'), perde = $('#gecis-perde');
const giris = $('#giris'), ipucu = $('#kaydir-ipucu'), hud = $('#rota-hud'), anlatilar = $$('.anlati');
let harita = null, kabin = null, kabinUI = null;
const yuk = $('#yukleniyor');
function yukYaz(yazi, o) { $('#y-yazi').textContent = yazi; $('#y-cubuk').style.width = Math.round(o * 100) + '%'; }

function boyutla() {
  renderer.setSize(innerWidth, innerHeight, false);
  harita && harita.boyutla(); kabin && kabin.boyutla();
}
addEventListener('resize', boyutla);

// ---------- kaydırma durumu ----------
const D = { p: 0, q: 0, kabinde: false, gorunur: true, perde: 0 };
function olc() {
  const r = yolculuk.getBoundingClientRect();
  D.p = sinir(-r.top / (r.height - innerHeight), 0, 1);
  const rc = icerde.getBoundingClientRect();
  D.q = sinir(-rc.top / Math.max(1, rc.height - innerHeight), 0, 1);
  D.kabinde = rc.top < innerHeight * 0.5;
  D.gorunur = rc.bottom > 0;
  D.kabinUst = rc.top;
  sahneKap.style.opacity = rc.top < 0 ? sinir(rc.bottom / innerHeight * 1.4, 0, 1).toFixed(3) : '1';
  document.body.classList.toggle('sahnede', rc.bottom > innerHeight * 0.25);
  $('#ust').classList.toggle('dolu', rc.bottom < innerHeight * 0.4);
  icerde.classList.toggle('etkin', D.kabinde && rc.bottom > innerHeight * 0.4);
  // giriş
  const g = 1 - ss(0, 0.045, D.p);
  giris.style.opacity = g.toFixed(3); giris.style.transform = `translateY(${((1 - g) * -36).toFixed(1)}px)`;
  giris.style.visibility = g < 0.01 ? 'hidden' : 'visible';
  ipucu.style.opacity = (1 - ss(0, 0.02, D.p)).toFixed(3);
  for (const el of anlatilar) {
    const a = +el.dataset.bas, b = +el.dataset.son, m = 0.03;
    const v = Math.min(ss(a, a + m, D.p), 1 - ss(b - m, b, D.p));
    el.style.opacity = v.toFixed(3); el.style.transform = `translateY(${((1 - v) * 22).toFixed(1)}px)`;
  }
  if (harita) harita.ilerleme = D.p;
  if (kabin) kabin.ilerleme = D.q;
  if (kabinUI) kabinUI.kaydirma(D.q);
}
addEventListener('scroll', olc, { passive: true });
addEventListener('resize', olc);

// fare ile hafif kamera kayması (yalnız açılışta, masaüstü)
if (!telefon && !azHareket) addEventListener('pointermove', (e) => { if (harita) harita.fare = (e.clientX / innerWidth - 0.5) * 2; }, { passive: true });

// ---------- yolculuk göstergesi ----------
function hudKur() {
  const ol = $('#rh-duraklar');
  ol.innerHTML = harita.durak.map((d, i) => `<li><span class="rh-n">${String(i + 1).padStart(2, '0')}</span>${esc(d.ad)}</li>`).join('');
  const h = harita.konyaIst;
  $('#rh-veri').innerHTML = h ? `<b>${TARIH}</b> · ${h.s} sefer · listelenen fiyat <b>${Number(h.f).toLocaleString('tr-TR')} TL</b>` : '';
  $('#rh-bilet').href = biletAdresi('Konya', 'İstanbul');
  $('#rh-bilet').classList.add('bilet-git');
}
let sonDurak = -1, sonVakit = '';
function hudGuncelle() {
  const c = harita.cikti;
  const g = ss(0.86, 1, c.yolda || 0) * (1 - ss(0.9, 0.94, D.p));
  hud.style.opacity = g.toFixed(3); hud.style.pointerEvents = g > 0.5 ? 'auto' : 'none';
  hud.style.transform = `translateY(${((1 - g) * 18).toFixed(1)}px)`;
  // etiketler göstergenin ve anlatı yazısının altında kalmasın
  const engel = [];
  if (g > 0.1) { const r = hud.getBoundingClientRect(); engel.push([r.left - 8, r.top - 8, r.right + 8, r.bottom + 8]); }
  if (+giris.style.opacity > 0.1) for (const el of $$('h1, .arama', giris)) {
    const rg = document.createRange(); rg.selectNodeContents(el);   // blok genişliği değil, yazının kendisi
    for (const r of el.tagName === 'H1' ? rg.getClientRects() : [el.getBoundingClientRect()]) engel.push([r.left - 6, r.top - 6, r.right + 6, r.bottom + 6]);
  }
  for (const el of anlatilar) if (+el.style.opacity > 0.1) { const r = el.getBoundingClientRect(); engel.push([r.left - 10, r.top - 10, r.right + 10, r.bottom + 10]); }
  harita.engeller = engel;
  if (c.durak !== sonDurak) {
    sonDurak = c.durak;
    $$('#rh-duraklar li').forEach((li, i) => { li.classList.toggle('gecti', i < c.durak); li.classList.toggle('simdi', i === c.durak); });
    $('#rh-simdi').textContent = harita.durak[c.durak].ad;
    $('#rh-sayac').textContent = `${c.durak + 1} / ${harita.durak.length}`;
  }
  $('#rh-duraklar').style.setProperty('--dolu', (c.s * 100).toFixed(2) + '%');
  $('#rh-cubuk').style.width = (c.s * 100).toFixed(2) + '%';
  // vakit adı anlatı yazılarıyla aynı aralıkta değişir: gece yolu → şafak (0,58) → varış sabahı (0,82)
  const vakit = D.p < 0.58 ? 'Gece' : D.p < 0.82 ? 'Şafak' : 'Sabah';
  if (vakit !== sonVakit) { sonVakit = vakit; $('#rh-vakit b').textContent = vakit; hud.dataset.vakit = vakit; }
}

// ---------- döngü ----------
const saat = new THREE.Clock();
function kare() {
  requestAnimationFrame(kare);
  const dt = Math.min(0.05, saat.getDelta());
  if (!D.gorunur || !harita) return;
  if (D.kabinde) {
    $('#etiketler').classList.add('gizli-etiket');
    if (kabin && kabin.durum.hazir) { kabin.ciz(dt); renderer.render(kabin.sahne, kabin.cam); }
    else { renderer.setClearColor(0x05070d, 1); renderer.clear(); }
  } else {
    $('#etiketler').classList.remove('gizli-etiket');
    harita.guncelle(dt, true);
    renderer.render(harita.sahne, harita.cam);
    hudGuncelle();
  }
  // perde: varışta ön camdan içeri girerken kararır, kabin bölümü gelince açılır
  const giriyor = sinir(D.kabinUst / (innerHeight * 0.5), 0, 1);
  const pv = Math.min(harita.cikti.perde, giriyor);
  const kabinBekliyor = D.kabinde && !(kabin && kabin.durum.hazir);
  perde.style.opacity = (kabinBekliyor ? 0.6 : pv).toFixed(3);
}

// ---------- kabin arayüzü ----------
const TARAF = { tekli: 'Tekli · cam kenarı', 'ikili-koridor': 'İkili · koridor', 'ikili-cam': 'İkili · cam kenarı' };
function kabinArayuz() {
  const izgara = $('#kp-izgara'), kart = $('#kb-kart');
  let secili = null, oturmaQ = 0;
  function planKur(koltuklar) {
    const siralar = Math.max(...koltuklar.map((k) => k.sira));
    izgara.style.setProperty('--sira', siralar);
    const satir = { 'ikili-cam': 1, 'ikili-koridor': 2, tekli: 4 };
    izgara.innerHTML = koltuklar.map((k) => `<button type="button" class="kp-koltuk ${k.taraf === 'tekli' ? 'tek' : 'cift'}" style="grid-column:${k.sira};grid-row:${satir[k.taraf]}" data-no="${k.no}" aria-label="Koltuk ${k.no}, ${k.sira}. sıra, ${TARAF[k.taraf]}" aria-pressed="false">${k.no}</button>`).join('')
      + `<span class="kp-koridor" style="grid-column:1/-1;grid-row:3" aria-hidden="true"></span>`;
    izgara.addEventListener('click', (e) => { const b = e.target.closest('.kp-koltuk'); if (b) otur(+b.dataset.no); });
  }
  function otur(no) {
    if (!kabin.durum.hazir) return;
    const k = kabin.otur(no, () => {}); if (!k) return;
    secili = no; oturmaQ = D.q;
    $$('.kp-koltuk', izgara).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.no === no)));
    $('#kb-no').textContent = `Koltuk ${no}`;
    $('#kb-taraf').textContent = `${k.sira}. sıra · ${TARAF[k.taraf]}`;
    $$('.kk-bakis button', kart).forEach((b) => b.classList.toggle('secili', b.dataset.bak === 'on'));
    $('#kb-bilet').href = biletAdresi('Konya', 'İstanbul');
    kart.hidden = false; icerde.classList.add('oturdu');
  }
  function kalk() {
    if (!secili) return;
    secili = null; kart.hidden = true; icerde.classList.remove('oturdu');
    $$('.kp-koltuk', izgara).forEach((b) => b.setAttribute('aria-pressed', 'false'));
    kabin.kalk();
  }
  $('#kb-kalk').addEventListener('click', kalk);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') kalk(); });
  $$('.kk-bakis button', kart).forEach((b) => b.addEventListener('click', () => {
    kabin.bakis(b.dataset.bak);
    $$('.kk-bakis button', kart).forEach((x) => x.classList.toggle('secili', x === b));
  }));
  // sürükleyerek bak
  const sur = $('#kb-surukle'); let s = null;
  sur.addEventListener('pointerdown', (e) => { s = { x: e.clientX, y: e.clientY, id: e.pointerId }; });
  sur.addEventListener('pointermove', (e) => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y; s.x = e.clientX; s.y = e.clientY;
    kabin.bak(dx * 0.005, e.pointerType === 'mouse' ? dy * 0.004 : 0);
  });
  const birak = () => { s = null; };
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) sur.addEventListener(t, birak);
  return {
    planKur, otur, kalk,
    kaydirma(q) { if (secili && (Math.abs(q - oturmaQ) > 0.14 || !D.kabinde)) kalk(); },
  };
}

// ---------- filo vitrini ----------
const MODELLER = [
  { marka: 'Neoplan', ad: 'Tourliner', foto: '../img/filo-tourliner.jpg', alt: 'Özkaymak Neoplan Tourliner, Konya Türk Yıldızları Parkı önünde' },
  { marka: 'Mercedes-Benz', ad: 'Tourismo', foto: '../img/filo-tourismo.jpg', alt: 'Özkaymak Mercedes-Benz Tourismo, yandan görünüm', kabin: true },
  { marka: 'MAN', ad: "Lion's Coach", foto: '../img/filo-man.jpg', alt: "Özkaymak boyalı MAN Lion's Coach, afiş görseli" },
];
function vitrinKur(kap) {
  kap.innerHTML = `
    <div class="vt-sekmeler" role="tablist" aria-label="Araç modeli">${MODELLER.map((m, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-i="${i}"><small>${esc(m.marka)}</small>${esc(m.ad)}</button>`).join('')}</div>
    <div class="vt-sahne">
      ${MODELLER.map((m, i) => `
      <figure class="vt-kare${i === 0 ? ' acik' : ''}" data-i="${i}" ${i ? 'aria-hidden="true"' : ''}>
        <img src="${m.foto}" alt="${esc(m.alt)}" loading="lazy" decoding="async">
        <figcaption>
          <span class="vt-marka">${esc(m.marka)}</span>
          <strong>${esc(m.ad)}</strong>
          <ul class="vt-ozellik"><li><b>2+1</b>koltuk düzeni</li><li>Koltuk arkası ekran</li><li>220 V priz</li><li>Sınırsız internet</li></ul>
          ${m.kabin ? '<a class="ok-bag" href="#icerde">Bu aracın kabinini 3D gez</a>' : ''}
        </figcaption>
      </figure>`).join('')}
    </div>
    <p class="vt-not">Filoda ayrıca <b>Mercedes-Benz Travego</b> ve <b>Neoplan Cityliner</b> araçlar yer alıyor.</p>`;
  const sek = $('.vt-sekmeler', kap);
  sek.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i;
    $$('button', sek).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    $$('.vt-kare', kap).forEach((f) => { const a = +f.dataset.i === i; f.classList.toggle('acik', a); a ? f.removeAttribute('aria-hidden') : f.setAttribute('aria-hidden', 'true'); });
  });
}

// ---------- kurumsal: tarih çizgisi dolumu ----------
const tarihHat = $('#tarih-hat');
addEventListener('scroll', () => {
  const r = tarihHat.getBoundingClientRect();
  const o = telefon ? sinir((innerHeight * 0.7 - r.top) / r.height, 0, 1) : sinir((innerHeight * 0.85 - r.top) / (innerHeight * 0.5), 0, 1);
  tarihHat.style.setProperty('--dolu', (o * 100).toFixed(1) + '%');
}, { passive: true });

// telefonda WhatsApp düğmesi hat listesinin fiyat sütununu örtmesin
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((l) => l.forEach((x) => document.body.classList.toggle('wa-gizli', x.isIntersecting)), { threshold: 0 });
  io.observe($('#ag-panel'));
}

// ---------- başlat ----------
vitrinKur($('#vitrin'));
boyutla();
yukYaz('Harita hazırlanıyor', 0.15);
haritaVerisi().then((veri) => {
  H = veri;
  const guncelleyiciler = $$('[data-arama]').map(aramaKur);
  guncelleyiciler[0]();
  harita = haritaSahnesi({ renderer, H, telefon });
  harita.boyutla();
  hudKur();
  olc();
  requestAnimationFrame(kare);
  yukYaz('Otobüs hazırlanıyor', 0.5);
  harita.hazir.then(() => { yukYaz('Hazır', 1); yuk.classList.add('bitti'); });
  agKur({ svg: $('#ag-svg'), sekmeler: $('#ag-sekmeler'), panel: $('#ag-panel'), H, bilet: (k, v) => biletAdresi(k, v) });
  // kabin: otobüs hazır olunca boşta yüklenir (ya da kullanıcı yolun yarısına gelince)
  kabin = kabinSahnesi({ renderer, ilerle: (o) => { $('#kb-cubuk').style.width = Math.round(o * 100) + '%'; } });
  kabin.boyutla();
  kabinUI = kabinArayuz();
  const kabinYukle = () => kabin.yukle().then(({ koltuklar }) => { kabinUI.planKur(koltuklar); $('#kb-yukleniyor').classList.add('bitti'); })
    .catch((e) => { console.error(e); $('#kb-yukleniyor span').textContent = 'Kabin yüklenemedi'; });
  const bosta = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 1500 }) : setTimeout(ok, 600)));
  harita.hazir.then(bosta).then(kabinYukle);
}).catch((e) => { console.error(e); yukYaz('Harita yüklenemedi', 0); });
