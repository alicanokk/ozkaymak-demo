// Hat sayfası: ortak üst/alt + güzergâhın mini haritası (veri/harita.json).
import { ustAltKur, $, haritaVerisi, turkiyeCiz, svgEl, egriYol } from './ortak.js';
ustAltKur();

const svg = $('#mini-harita');
if (svg) haritaVerisi().then((H) => {
  turkiyeCiz(svg, H);
  const yol = JSON.parse(svg.dataset.yol || '[]').map((k) => ({ ad: k, ...H.sehir[k] })).filter((p) => p.x != null);
  const iz = svgEl('g');
  for (const s of Object.values(H.sehir)) iz.appendChild(svgEl('circle', { cx: s.x, cy: s.y, r: 2, class: 'mh-nokta' }));
  svg.appendChild(iz);
  if (yol.length < 2) return;
  const defs = svgEl('defs');
  defs.innerHTML = '<linearGradient id="mhRenk" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#7f9cff"/></linearGradient>';
  svg.prepend(defs);
  const d = egriYol(yol);
  svg.appendChild(svgEl('path', { d, class: 'mh-iz' }));
  const rota = svgEl('path', { d, class: 'mh-rota' });
  svg.appendChild(rota);
  yol.slice(1, -1).forEach((p) => svg.appendChild(svgEl('circle', { cx: p.x, cy: p.y, r: 3.2, fill: '#7f9cff' })));
  const uc = [yol[0], yol[yol.length - 1]];
  uc.forEach((p, i) => {
    svg.appendChild(svgEl('circle', { cx: p.x, cy: p.y, r: 9, fill: i ? 'rgba(217,34,38,.3)' : 'rgba(255,255,255,.18)' }));
    svg.appendChild(svgEl('circle', { cx: p.x, cy: p.y, r: 5, class: 'mh-ana', fill: i ? '#d92226' : '#fff' }));
  });
  // yakınlaştır: rota kutusu + pay, kap oranında
  const xs = yol.map((p) => p.x), ys = yol.map((p) => p.y);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const oran = 1000 / 470;
  let w = Math.max(x1 - x0, 260) * 1.45, h = Math.max(y1 - y0, 120) * 1.6;
  if (w / h > oran) h = w / oran; else w = h * oran;
  w = Math.min(w, H.w + 20); h = Math.min(h, H.h + 20);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const hedef = [Math.max(-10, Math.min(cx - w / 2, H.w + 10 - w)), Math.max(-10, Math.min(cy - h / 2, H.h + 10 - h)), w, h];
  // etiketler: ölçeğe göre yazı boyu
  const olcek = w / Math.max(svg.clientWidth - 28, 200);
  uc.forEach((p, i) => {
    const t = svgEl('text', { x: p.x + 9 * olcek, y: p.y - 8 * olcek, class: 'mh-ad' });
    t.style.fontSize = (14 * olcek).toFixed(2) + 'px'; t.style.strokeWidth = (4 * olcek).toFixed(2) + 'px';
    t.textContent = p.ad.replace(/ \(.*\)/, ''); svg.appendChild(t);
  });
  const bas = svg.getAttribute('viewBox').split(' ').map(Number);
  const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now(), sure = azalt ? 0 : 1600;
  const yum = (t) => 1 - Math.pow(1 - t, 3);
  (function kare(t) {
    const k = sure ? Math.min(1, (t - t0) / sure) : 1, e = yum(k);
    svg.setAttribute('viewBox', bas.map((v, i) => (v + (hedef[i] - v) * e).toFixed(1)).join(' '));
    if (k < 1) requestAnimationFrame(kare);
  })(t0);
}).catch((e) => console.warn('harita yüklenemedi', e));
