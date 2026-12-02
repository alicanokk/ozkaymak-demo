// v5 «Kurumsal» ana sayfa: bilet kartı, hat ağı haritası, sayaçlar ve hafif paralaks.
// Veri: ../veri/harita.json ve ../veri/hatlar.json (Özkaymak sefer arama servisi, 02.12.2026 tek gün sorgusu).
import { ustAltKur, $, $$, esc, adres, biletAdresi, haritaVerisi, turkiyeCiz, svgEl, sade, isoGun, yarin, bildir, gozle, IKON, ILETISIM } from '../../js/ortak.js';

ustAltKur({ anaSayfa: true });   // ortak üst menü, alt bilgi, WhatsApp, çerez bandı, «Tanıtım demosu» ibaresi

const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- site içi bağlantılar (site-premium kökündeki sayfalar) ----------
for (const a of $$('[data-sayfa]')) a.href = adres(a.dataset.sayfa);

// ---------- üst çubuk: kahramanın üstünde saydam, sonra beyaz ----------
const ust = $('#ust');
const ustDurum = () => ust.classList.toggle('dolu', scrollY > 24);
addEventListener('scroll', ustDurum, { passive: true });
ustDurum();

// ---------- WhatsApp düğmesi bilet kartının üstüne binmesin ----------
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([g]) => document.body.classList.toggle('bilet-gorunur', g.isIntersecting), { threshold: 0 }).observe($('#bilet'));
}

// ---------- kanal bandı ----------
{
  const p = $('#k-play');
  p.href = ILETISIM.play;
  p.innerHTML = `${IKON.play}<span><small>Uygulamayı indir</small>Google Play</span>`;
  $('#k-wa').innerHTML = [[ILETISIM.wa1, ILETISIM.wa1Bag], [ILETISIM.wa2, ILETISIM.wa2Bag]]
    .map(([n, b]) => `<a href="${b}" target="_blank" rel="noopener" aria-label="WhatsApp: ${n}">${IKON.wa}${n}</a>`).join('');
  const t = $('#k-tel'); t.href = ILETISIM.cagriTel; t.textContent = ILETISIM.cagri;
}

// ---------- bilet kartı: sekmeler ----------
const sekmeler = $$('.sekmeler [role="tab"]');
function sekmeAc(b, odak = false) {
  for (const x of sekmeler) {
    const acik = x === b;
    x.setAttribute('aria-selected', String(acik));
    x.tabIndex = acik ? 0 : -1;
    $('#' + x.getAttribute('aria-controls')).hidden = !acik;
  }
  if (odak) b.focus();
}
sekmeler.forEach((b, i) => {
  b.addEventListener('click', () => sekmeAc(b));
  b.addEventListener('keydown', (e) => {
    const yon = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (yon) { e.preventDefault(); sekmeAc(sekmeler[(i + yon + sekmeler.length) % sekmeler.length], true); }
  });
});

// ---------- bilet kartı: bilet al ----------
const fNereden = $('#b-nereden'), fNereye = $('#b-nereye'), fTarih = $('#b-tarih');
fTarih.min = isoGun(new Date());
fTarih.value = yarin();
let H = null;
const trSira = (a, b) => a.localeCompare(b, 'tr');

function nereyeDoldur(secili) {
  const l = (H.hat[fNereden.value] || []).map((h) => h.v).sort(trSira);
  fNereye.innerHTML = l.map((v) => `<option${v === secili ? ' selected' : ''}>${esc(v)}</option>`).join('');
  if (!l.includes(secili)) fNereye.value = l.includes('Ankara') ? 'Ankara' : l[0];
}
function kalkisBul(ad) {
  if (H.hat[ad]) return ad;
  return Object.keys(H.hat).find((k) => sade(k) === sade(ad)) || null;
}
$('#p-bilet').addEventListener('submit', (e) => {
  e.preventDefault();
  location.href = biletAdresi({ nereden: fNereden.value, nereye: fNereye.value, tarih: fTarih.value || yarin() });
});
$('#b-degistir').addEventListener('click', () => {
  if (!H) return;
  const eski = fNereden.value, yeni = kalkisBul(fNereye.value);
  if (!yeni) { bildir(`${fNereye.value} çıkışlı sefer bulunamadı.`); return; }
  fNereden.value = yeni;
  const varis = (H.hat[yeni] || []).find((h) => sade(h.v) === sade(eski));
  nereyeDoldur(varis ? varis.v : '');
});
fNereden.addEventListener('change', () => nereyeDoldur(fNereye.value));

