// Özkaymak premium: tüm sayfalara ortak üst menü, alt bilgi, WhatsApp düğmesi, çerez bandı ve demo ibaresi.
//
// NASIL ÇAĞRILIR
//   Ek sayfa (kök klasörde):   <link rel="stylesheet" href="css/stil.css"><link rel="stylesheet" href="css/sayfalar.css">
//                              <body class="ek-sayfa" data-sayfa="yardim"> ... <script type="module">import { ustAltKur } from './js/ortak.js'; ustAltKur();</script>
//   Hat sayfası (hat/ içinde): aynı, yollar ../ ile: import { ustAltKur } from '../js/ortak.js'
//   Ana sayfa (index.html):    css/sayfalar.css eklenir, sayfa.js'in başında:
//                                import { ustAltKur } from './ortak.js';
//                                ustAltKur({ anaSayfa: true });   // sayfa.js'teki $('#ust') ve .bilet-baglanti çağrılarından ÖNCE
//                              Bu çağrı var olan <header class="ust"> ve <footer class="alt"> öğelerini ortaklarıyla değiştirir
//                              (id="ust" ve .bilet-baglanti sınıfı korunur; menüdeki Kabin/Hatlar/Filo/Kurumsal #bölüm bağlantısı olur).
//                              Ana sayfadaki .demo-ibare varsa ikinci kez eklenmez.
//
// Bütün bağlantılar bu dosyanın yerinden (import.meta.url) hesaplanır; sayfa hangi klasörde olursa olsun doğru çalışır.
// Bilet akışı: depoda kök/satis/seferler.html; bu site kök/premium/ altında yayınlanır.

export const KOK = new URL('../', import.meta.url);
export const adres = (yol) => new URL(yol, KOK).href;
const BILET = new URL('../satis/seferler.html', KOK);

export const $ = (s, k = document) => k.querySelector(s);
export const $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const sade = (x) => String(x || '').replace(/\s*\(.*\)\s*$/, '');

