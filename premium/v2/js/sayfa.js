// Özkaymak v2 «Gündüz / Stüdyo»: sayfa düzeni, arama, kaydırma, filo şeridi, hat haritası.
import { ustAltKur } from '../../js/ortak.js';
ustAltKur({ anaSayfa: true });   // ortak üst menü, alt bilgi, WhatsApp, çerez bandı, «Tanıtım demosu» ibaresi

// Bilet akışı: depoda kök/satis/seferler.html; bu sayfa kök/premium/v2/ altında yayınlanır.
const BILET_ADRESI = '../../satis/seferler.html';
const VERI = '../veri/harita.json';

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sinirla = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sade = (x) => String(x || '').replace(/\s*\(.*\)\s*$/, '');   // «İstanbul (Esenler)» → «İstanbul»
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isoGun = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

function biletAdresi({ nereden, nereye, tarih } = {}) {
  const q = new URLSearchParams();
  if (nereden) q.set('nereden', sade(nereden));
  if (nereye) q.set('nereye', sade(nereye));
  if (nereden || nereye) q.set('tarih', tarih || isoGun(new Date(Date.now() + 864e5)));
  return BILET_ADRESI + (q.toString() ? '?' + q : '');
}

// ---------- Üst çubuk ----------
const ust = $('#ust');
const ustDoldur = () => ust.classList.toggle('dolu', scrollY > 40);
addEventListener('scroll', ustDoldur, { passive: true }); ustDoldur();

// ---------- Arama kutuları (hat verisinden) ----------
const veriSoz = fetch(VERI).then((r) => r.json());
const aramalar = [];
function aramaKur(H, on) {
  const sn = $(`#${on}-nereden`), sy = $(`#${on}-nereye`), st = $(`#${on}-tarih`);
  const kalkis = Object.keys(H.hat).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : a.localeCompare(b, 'tr')));
  sn.innerHTML = kalkis.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
  sn.value = 'Konya';
  const varisDoldur = (istenen) => {
    const l = (H.hat[sn.value] || []).map((h) => h.v).sort((a, b) => a.localeCompare(b, 'tr'));
    sy.innerHTML = l.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
    sy.value = l.includes(istenen) ? istenen : (l.includes('Ankara') ? 'Ankara' : l[0]);
  };
  varisDoldur('Ankara');
  st.value = isoGun(new Date(Date.now() + 864e5)); st.min = isoGun(new Date());
  const adres = () => biletAdresi({ nereden: sn.value, nereye: sy.value, tarih: st.value });
  sn.addEventListener('change', () => { varisDoldur(sy.value); baglantilar(); });
  sy.addEventListener('change', baglantilar);
  st.addEventListener('change', baglantilar);
  $(`#${on}-degistir`).addEventListener('click', () => {
    const a = sn.value, b = sy.value;
    if (H.hat[b]) { sn.value = b; varisDoldur(a); }
    baglantilar();
  });
  sn.closest('form').addEventListener('submit', (e) => { e.preventDefault(); location.href = adres(); });
  aramalar.push(adres);
}
// sayfadaki «Bilet al» bağlantıları açılış aramasındaki seçimi taşır (üst çubuktaki #bilet bölüme gider)
function baglantilar() {
  const a = aramalar[0] ? aramalar[0]() : biletAdresi();
  for (const el of $$('.sahne-yazi .bilet-baglanti')) el.href = a;
}
veriSoz.then((H) => { aramaKur(H, 'a'); aramaKur(H, 'b'); baglantilar(); haritaKur(H); }).catch((e) => console.warn('Hat verisi okunamadı', e));

// ---------- 3D stüdyo (ilk boyamadan sonra yüklenir) ----------
const tuval = $('#tuval'), tuvalKap = $('#tuval-kap'), yolculuk = $('#yolculuk'), giris = $('#giris');
const flas = $('#flas'), sahneYazilari = $$('.sahne-yazi'), bolumler = $('#bolumler'), kaydirIpucu = $('#kaydir'), studyoNot = $('#studyo-not');
let sahne = null;
const yuk = { dis: 0, kabin: 0 };
function ilerleme(ne, o) {
  yuk[ne] = o;
  const top = yuk.dis * 0.25 + yuk.kabin * 0.75;
  $('#y-cubuk').style.width = Math.round(top * 100) + '%';
  $('#y-yazi').textContent = yuk.dis < 1 ? 'Stüdyo hazırlanıyor' : 'Kabin hazırlanıyor';
  if (yuk.kabin >= 1) $('#yukleniyor').classList.add('bitti');
}
// WebGL yoksa ya da sahne kurulamazsa: stüdyo fonunda otobüs fotoğrafı (yedek görsel)
function yedekGorsel(e) {
  console.warn('3D sahne kurulamadı, yedek görsel gösteriliyor', e);
  if (tuvalKap.classList.contains('yedek')) return;
  tuvalKap.classList.add('yedek');
  const img = new Image(); img.src = '../img/filo-tourismo-yan.jpg'; img.alt = ''; img.className = 'yedek-gorsel'; img.decoding = 'async';
  tuvalKap.appendChild(img);
  $('#yukleniyor').classList.add('bitti');
}
function webglVar() { try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; } }
function sahneBaslat() {
  if (!webglVar()) { yedekGorsel('WebGL yok'); return; }
  import('./studyo.js').then(({ studyoKur }) => {
    try { sahne = studyoKur({ tuval, ilerleme }); } catch (e) { yedekGorsel(e); return; }
    sahne.ilkKare.then(() => tuval.classList.add('hazir'));
    sahne.hazir.dis.catch((e) => yedekGorsel(e));
    sahne.hazir.kabin.catch((e) => { console.error(e); $('#y-yazi').textContent = 'Kabin yüklenemedi'; });
    kaydirma();
  }).catch((e) => yedekGorsel(e));
}
requestAnimationFrame(() => setTimeout(sahneBaslat, 0));

