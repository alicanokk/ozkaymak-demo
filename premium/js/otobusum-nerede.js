// Otobüsüm nerede (demo): canlı takip ÖRNEĞİ. Gerçek konum yok; otobüs simgesi güzergâh üzerinde temsilî ilerler.
// Güzergâh ve duraklar gerçek hat verisinden (veri/harita.json, 02.12.2026 sefer araması); saatler demo amaçlı hesaplanır.
import { ustAltKur, $, esc, haritaVerisi, turkiyeCiz, svgEl, egriYol, sehirBul } from './ortak.js';
ustAltKur();

const ORNEK = [['Konya', 'İzmir'], ['Antalya', 'Konya'], ['Konya', 'Adana'], ['Konya', 'Ankara'], ['Kayseri', 'Antalya'], ['Konya', 'Mersin']];
const svg = $('#t-harita');
const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
let H = null, katman = null, animId = 0, tamKutu = null;

function tohum(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
const saatYaz = (d) => d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

haritaVerisi().then((veri) => {
  H = veri;
  turkiyeCiz(svg, H);
  tamKutu = svg.getAttribute('viewBox').split(' ').map(Number);
  const defs = svgEl('defs');
  defs.innerHTML = '<linearGradient id="takipRenk" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#7f9cff"/></linearGradient>';
  svg.prepend(defs);
  const g = svgEl('g');
  for (const s of Object.values(H.sehir)) g.appendChild(svgEl('circle', { cx: s.x, cy: s.y, r: 2, fill: '#2f3b60' }));
  svg.appendChild(g);
  katman = svgEl('g'); svg.appendChild(katman);
  const q = new URLSearchParams(location.search).get('pnr');
  if (q) { $('#t-pnr').value = q.toUpperCase().slice(0, 10); goster(q.toUpperCase(), false); }
  else goster('ORNEK', true);
}).catch((e) => { console.warn(e); $('#t-bos').innerHTML = '<b>Harita yüklenemedi.</b>Sayfayı yenileyip tekrar dene.'; });

$('#t-pnr').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
$('#takip-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const p = $('#t-pnr').value.trim();
  if (p.length < 5) { $('#t-hata').textContent = 'PNR numarası en az 5 karakter olmalı.'; return; }
  $('#t-hata').textContent = '';
  if (H) goster(p, false);
  if (innerWidth < 1000) $('.takip-harita').scrollIntoView({ behavior: azalt ? 'auto' : 'smooth', block: 'start' });
});

