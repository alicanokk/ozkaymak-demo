// v6 ortak başlangıç: menü, alt bilgi, WhatsApp, çerez (ortak.js) + .v6-belir görünürlük gözlemcisi. Bölüm JS'leri kendi dosyalarında.
import { ustAltKur } from './ortak.js?v=20261202162035';
ustAltKur({ anaSayfa: true });
// ortak menü eski ana sayfanın kimliklerine bağlı (#icerde, #hatlar…); v6 bölümlerine yeniden bağla.
const V6_BAG = {
  '#icerde': ['#08-deneyim', 'Kabin'], '#hatlar': ['#03-harita', 'Hatlar'], '#filo': ['#06-hikaye', 'Hikâye'],
  '#kurumsal': ['#07-hizmetler', 'Hizmetler'], '#yolculuk': ['#02-acilis'], '#bilet': ['#02-acilis'],
};
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  const y = V6_BAG[a.getAttribute('href')];
  if (!y) return;
  a.setAttribute('href', y[0]);
  if (y[1]) a.textContent = y[1];
});
const g = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('gorundu'); g.unobserve(x.target); } }), { threshold: 0.15 });
document.querySelectorAll('.v6-belir').forEach((el) => g.observe(el));
// üst menü: kaydırınca koyu zemin (açık renkli bölümlerde de okunur kalsın)
const ust = document.querySelector('.ust');
if (ust) { const f = () => ust.classList.toggle('dolu', scrollY > 40); addEventListener('scroll', f, { passive: true }); f(); }