// ---------- bilet kartı: otobüsüm nerede ----------
const fPnr = $('#k-pnr');
fPnr.addEventListener('input', () => { fPnr.value = fPnr.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
$('#p-takip').addEventListener('submit', (e) => {
  e.preventDefault();
  const not = $('#k-not'), p = fPnr.value.trim();
  if (p.length < 5) {
    not.textContent = 'PNR numarası en az 5 karakter olmalı.'; not.classList.add('hata'); fPnr.focus(); return;
  }
  const u = new URL(adres('otobusum-nerede.html')); u.searchParams.set('pnr', p);
  location.href = u.href;
});

// ---------- sayaçlar ----------
function sayacKur() {
  const say = $$('.guven [data-say]');
  if (azalt || !('IntersectionObserver' in window)) return;
  const g = new IntersectionObserver((l) => l.forEach((x) => {
    if (!x.isIntersecting) return;
    g.unobserve(x.target);
    const el = x.target, hedef = +el.dataset.say, ek = el.dataset.ek || '', bas = hedef > 1000 ? hedef - 60 : 0, t0 = performance.now(), sure = 900;
    (function kare(t) {
      const p = Math.min(1, (t - t0) / sure), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(bas + (hedef - bas) * e) + (p === 1 ? ek : '');
      if (p < 1) requestAnimationFrame(kare);
    })(t0);
  }), { threshold: .6 });
  say.forEach((x) => g.observe(x));
}
sayacKur();

// ---------- hat ağı haritası ----------
const ANA = ['Konya', 'Ankara', 'İstanbul (Esenler)', 'İzmir', 'Antalya', 'Adana', 'Mersin', 'Bursa', 'Kayseri', 'Alanya'];
const svg = $('#ag-svg'), panel = $('#ag-panel'), kalkisKap = $('#ag-kalkis');
let slug = new Map(), noktalar = {}, adlar = {}, hatKatman, halka, hatYol = [];

function egri(a, b) {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
  const L = Math.hypot(dx, dy) || 1, k = Math.min(48, L * 0.2);
  return `M${a.x},${a.y} Q${mx - dy / L * k},${my + dx / L * k} ${b.x},${b.y}`;
}
const hatSayfa = (k, v) => {
  const s = slug.get(sade(k) + '>' + sade(v));
  return s ? adres('hat/' + s + '.html') : biletAdresi({ nereden: k, nereye: v });
};

function haritaKur() {
  turkiyeCiz(svg, H);
  if (innerWidth < 700) svg.setAttribute('viewBox', '-10 40 760 400');   // telefonda hatların yoğun olduğu batı ve orta bölüm
  const iz = svgEl('g'); hatKatman = svgEl('g'); const nk = svgEl('g'), ak = svgEl('g');
  for (const [k, l] of Object.entries(H.hat)) for (const h of l) {
    const a = H.sehir[k], b = H.sehir[h.v]; if (a && b) iz.appendChild(svgEl('path', { d: egri(a, b), class: 'iz' }));
  }
  for (const [ad, s] of Object.entries(H.sehir)) {
    const kalkis = !!H.hat[ad];
    const c = svgEl('circle', { cx: s.x, cy: s.y, r: kalkis ? 4.6 : 2.4, class: 'nokta' + (kalkis ? ' kalkis' : '') });
    const t = svgEl('title'); t.textContent = ad; c.appendChild(t);
    if (kalkis) {
      c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); c.setAttribute('aria-label', `${ad} çıkışlı hatları göster`);
      c.addEventListener('click', () => sec(ad));
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sec(ad); } });
    }
    nk.appendChild(c); noktalar[ad] = c;
  }
  for (const ad of ANA) {
    const s = H.sehir[ad]; if (!s) continue;
    const sol = ad === 'İstanbul (Esenler)' || ad === 'İzmir' || ad === 'Bursa' || ad === 'Mersin', alt = ad === 'Mersin' || ad === 'Alanya';
    const t = svgEl('text', { x: s.x + (sol ? -9 : 9), y: s.y + (alt ? 20 : -8), class: 'ad', 'text-anchor': sol ? 'end' : 'start' });
    t.textContent = sade(ad); ak.appendChild(t); adlar[ad] = t;
  }
  halka = svgEl('circle', { r: 5, class: 'halka', cx: -50, cy: -50 });
  svg.append(iz, hatKatman, nk, halka, ak);

  const kalkislar = Object.keys(H.hat).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : H.hat[b].length - H.hat[a].length));
  kalkisKap.innerHTML = kalkislar.map((k) => `<button type="button" aria-pressed="false" data-k="${esc(k)}">${esc(k)}</button>`).join('');
  kalkisKap.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sec(b.dataset.k); });
  sec('Konya', true);
}