function goster(pnr, ornekMi) {
  const r = tohum(pnr);
  const [a, b] = ORNEK[Math.floor(r() * ORNEK.length)];
  const hat = (H.hat[a] || []).find((h) => h.v === b);
  const adlar = hat ? hat.g : [a, b];
  // biniş-iniş arası duraklar, haritada olanlar
  let duraklar = adlar.map((x) => sehirBul(H, x)).filter(Boolean);
  const i0 = duraklar.findIndex((d) => d.ad === a), i1 = duraklar.findIndex((d) => d.ad === b);
  if (i0 >= 0 && i1 > i0) duraklar = duraklar.slice(i0, i1 + 1);
  duraklar = duraklar.filter((d, i, l) => i === 0 || d.ad !== l[i - 1].ad);
  if (duraklar.length < 2) duraklar = [sehirBul(H, a), sehirBul(H, b)];
  const hedefP = 0.3 + r() * 0.45;

  // çizim
  katman.innerHTML = '';
  const d = egriYol(duraklar);
  const rota = svgEl('path', { d, class: 'takip-rota' });
  const gecen = svgEl('path', { d, class: 'takip-gecen' });
  katman.append(rota, gecen);
  const L = rota.getTotalLength();
  gecen.style.strokeDasharray = `0 ${L}`;
  // durak konumlarının yol üzerindeki payı
  const ornek = Array.from({ length: 241 }, (_, i) => { const p = rota.getPointAtLength(L * i / 240); return { p, t: i / 240 }; });
  const pay = duraklar.map((s, i) => (i === 0 ? 0 : i === duraklar.length - 1 ? 1 : ornek.reduce((en, o) => (Math.hypot(o.p.x - s.x, o.p.y - s.y) < en.d ? { d: Math.hypot(o.p.x - s.x, o.p.y - s.y), t: o.t } : en), { d: 1e9, t: 0 }).t));
  const noktalar = duraklar.map((s, i) => {
    const c = svgEl('circle', { cx: s.x, cy: s.y, r: i === 0 || i === duraklar.length - 1 ? 6 : 4, class: 'takip-durak' });
    katman.appendChild(c); return c;
  });
  // ölçek
  const xs = duraklar.map((p) => p.x), ys = duraklar.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const kutu = svg.getBoundingClientRect(), oran = kutu.width / Math.max(kutu.height, 1) || 2;
  let w = Math.max(x1 - x0, 220) * 1.75, h = Math.max(y1 - y0, 140) * 2;
  if (w / h > oran) h = w / oran; else w = h * oran;
  w = Math.min(w, H.w + 20); h = Math.min(h, H.h + 20);
  const hedefKutu = [Math.max(-10, Math.min((x0 + x1) / 2 - w / 2, H.w + 10 - w)), Math.max(-10, Math.min((y0 + y1) / 2 - h / 2, H.h + 10 - h)), w, h];
  const olcek = w / 1000, birim = w / Math.max(svg.clientWidth - 40, 200);
  duraklar.forEach((s, i) => {
    const uc = i === 0 || i === duraklar.length - 1;
    if (!uc && duraklar.length > 7 && i % 2) return;
    const t = svgEl('text', { x: s.x + 8 * birim, y: s.y - 7 * birim, class: 'sehir-ad' + (uc ? '' : ' kucuk'), });
    t.style.fontSize = ((uc ? 14 : 11) * birim).toFixed(2) + 'px'; t.style.strokeWidth = (4 * birim).toFixed(2) + 'px';
    t.textContent = s.ad.replace(/ \(.*\)/, ''); katman.appendChild(t);
  });
  // otobüs
  const otobus = svgEl('g');
  const rr = Math.max(olcek, birim * .75);
  otobus.innerHTML = `<circle r="${16 * rr}" class="takip-otobus-halka"/><circle r="${10 * rr}" fill="#d92226" stroke="#fff" stroke-width="${2 * rr}"/>
    <g transform="scale(${0.55 * rr}) translate(-12 -12)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="5" width="14" height="12" rx="2.5"/><path d="M5 11h14M9 17v2M15 17v2"/></g>`;
  katman.appendChild(otobus);

  // saatler (demo): mesafe ≈ piksel × 1,66 km × 1,25 yol payı; 75 km/sa
  const km = L * 1.66 * 1.25, sureDk = km / 75 * 60;
  const kalkis = new Date(Date.now() - hedefP * sureDk * 6e4);
  const saat = (t) => new Date(kalkis.getTime() + t * sureDk * 6e4);

  // panel
  $('#t-bos').hidden = true; $('#t-dolu').hidden = false; $('#t-hiz').hidden = false;
  $('#t-etiket').textContent = ornekMi ? 'Örnek sefer' : `PNR ${pnr} · örnek sefer`;
  $('#t-baslik').textContent = `${a.replace(/ \(.*\)/, '')} → ${b.replace(/ \(.*\)/, '')}`;
  $('#t-varis').textContent = saatYaz(saat(1));
  const liste = $('#t-duraklar');
  liste.innerHTML = duraklar.map((s, i) => `<li><span>${esc(s.ad)}</span><span>${saatYaz(saat(pay[i]))}</span></li>`).join('');
  const li = [...liste.children];

  // viewBox ve ilerleme animasyonu
  cancelAnimationFrame(animId);
  const basKutu = svg.getAttribute('viewBox').split(' ').map(Number);
  const t0 = performance.now(), zoomSure = azalt ? 1 : 1400, yolSure = azalt ? 1 : 3200;
  const yum = (t) => 1 - Math.pow(1 - t, 3);
  let p = 0;
  function guncelle(pp) {
    const pt = rota.getPointAtLength(L * pp);
    otobus.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    gecen.style.strokeDasharray = `${(L * pp).toFixed(1)} ${L}`;
    $('#t-cubuk').style.width = (pp * 100).toFixed(1) + '%';
    let sonraki = duraklar.length - 1;
    pay.forEach((t, i) => {
      const g = t <= pp + 1e-6;
      noktalar[i].classList.toggle('gecti', g);
      li[i].classList.toggle('gecti', g);
      if (!g && i < sonraki) sonraki = Math.min(sonraki, i);
    });
    sonraki = pay.findIndex((t) => t > pp + 1e-6); if (sonraki < 0) sonraki = duraklar.length - 1;
    li.forEach((x, i) => x.classList.toggle('simdi', i === sonraki));
    $('#t-sonraki').textContent = duraklar[sonraki].ad.replace(/ \(.*\)/, '');
  }
  (function kare(t) {
    const kz = Math.min(1, (t - t0) / zoomSure), ez = yum(kz);
    svg.setAttribute('viewBox', basKutu.map((v, i) => (v + (hedefKutu[i] - v) * ez).toFixed(1)).join(' '));
    const ky = Math.min(1, Math.max(0, (t - t0 - 300) / yolSure));
    p = ky < 1 ? hedefP * yum(ky) : Math.min(0.98, hedefP + (t - t0 - 300 - yolSure) / 1000 * 0.0006);
    guncelle(p);
    animId = requestAnimationFrame(kare);
  })(t0);
}
void tamKutu;
