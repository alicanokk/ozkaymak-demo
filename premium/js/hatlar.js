// Hatlar listesi: anlık arama + açılıştaki hat ağı haritası (kalkış çipinin üstüne gelince o şehrin hatları parlar).
import { ustAltKur, $, $$, haritaVerisi, turkiyeCiz, svgEl, egriYol } from './ortak.js';
ustAltKur();

const kucuk = (s) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const kartlar = $$('.hat-kart', $('#hat-liste')).map((k) => ({ k, m: kucuk(k.dataset.ara) }));
const gruplar = $$('.kalkis-grup');
const girdi = $('#hat-ara');
girdi.addEventListener('input', () => {
  const q = kucuk(girdi.value.trim());
  for (const { k, m } of kartlar) k.hidden = q && !m.includes(q);
  let bos = true;
  for (const g of gruplar) { const var_ = $$('.hat-kart:not([hidden])', g).length; g.hidden = !var_; if (var_) bos = false; }
  $('#hat-bos').hidden = !bos;
});

// hat ağı
const svg = $('#ag-harita');
haritaVerisi().then((H) => {
  turkiyeCiz(svg, H);
  const defs = svgEl('defs');
  defs.innerHTML = '<linearGradient id="hatRenk" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#7f9cff"/></linearGradient>';
  svg.prepend(defs);
  const iz = svgEl('g'), parlak = svgEl('g'), nokta = svgEl('g');
  svg.append(iz, parlak, nokta);
  for (const [k, l] of Object.entries(H.hat)) for (const h of l) {
    const a = H.sehir[k], b = H.sehir[h.v]; if (a && b) iz.appendChild(svgEl('path', { d: egriYol([a, b]), class: 'hat-iz' }));
  }
  for (const [ad, s] of Object.entries(H.sehir)) nokta.appendChild(svgEl('circle', { cx: s.x, cy: s.y, r: H.hat[ad] ? 4 : 2.2, class: 'nokta' + (H.hat[ad] ? ' kalkis' : ' var') }));
  const sade = (x) => x.replace(/ \(.*\)/, '');
  function goster(kalkis) {
    parlak.innerHTML = '';
    const anahtar = Object.keys(H.hat).filter((k) => sade(k) === kalkis);
    let i = 0;
    for (const k of anahtar) for (const h of H.hat[k]) {
      const a = H.sehir[k], b = H.sehir[h.v]; if (!a || !b) continue;
      const p = svgEl('path', { d: egriYol([a, b]), class: 'hat' });
      p.style.animationDelay = `${-(i++ % 7) * 0.23}s`;
      parlak.appendChild(p);
    }
    const a = H.sehir[anahtar[0]];
    if (a) parlak.appendChild(svgEl('circle', { cx: a.x, cy: a.y, r: 5, class: 'merkez-halka' }));
  }
  goster('Konya');
  $$('.cip-baglar a').forEach((c) => {
    const k = c.firstChild.textContent.trim();
    c.addEventListener('mouseenter', () => goster(k));
    c.addEventListener('focus', () => goster(k));
  });
}).catch((e) => console.warn('harita yüklenemedi', e));