function sec(k, ilk = false) {
  for (const b of kalkisKap.children) b.setAttribute('aria-pressed', String(b.dataset.k === k));
  hatKatman.innerHTML = ''; hatYol = [];
  for (const [ad, n] of Object.entries(noktalar)) { n.classList.remove('var', 'secili'); }
  for (const t of Object.values(adlar)) t.classList.remove('secili');
  const a = H.sehir[k], l = H.hat[k] || [];
  noktalar[k].classList.add('secili'); adlar[k]?.classList.add('secili');
  halka.setAttribute('cx', a.x); halka.setAttribute('cy', a.y);
  l.forEach((h, i) => {
    const b = H.sehir[h.v]; if (!b) return;
    const p = svgEl('path', { d: egri(a, b), class: 'hat' });
    hatKatman.appendChild(p); hatYol.push({ p, v: h.v });
    noktalar[h.v]?.classList.add('var');
    if (!azalt && !ilk) {
      const L = p.getTotalLength();
      p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = `${L}`;
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 800, delay: Math.min(i * 14, 500), easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'forwards' })
        .finished.then(() => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; });
    }
  });
  const sirali = [...l].sort((x, y) => trSira(x.v, y.v));
  const GOSTER = innerWidth < 700 ? 12 : 18;
  panel.innerHTML = `
    <p class="etiket">Kalkış</p>
    <h3>${esc(k)}</h3>
    <p class="ag-ozet">Buradan kalkan seferlerle <b>${l.length} varış noktasına</b> gidebilirsin.</p>
    <ul class="varislar">${sirali.map((h, i) => `<li${i >= GOSTER ? ' class="fazla"' : ''}><a href="${hatSayfa(k, h.v)}" data-v="${esc(h.v)}">${esc(h.v)}</a></li>`).join('')}</ul>
    ${l.length > GOSTER ? `<button type="button" class="tumu">Tüm varışları göster (${l.length})</button>` : ''}`;
  panel.querySelector('.tumu')?.addEventListener('click', (e) => { panel.querySelector('.varislar').classList.add('acik'); e.currentTarget.remove(); });
  for (const x of $$('.varislar a', panel)) {
    const on = () => vurgula(x.dataset.v, true), off = () => vurgula(x.dataset.v, false);
    x.addEventListener('mouseenter', on); x.addEventListener('mouseleave', off);
    x.addEventListener('focus', on); x.addEventListener('blur', off);
  }
}
function vurgula(v, acik) {
  for (const h of hatYol) h.p.classList.toggle('vurgu', acik && h.v === v);
  const p = hatYol.find((h) => h.v === v)?.p; if (p && acik) hatKatman.appendChild(p);
}

Promise.all([haritaVerisi(), fetch(adres('veri/hatlar.json')).then((r) => r.json())]).then(([h, hatlar]) => {
  H = h;
  for (const x of hatlar.hatlar) slug.set(x.a + '>' + x.b, x.slug);
  // bilet kartı listeleri
  const kalkislar = Object.keys(H.hat).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : trSira(a, b)));
  fNereden.innerHTML = kalkislar.map((k) => `<option${k === 'Konya' ? ' selected' : ''}>${esc(k)}</option>`).join('');
  nereyeDoldur('Ankara');
  haritaKur();
}).catch((e) => { console.warn(e); panel.innerHTML = '<p class="ag-ozet">Hat haritası yüklenemedi. Sayfayı yenileyip yeniden dene.</p>'; });

// ---------- hafif paralaks ----------
if (!azalt) {
  const kImg = $('.k-gorsel img'), bant = $('.bant-ic'), bImg = $('.bant-ic img');
  let bekle = false;
  const ciz = () => {
    bekle = false;
    const y = scrollY;
    if (y < innerHeight * 1.5) kImg.style.transform = `translate3d(0, ${Math.max(0, Math.min(y * 0.2, kImg.offsetHeight - kImg.parentElement.offsetHeight)).toFixed(1)}px, 0)`;
    const r = bant.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height);   // -0.5 .. 0.5
      bImg.style.transform = `translate3d(0, ${(-7.5 + p * -14).toFixed(2)}%, 0)`;
    }
  };
  addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(ciz); } }, { passive: true });
  // açılış yakınlaşması bitince paralaks devralır
  kImg.addEventListener('animationend', () => { kImg.style.animation = 'none'; ciz(); }, { once: true });
  ciz();
}
gozle();