function kaydirma() {
  const r = yolculuk.getBoundingClientRect();
  const boy = r.height - innerHeight;
  const p = sinirla(-r.top / boy, 0, 1);
  if (sahne) sahne.ilerleme = p;
  document.body.classList.toggle('acilista', p < 0.06);
  // kapı eşiğinde beyaz parlama
  flas.style.opacity = sinirla(1.3 - Math.abs(p - 0.648) / 0.026, 0, 1).toFixed(3);
  // giriş yazısı ve arama ilk %7'de kaybolur
  const g = sinirla(1 - p / 0.07, 0, 1);
  giris.style.opacity = g; giris.style.transform = `translateY(${((1 - g) * -36).toFixed(1)}px)`;
  giris.style.visibility = g <= 0 ? 'hidden' : 'visible';
  kaydirIpucu.style.opacity = studyoNot.style.opacity = g;
  for (const el of sahneYazilari) {
    const a = +el.dataset.bas, b = +el.dataset.son, m = 0.04;
    const v = Math.min(sinirla((p - a) / m, 0, 1), sinirla((b - p) / m, 0, 1));
    el.style.opacity = v; el.style.transform = `translateY(${((1 - v) * 24).toFixed(1)}px)`;
    el.style.pointerEvents = v > 0.6 ? 'auto' : 'none';
  }
  bolumler.classList.toggle('gorunur', p > 0.04 && p < 0.995);
  bolumler.classList.toggle('ic', p > 0.66);
  for (const li of bolumler.children) li.classList.toggle('aktif', p >= +li.dataset.bas && p < +li.dataset.son);
  // tuval: sonraki bölüm üstüne binerken söner; görünmüyorsa çizim durur
  const sonraki = $('#icerde').getBoundingClientRect();
  tuvalKap.style.opacity = sinirla(sonraki.top / innerHeight, 0, 1).toFixed(3);
  if (sahne) sahne.calis(sonraki.top > 0);
}
addEventListener('scroll', kaydirma, { passive: true });
addEventListener('resize', kaydirma);
kaydirma();

// ---------- Geniş fotoğraf: yumuşak paralaks ----------
const genis = $('#genis-foto img');
function paralaks() {
  if (azHareket || !genis) return;
  const r = genis.parentElement.getBoundingClientRect();
  if (r.bottom < 0 || r.top > innerHeight) return;
  const o = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height);
  genis.style.transform = `translate3d(0, ${(-8 + o * 16).toFixed(2)}%, 0)`;
}
addEventListener('scroll', paralaks, { passive: true }); paralaks();

