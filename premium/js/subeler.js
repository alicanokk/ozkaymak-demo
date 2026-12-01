// Şubeler: arama + il süzgeci + liste + harita noktaları. Veri: veri/subeler.json (ozkaymak.com.tr şubeler sayfası, 30.11.2026).
// Boş alan yazdırılmaz. «Yaklaşık» konumlu şubelerde yol tarifi adresle aranır.
import { ustAltKur, $, $$, esc, adres, IKON, haritaVerisi, turkiyeCiz, svgEl } from './ortak.js';
ustAltKur();

const kucuk = (s) => String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const telBag = (t) => { const d = t.split('·')[0].replace(/\D/g, ''); return 'tel:' + (d.startsWith('444') ? d : d.replace(/^0?/, '0')); };   // dahili ek aranan numaraya karışmaz; 444'lü numara başına 0 almaz
const svg = $('#s-harita'), liste = $('#s-liste');
let adet = 24, S = [], noktalar = [], il = 'Tümü', secili = -1, tamKutu = null, H = null, imlec = null;

Promise.all([fetch(adres('veri/subeler.json')).then((r) => r.json()), haritaVerisi()]).then(([veri, h]) => {
  H = h; S = veri.subeler.map((s, i) => ({ ...s, i, m: kucuk([s.ad, s.il, s.adres].join(' ')) }));
  const iller = new Set(S.map((s) => s.il));
  $('#s-ozet').textContent = `${iller.size} ilde ${S.length} şube ve satış ofisi; adres, telefon ve haritada konum.`;
  // harita
  turkiyeCiz(svg, H);
  tamKutu = svg.getAttribute('viewBox');
  const isik = svgEl('g'), nk = svgEl('g');
  for (const s of S) {
    isik.appendChild(svgEl('circle', { cx: s.x, cy: s.y, r: 7, class: 'sube-isik' }));
    const c = svgEl('circle', { cx: s.x, cy: s.y, r: 3.4, class: 'sube-nokta' + (s.k === 'yaklasik' ? ' yaklasik' : ''), tabindex: '-1' });
    const t = svgEl('title'); t.textContent = `${s.ad} · ${s.il}`; c.appendChild(t);
    c.addEventListener('click', () => sec(s.i, true));
    nk.appendChild(c); noktalar.push(c);
  }
  imlec = svgEl('circle', { r: 9, class: 'sube-imlec', cx: -100, cy: -100 });
  svg.append(isik, nk, imlec);
  // iller (en çok şubesi olandan)
  const say = {}; S.forEach((s) => { say[s.il] = (say[s.il] || 0) + 1; });
  const sira = Object.keys(say).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : say[b] - say[a] || a.localeCompare(b, 'tr')));
  $('#s-cipler').innerHTML = [`<button type="button" aria-pressed="true" data-il="Tümü">Tümü<span>${S.length}</span></button>`,
    ...sira.map((x) => `<button type="button" aria-pressed="false" data-il="${esc(x)}">${esc(x)}<span>${say[x]}</span></button>`)].join('');
  $('#s-cipler').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    il = b.dataset.il;
    $$('#s-cipler button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    secili = -1; adet = 24; ciz(true);
  });
  $('#s-ara').addEventListener('input', () => { secili = -1; adet = 24; ciz(true); });
  const q = new URLSearchParams(location.search).get('il');
  if (q && say[q]) $(`#s-cipler [data-il="${CSS.escape(q)}"]`).click(); else ciz(false);
}).catch((e) => { console.warn(e); liste.innerHTML = '<p class="bos-sonuc">Şube listesi yüklenemedi.</p>'; });

function suz() {
  const q = kucuk($('#s-ara').value.trim());
  return S.filter((s) => (il === 'Tümü' || s.il === il) && (!q || s.m.includes(q)));
}

function kart(s) {
  const tel = s.tel.map((t) => `<a href="${telBag(t)}">${IKON.tel}${esc(t)}</a>`).join('');
  const hedef = s.k === 'site' ? `${s.lat},${s.lon}` : (s.adres ? `${s.adres}` : '');
  const yol = hedef ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(hedef)}" target="_blank" rel="noopener">${IKON.yol}Yol tarifi</a>` : '';
  const ep = s.eposta.map((m) => `<a href="mailto:${esc(m)}">${esc(m)}</a>`).join('');
  return `<article class="sube${s.i === secili ? ' secili' : ''}" data-i="${s.i}" tabindex="0">
    <h3>${esc(s.ad)}${s.ad !== s.il ? `<small>${esc(s.il)}</small>` : ''}</h3>
    ${s.adres ? `<p>${esc(s.adres)}</p>` : ''}
    ${tel || yol || ep ? `<div class="eylemler">${tel}${yol}${ep}</div>` : ''}
  </article>`;
}