export function isoGun(d) { return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
export function yarin() { return isoGun(new Date(Date.now() + 864e5)); }

/** Bilet akışı adresi. Şehir adları parantezsiz gider («İstanbul (Esenler)» → «İstanbul»). Tarih verilmezse yarın. */
export function biletAdresi({ nereden, nereye, tarih } = {}) {
  const u = new URL(BILET);
  if (nereden) u.searchParams.set('nereden', sade(nereden));
  if (nereye) u.searchParams.set('nereye', sade(nereye));
  if (nereden || nereye) u.searchParams.set('tarih', tarih || yarin());
  return u.href;
}

/** data-nereden / data-nereye taşıyan bağlantıların adresini yarının tarihiyle günceller. */
export function biletBaglantilari(kok = document) {
  for (const a of $$('a[data-nereden]', kok)) a.href = biletAdresi({ nereden: a.dataset.nereden, nereye: a.dataset.nereye });
}

export const depo = {
  al(k, v = null) { try { const x = localStorage.getItem(k); return x === null ? v : JSON.parse(x); } catch { return v; } },
  yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  sil(k) { try { localStorage.removeItem(k); } catch { /* yok */ } },
};

export const ILETISIM = {
  cagri: '444 42 06', cagriTel: 'tel:4444206',
  wa1: '0549 620 06 42', wa1Bag: 'https://wa.me/905496200642',
  wa2: '0549 741 66 25', wa2Bag: 'https://wa.me/905497416625',
  eposta: 'seyahat@ozkaymak.com.tr',
  merkez: 'Konya Şehirlerarası Otobüs Terminali No: 23-24, Selçuklu / Konya',
  play: 'https://play.google.com/store/apps/details?id=com.ors.ozkaymak&gl=TR',
};

export const IKON = {
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.9 2c0 1.2.9 2.4 1 2.5.1.2 1.7 2.7 4.2 3.7 1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.6-.3Z"/></svg>',
  uye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#7f9cff" d="M4 2.6v18.8c0 .5.5.8 1 .6l10.6-10-10.6-10c-.5-.2-1 .1-1 .6Z"/><path fill="#fff" d="m15.6 12 3.4 3.2 2.3-1.3c.9-.5.9-1.4 0-1.9L19 10.8 15.6 12Z"/><path fill="#d92226" d="M5 22 15.6 12l3.4 3.2L6.4 22.3c-.5.3-1 .2-1.4-.3Z"/><path fill="#c9d5ff" d="M5 2 15.6 12 19 10.8 6.4 1.7C6 1.4 5.4 1.5 5 2Z"/></svg>',
  otobus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M3 11h18M7 17v2M17 17v2M7.5 14h.01M16.5 14h.01M8 4v7"/></svg>',
  ara: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  konum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  yol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 18-8-8 18-2-8-8-2Z"/></svg>',
};

// ---------- Üst menü ----------
const MENU = [
  { ad: 'Kabin', ana: '#icerde', yol: 'index.html#icerde' },
  { ad: 'Hatlar', ana: '#hatlar', yol: 'index.html#hatlar' },
  { ad: 'Filo', ana: '#filo', yol: 'index.html#filo' },
  { ad: 'Kurumsal', ana: '#kurumsal', yol: 'index.html#kurumsal' },
  null,
  { ad: 'Bilet sorgula', yol: 'bilet-sorgula.html', s: 'bilet-sorgula' },
  { ad: 'Otobüsüm nerede', yol: 'otobusum-nerede.html', s: 'otobusum-nerede' },
  { ad: 'Yardım', yol: 'yardim.html', s: 'yardim' },
];
const MOBIL_EK = [
  { ad: 'Tüm hatlar', yol: 'hatlar.html', s: 'hatlar' },
  { ad: 'Kampanyalar', yol: 'kampanyalar.html', s: 'kampanyalar' },
  { ad: 'Şubeler', yol: 'subeler.html', s: 'subeler' },
  { ad: 'Üyelik', yol: 'uyelik.html', s: 'uyelik' },
];

function ustHtml(anaSayfa, aktif) {
  const bag = (m) => (anaSayfa && m.ana ? m.ana : adres(m.yol));
  const cur = (m) => (m.s && m.s === aktif ? ' aria-current="page"' : '');
  const menu = MENU.map((m) => (m ? `<a href="${bag(m)}"${cur(m)}>${m.ad}</a>` : '<span class="ayrac" aria-hidden="true"></span>')).join('');
  const mobil = [...MENU.filter(Boolean), ...MOBIL_EK].map((m) => `<a href="${bag(m)}"${cur(m)}>${m.ad}</a>`).join('');
  return `
  <a class="logo" href="${anaSayfa ? '#yolculuk' : adres('index.html')}" aria-label="Özkaymak ana sayfa"><img src="${adres('img/ozkaymak_logo.png')}" alt="Özkaymak" width="135" height="27"></a>
  <nav class="menu" aria-label="Ana menü">${menu}</nav>
  <div class="ust-sag">
    <a class="uye-bag" href="${adres('uyelik.html')}" aria-label="Üyelik ve +PARA"${aktif === 'uyelik' ? ' aria-current="page"' : ''}>${IKON.uye}</a>
    <a class="dugme dugme-kucuk bilet-baglanti" href="${anaSayfa ? '#bilet' : biletAdresi()}">Bilet al</a>
    <button type="button" class="menu-dugme" aria-label="Menüyü aç" aria-expanded="false" aria-controls="mobil-menu"><span></span></button>
  </div>
  <div class="mobil-menu" id="mobil-menu" aria-hidden="true">
    <nav aria-label="Mobil menü">${mobil}</nav>
    <div class="mm-alt">
      <a href="${ILETISIM.cagriTel}">Çağrı merkezi · <b>${ILETISIM.cagri}</b></a>
      <a href="${ILETISIM.wa1Bag}" target="_blank" rel="noopener">WhatsApp · ${ILETISIM.wa1}</a>
    </div>
  </div>`;
}

function altHtml(anaSayfa) {
  const a = (yol) => adres(yol);
  return `
  <div class="alt-cta">
    <h2>Yolculuğun burada<br><em>başlıyor.</em></h2>
    <div class="dugmeler">
      <a class="dugme bilet-baglanti" href="${anaSayfa ? '#bilet' : biletAdresi()}">Bilet al</a>
      <a class="dugme ikincil" href="${a('bilet-sorgula.html')}">Biletimi bul</a>
    </div>
  </div>
  <div class="alt-izgara">
    <div>
      <img src="${a('img/ozkaymak_logo.png')}" alt="Özkaymak" width="135" height="27" loading="lazy">
      <p>1960'tan beri Konya'dan Türkiye'nin dört bir yanına.</p>
      <a class="magaza" href="${ILETISIM.play}" target="_blank" rel="noopener" aria-label="Özkaymak uygulaması, Google Play">${IKON.play}<span><small>Uygulamayı indir</small>Google Play</span></a>
    </div>
    <div>
      <h4>Yolculuk</h4>
      <ul>
        <li><a href="${a('hatlar.html')}">Tüm hatlar</a></li>
        <li><a href="${a('bilet-sorgula.html')}">Bilet sorgula</a></li>
        <li><a href="${a('otobusum-nerede.html')}">Otobüsüm nerede</a></li>
        <li><a href="${a('kampanyalar.html')}">Kampanyalar ve +PARA</a></li>
        <li><a href="${a('subeler.html')}">Şubeler ve terminaller</a></li>
      </ul>
    </div>
    <div>
      <h4>Yardım</h4>
      <ul>
        <li><a href="${a('yardim.html')}">Sık sorulanlar</a></li>
        <li><a href="${a('yardim.html#iptal')}">İptal, iade, açığa alma</a></li>
        <li><a href="${a('yardim.html#bagaj')}">Bagaj</a></li>
        <li><a href="${a('yardim.html#yolcu-haklari')}">Yolcu hakları</a></li>
        <li><a href="${a('uyelik.html')}">Üyelik</a></li>
      </ul>
    </div>
    <div>
      <h4>İletişim</h4>
      <ul>
        <li class="iletisim-satir"><b>Çağrı merkezi</b><a class="buyuk-tel" href="${ILETISIM.cagriTel}">${ILETISIM.cagri}</a></li>
        <li class="iletisim-satir"><b>WhatsApp</b><a href="${ILETISIM.wa1Bag}" target="_blank" rel="noopener">${ILETISIM.wa1}</a> · <a href="${ILETISIM.wa2Bag}" target="_blank" rel="noopener">${ILETISIM.wa2}</a></li>
        <li class="iletisim-satir"><b>E-posta</b><a href="mailto:${ILETISIM.eposta}">${ILETISIM.eposta}</a></li>
        <li class="iletisim-satir"><b>Merkez</b>${ILETISIM.merkez}</li>
      </ul>
    </div>
  </div>
  <div class="alt-taban">
    <span>Özkaymak · Tanıtım çalışması</span>
    <nav aria-label="Yasal">
      <a href="${a('kvkk.html')}">KVKK</a>
      <a href="${a('cerez.html')}">Çerez politikası</a>
      <button type="button" data-cerez-ac>Çerez tercihleri</button>
      <a href="${a('kaynaklar.html')}">Kaynaklar</a>
    </nav>
  </div>`;
}

// ---------- Çerez bandı ----------
const CEREZ_ANAHTAR = 'ozk-cerez';
function cerezKur() {
  const band = document.createElement('div');
  band.className = 'cerez-band';
  band.setAttribute('role', 'dialog');
  band.setAttribute('aria-label', 'Çerez tercihi');
  band.innerHTML = `
    <p><b>Çerez tercihin</b>Site, çalışması için zorunlu çerezleri kullanır. Ayrıntı: <a href="${adres('cerez.html')}">Çerez politikası</a>.</p>
    <div class="dugmeler">
      <button type="button" class="dugme ikincil" data-c="zorunlu">Yalnız zorunlu</button>
      <button type="button" class="dugme" data-c="hepsi">Kabul et</button>
    </div>`;
  document.body.appendChild(band);
  const kapat = () => {
    band.classList.remove('gorunur');
    document.body.classList.remove('cerez-acik');
    setTimeout(() => { band.hidden = true; }, 600);
  };
  const ac = () => {
    band.hidden = false;
    requestAnimationFrame(() => {
      band.classList.add('gorunur');
      document.body.style.setProperty('--cerez-boy', band.offsetHeight + 46 + 'px');
      document.body.classList.add('cerez-acik');
    });
  };
  band.addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    depo.yaz(CEREZ_ANAHTAR, { secim: b.dataset.c, tarih: new Date().toISOString() });
    kapat();
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-cerez-ac]')) ac(); });
  band.hidden = true;
  if (!depo.al(CEREZ_ANAHTAR)) setTimeout(ac, 900);
}

