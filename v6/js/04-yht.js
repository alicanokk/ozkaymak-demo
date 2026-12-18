// 04 YHT: kaydırdıkça önce tren çizgisi (mavi ışık), Konya'da parlama, sonra Özkaymak çizgisi (şafak turuncusu) çizilir.
import { biletAdresi } from './ortak.js?v=20261218kr2';
const kok = document.getElementById('04-yht');
if (kok) {
  const a = kok.querySelector('#y04-bilet'); if (a) a.href = biletAdresi({ nereden: 'Konya', nereye: 'Antalya' });
  const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tren = [...kok.querySelectorAll('.y04-iz--tren')], ozk = [...kok.querySelectorAll('.y04-iz--ozk')];
  [...tren, ...ozk].forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.dataset.l = L; p.style.strokeDashoffset = L; });
  const nT = kok.querySelector('.y04-tren-nokta'), nO = kok.querySelector('.y04-otobus-nokta');
  const ana = kok.querySelector('#y04-ozk-ana'), ist = kok.querySelector('#y04-tren-ist');
  const sehirler = [...kok.querySelectorAll('.y04-sehir--o')], konya = kok.querySelector('.y04-sehir--konya');
  const adim = [...kok.querySelectorAll('.y04-adim li')], harita = kok.querySelector('.y04-harita');
  const kes = (x) => Math.min(1, Math.max(0, x));
  const at = (yol, f, n) => { const pt = yol.getPointAtLength(yol.getTotalLength() * f); n.setAttribute('cx', pt.x); n.setAttribute('cy', pt.y); };
  function ciz(p) {
    const t = kes(p / 0.45), o = kes((p - 0.5) / 0.5);
    tren.forEach((y) => { y.style.strokeDashoffset = y.dataset.l * (1 - t); });
    ozk.forEach((y) => { y.style.strokeDashoffset = y.dataset.l * (1 - o); });
    konya.classList.toggle('y04-parla', p > 0.42);
    sehirler.forEach((s, i) => { s.style.opacity = o > 0.2 + i * 0.18 ? 1 : 0.25; });
    at(ist, t, nT); nT.style.opacity = t > 0 && t < 1 ? 1 : 0;
    at(ana, o, nO); nO.style.opacity = o > 0 && o < 1 ? 1 : 0;
    adim[0].classList.toggle('y04-aktif', p > 0.02 && p <= 0.48);
    adim[1].classList.toggle('y04-aktif', p > 0.42 && p <= 0.58);
    adim[2].classList.toggle('y04-aktif', p > 0.5);
  }
  if (azalt) { ciz(1); sehirler.forEach((s) => (s.style.opacity = 1)); }
  else {
    let bekle = false;
    const guncelle = () => { bekle = false; const r = harita.getBoundingClientRect(), vh = innerHeight; ciz(kes((vh * 0.9 - r.top) / (vh * 0.55 + r.height * 0.6))); };
    const iste = () => { if (!bekle) { bekle = true; requestAnimationFrame(guncelle); } };
    addEventListener('scroll', iste, { passive: true }); addEventListener('resize', iste); guncelle();
  }
}