function ciz(yakinlas) {
  const l = suz();
  $('#s-sayi').textContent = l.length;
  const var_ = new Set(l.map((s) => s.i));
  noktalar.forEach((c, i) => { c.classList.toggle('soluk-n', !var_.has(i)); c.classList.toggle('secili', i === secili); });
  if (!l.length) liste.innerHTML = '<p class="bos-sonuc">Bu aramayla eşleşen şube yok. Başka bir il ya da ilçe dene.</p>';
  else {
    let html = '', son = '';
    const coklu = new Set(l.map((s) => s.il)).size > 1;
    const sayIl = {}; l.forEach((s) => { sayIl[s.il] = (sayIl[s.il] || 0) + 1; });
    for (const s of l.slice(0, adet)) {
      if (coklu && s.il !== son) { html += `<p class="il-baslik">${esc(s.il)}<span>${sayIl[s.il]} şube</span></p>`; son = s.il; }
      html += kart(s);
    }
    if (l.length > adet) html += `<button type="button" class="dugme ikincil tam" id="s-daha">Daha fazla göster (${l.length - adet})</button>`;
    liste.innerHTML = html;
    $('#s-daha')?.addEventListener('click', () => { adet += 48; ciz(false); });
  }
  $$('.sube', liste).forEach((k) => {
    const sec_ = (e) => { if (e.target.closest('a')) return; sec(+k.dataset.i, false); };
    k.addEventListener('click', sec_);
    k.addEventListener('keydown', (e) => { if (e.key === 'Enter') sec_(e); });
  });
  if (yakinlas) kutuyaYakinlas(l);
}

function kutuyaYakinlas(l) {
  if (!l.length || l.length === S.length) return animViewBox(tamKutu.split(' ').map(Number));
  const xs = l.map((s) => s.x), ys = l.map((s) => s.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const oran = (H.w + 20) / (H.h + 20);
  let w = Math.max(x1 - x0, 140) * 1.6, h = Math.max(y1 - y0, 70) * 1.6;
  if (w / h > oran) h = w / oran; else w = h * oran;
  w = Math.min(w, H.w + 20); h = Math.min(h, H.h + 20);
  animViewBox([(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h]);
}
let vbAnim = 0;
function animViewBox(hedef) {
  cancelAnimationFrame(vbAnim);
  const bas = svg.getAttribute('viewBox').split(' ').map(Number), t0 = performance.now();
  const sure = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900;
  const k = hedef[2] / (H.w + 20);
  (function kare(t) {
    const p = Math.min(1, (t - t0) / sure), e = 1 - Math.pow(1 - p, 3);
    const v = bas.map((x, i) => x + (hedef[i] - x) * e);
    svg.setAttribute('viewBox', v.map((x) => x.toFixed(1)).join(' '));
    const r = Math.max(1.4, 3.4 * (v[2] / (H.w + 20)) ** 0.6);
    noktalar.forEach((c) => c.setAttribute('r', r.toFixed(2)));
    imlec.setAttribute('r', (r * 2.6).toFixed(2));
    if (p < 1) vbAnim = requestAnimationFrame(kare);
  })(t0);
  void k;
}

function sec(i, listedenKaydir) {
  secili = i;
  const s = S[i];
  imlec.setAttribute('cx', s.x); imlec.setAttribute('cy', s.y);
  noktalar.forEach((c, j) => c.classList.toggle('secili', j === i));
  $$('.sube', liste).forEach((k) => k.classList.toggle('secili', +k.dataset.i === i));
  const k = $(`.sube[data-i="${i}"]`, liste);
  if (!k && suz().some((x) => x.i === i)) { adet = 1e4; ciz(false); return sec(i, listedenKaydir); }
  if (!k) { il = 'Tümü'; adet = 1e4; $('#s-ara').value = ''; $$('#s-cipler button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.il === 'Tümü'))); ciz(false); return sec(i, listedenKaydir); }
  if (listedenKaydir) k.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