// ---------- Filo: geniş ekranda sabitlenip yatay kayan şerit ----------
const filo = $('#filo'), filoRay = $('#filo-ray'), filoSerit = $('#filo-serit'), filoCubuk = $('#filo-cubuk');
let filoPin = false, filoMesafe = 0;
function filoBoyut() {
  filoPin = innerWidth >= 900 && innerHeight >= 600 && !azHareket;
  filo.classList.toggle('serbest', !filoPin);
  if (!filoPin) { filo.style.height = ''; filoRay.style.transform = ''; return; }
  filoMesafe = Math.max(0, filoRay.scrollWidth - filoSerit.clientWidth);
  filo.style.height = `${innerHeight + filoMesafe}px`;
  filoKaydir();
}
function filoKaydir() {
  if (!filoPin) return;
  const r = filo.getBoundingClientRect();
  const o = sinirla(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
  filoRay.style.transform = `translate3d(${(-o * filoMesafe).toFixed(1)}px, 0, 0)`;
  filoCubuk.style.transform = `scaleX(${o.toFixed(4)})`;
}
addEventListener('scroll', filoKaydir, { passive: true });
addEventListener('resize', filoBoyut);
filoBoyut();
$$('#filo-ray img').forEach((i) => i.addEventListener('load', filoBoyut, { once: true }));
document.fonts?.ready.then(filoBoyut);

// ---------- Hat haritası ----------
const NS = 'http://www.w3.org/2000/svg';
const sv = (ad, at = {}) => { const e = document.createElementNS(NS, ad); for (const k in at) e.setAttribute(k, at[k]); return e; };
const ETIKET = ['Konya', 'Ankara', 'İstanbul (Esenler)', 'İzmir', 'Antalya', 'Adana', 'Kayseri', 'Bursa'];
function haritaKur(H) {
  const svg = $('#harita'), sekmeler = $('#kalkislar'), panel = $('#hat-panel');
  svg.setAttribute('viewBox', `-10 -10 ${H.w + 20} ${H.h + 20}`);
  const ulke = sv('g'); for (const d of H.yol) ulke.appendChild(sv('path', { d, class: 'ulke' }));
  const hatK = sv('g'), noktaK = sv('g'), adK = sv('g');
  svg.append(ulke, hatK, noktaK, adK);
  const egri = (a, b) => {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
    const L = Math.hypot(dx, dy) || 1, k = Math.min(70, L * 0.24);
    return `M${a.x},${a.y} Q${mx - dy / L * k},${my + dx / L * k} ${b.x},${b.y}`;
  };
  const noktalar = {};
  for (const [ad, s] of Object.entries(H.sehir)) {
    const c = sv('circle', { cx: s.x, cy: s.y, r: H.hat[ad] ? 3.6 : 2.4, class: 'nokta' + (H.hat[ad] ? ' kalkis' : '') });
    const t = sv('title'); t.textContent = ad; c.appendChild(t);
    if (H.hat[ad]) c.addEventListener('click', () => sec(ad));
    noktaK.appendChild(c); noktalar[ad] = c;
  }
  for (const ad of ETIKET) {
    const s = H.sehir[ad]; if (!s) continue;
    const t = sv('text', { x: s.x + 9, y: s.y - 8, class: 'sehir-ad' }); t.textContent = sade(ad); adK.appendChild(t);
  }
  const kalkislar = Object.keys(H.hat).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : H.hat[b].length - H.hat[a].length));
  sekmeler.innerHTML = kalkislar.map((k) => `<button type="button" role="tab" data-k="${esc(k)}" aria-selected="false">${esc(k)}</button>`).join('');
  sekmeler.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sec(b.dataset.k); });

  function sec(k) {
    for (const b of sekmeler.children) b.setAttribute('aria-selected', String(b.dataset.k === k));
    const aktif = sekmeler.querySelector(`[data-k="${CSS.escape(k)}"]`);
    if (aktif) sekmeler.scrollTo({ left: aktif.offsetLeft - (sekmeler.clientWidth - aktif.offsetWidth) / 2, behavior: azHareket ? 'auto' : 'smooth' });
    hatK.innerHTML = '';
    for (const n of Object.values(noktalar)) n.classList.remove('var');
    const a = H.sehir[k], l = H.hat[k] || [];
    const yollar = {};
    l.forEach((h, i) => {
      const b = H.sehir[h.v]; if (!b || !a) return;
      const p = sv('path', { d: egri(a, b), class: 'hat' });
      hatK.appendChild(p); yollar[h.v] = p;
      noktalar[h.v]?.classList.add('var');
      if (!azHareket && p.animate) {
        const L = p.getTotalLength();
        p.animate([{ strokeDasharray: `0 ${L}` }, { strokeDasharray: `${L} 0` }], { duration: 1100, delay: i * 14, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
      }
    });
    if (a) { hatK.append(sv('circle', { cx: a.x, cy: a.y, r: 5, class: 'halka' }), sv('circle', { cx: a.x, cy: a.y, r: 5.5, class: 'merkez' })); }
    const buyuk = (v) => (ETIKET.includes(v) || /^(Mersin|Alanya|Afyon|Karaman|Nevşehir|Kütahya|Isparta|Aksaray|Eskişehir|Denizli|Gaziantep)/.test(v) ? 1 : 0);
    const enCok = [...l].sort((x, y) => buyuk(y.v) - buyuk(x.v) || y.s - x.s || x.v.localeCompare(y.v, 'tr')).slice(0, 6);
    panel.innerHTML = `
      <p class="dev"><b>${l.length}</b><span>şehir</span></p>
      <h3>${esc(k)} çıkışlı</h3>
      <p class="tarih-not">02.12.2026 seferlerine göre.</p>
      <ul class="varislar">${enCok.map((h) => `<li><a href="${esc(biletAdresi({ nereden: k, nereye: h.v }))}" data-v="${esc(h.v)}"><span>${esc(h.v)}</span><span>Bilet ara →</span></a></li>`).join('')}</ul>
      <a class="ok-bag" href="../hatlar.html">Tüm hatlar</a>`;
    panel.querySelectorAll('a[data-v]').forEach((x) => {
      const yol = yollar[x.dataset.v];
      x.addEventListener('mouseenter', () => yol?.classList.add('vurgu'));
      x.addEventListener('mouseleave', () => yol?.classList.remove('vurgu'));
    });
  }
  sec(H.hat.Konya ? 'Konya' : kalkislar[0]);
}

// ---------- Görünme ----------
if (!('IntersectionObserver' in window) || azHareket) $$('.gorun').forEach((x) => x.classList.add('acik'));