// ---------- Görünme animasyonu ----------
export function gozle(kok = document) {
  const el = $$('.gorun:not(.acik)', kok);
  if (!('IntersectionObserver' in window)) { el.forEach((x) => x.classList.add('acik')); return; }
  const g = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('acik'); g.unobserve(x.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  el.forEach((x) => g.observe(x));
}

export function bildir(metin) {
  let b = $('.bildirim');
  if (!b) { b = document.createElement('div'); b.className = 'bildirim'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
  b.textContent = metin; b.classList.add('gorunur');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('gorunur'), 2600);
}

/** Tek giriş noktası. anaSayfa: true ise menü bölüm bağlantıları (#icerde vb.) olur ve var olan üst/alt öğeler değiştirilir. */
export function ustAltKur({ anaSayfa = false } = {}) {
  const aktif = document.body.dataset.sayfa || '';
  // üst menü
  let ust = $('header.ust');
  if (!ust) { ust = document.createElement('header'); document.body.prepend(ust); }
  ust.className = 'ust ust-ek'; ust.id = 'ust';
  ust.innerHTML = ustHtml(anaSayfa, aktif);
  const mBtn = $('.menu-dugme', ust), mMenu = $('.mobil-menu', ust);
  // üst çubuktaki backdrop-filter sabit konumlu çocukları hapseder; menü gövdeye taşınır
  $('#mobil-menu:not(header #mobil-menu)')?.remove();
  document.body.appendChild(mMenu);
  const menuAc = (acik) => {
    document.documentElement.classList.toggle('menu-acik', acik);
    mBtn.setAttribute('aria-expanded', String(acik)); mBtn.setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç');
    mMenu.setAttribute('aria-hidden', String(!acik));
  };
  mBtn.addEventListener('click', () => menuAc(!document.documentElement.classList.contains('menu-acik')));
  mMenu.addEventListener('click', (e) => { if (e.target.closest('a')) menuAc(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menuAc(false); });
  if (!anaSayfa) {
    const dol = () => ust.classList.toggle('dolu', scrollY > 10);
    addEventListener('scroll', dol, { passive: true }); dol();
  }
  // alt bilgi
  let alt = $('footer.alt');
  if (!alt) { alt = document.createElement('footer'); document.body.appendChild(alt); }
  alt.className = 'alt alt-ek';
  alt.innerHTML = altHtml(anaSayfa);
  // WhatsApp
  if (!$('.wa-dugme')) {
    const wa = document.createElement('a');
    wa.className = 'wa-dugme'; wa.href = ILETISIM.wa1Bag; wa.target = '_blank'; wa.rel = 'noopener';
    wa.setAttribute('aria-label', "WhatsApp'tan yaz: " + ILETISIM.wa1);
    wa.innerHTML = `${IKON.wa}<span>WhatsApp'tan yaz</span>`;
    document.body.appendChild(wa);
  }
  // demo ibaresi
  $$('.demo-ibare').forEach((x) => x.remove());
  {
    const d = document.createElement('span');
    d.className = 'demo-ibare'; d.setAttribute('role', 'note');
    d.title = "Bu sayfa bir tanıtım demosudur; Özkaymak'ın resmi sitesi değildir.";
    d.innerHTML = "Tanıtım demosu<span class=\"uzun\"> · resmi site değildir</span>";
    const logo = $('.logo', ust);
    if (logo) logo.after(d); else ust.prepend(d);
  }
  cerezKur();
  biletBaglantilari();
  gozle();
}

// ---------- Türkiye haritası (veri/harita.json ile aynı izdüşüm: _uretim/harita_uret.py) ----------
const LON0 = 25.6, LON1 = 44.9, LAT1 = 42.2, CS = Math.cos(39 * Math.PI / 180), OLC = 1000 / ((LON1 - LON0) * CS);
export function izdusum(lon, lat) { return { x: (lon - LON0) * CS * OLC, y: (LAT1 - lat) * OLC }; }
const NS = 'http://www.w3.org/2000/svg';
export function svgEl(ad, at = {}) { const e = document.createElementNS(NS, ad); for (const k in at) e.setAttribute(k, at[k]); return e; }
let haritaSoz = null;
export function haritaVerisi() { return (haritaSoz ||= fetch(adres('veri/harita.json')).then((r) => r.json())); }
export function turkiyeCiz(svg, H, { pay = 10 } = {}) {
  svg.setAttribute('viewBox', `${-pay} ${-pay} ${H.w + pay * 2} ${H.h + pay * 2}`);
  svg.classList.add('tr-harita');
  const g = svgEl('g', { class: 'ulke-katman' });
  for (const d of H.yol) g.appendChild(svgEl('path', { d, class: 'ulke' }));
  svg.appendChild(g);
  return g;
}
/** Noktalardan yumuşak eğri (Catmull-Rom → Bezier). */
export function egriYol(p) {
  if (p.length < 2) return '';
  if (p.length === 2) {
    const [a, b] = p, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, k = Math.min(50, L * 0.18);
    return `M${a.x},${a.y} Q${mx - dy / L * k},${my + dx / L * k} ${b.x},${b.y}`;
  }
  let d = `M${p[0].x},${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
  }
  return d;
}
/** Durak adını haritadaki şehir anahtarına eşler («İST(ESENLER)» → «İstanbul (Esenler)»). */
export function durakNorm(s) {
  return String(s).toLocaleUpperCase('tr').replace(/^İST\s*\(/, 'İSTANBUL(').replace(/^K\.\s*/, '').replace(/BOZHÜYÜK/, 'BOZÜYÜK').replace(/[^A-ZÇĞİÖŞÜ0-9]/g, '');
}
export function sehirBul(H, ad) {
  if (H.sehir[ad]) return { ad, ...H.sehir[ad] };
  const n = durakNorm(ad);
  for (const [k, v] of Object.entries(H.sehir)) if (durakNorm(k) === n) return { ad: k, ...v };
  return null;
}
