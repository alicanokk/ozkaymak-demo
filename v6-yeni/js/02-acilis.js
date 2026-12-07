// 02 Açılış: bilet arama (hat verisi ../../veri/harita.json) ve yol animasyonunun görünür olunca çalışması.
import { $, esc, sade, isoGun, yarin, biletAdresi, haritaVerisi, bildir } from './ortak.js?v=20261202162035';

const kok = document.getElementById('02-acilis');
if (kok) {
  new IntersectionObserver(([e]) => kok.classList.toggle('a02-gorunur', e.isIntersecting), { threshold: 0.05 }).observe(kok);

  const fNereden = $('#a02-nereden'), fNereye = $('#a02-nereye'), fTarih = $('#a02-tarih');
  fTarih.min = isoGun(new Date());
  fTarih.value = yarin();
  const trSira = (a, b) => a.localeCompare(b, 'tr');
  let H = null;

  const nereyeDoldur = (secili) => {
    const l = (H.hat[fNereden.value] || []).map((h) => h.v).sort(trSira);
    fNereye.innerHTML = l.map((v) => `<option>${esc(v)}</option>`).join('');
    fNereye.value = l.includes(secili) ? secili : (l.includes('Ankara') ? 'Ankara' : l[0]);
  };
  const kalkisBul = (ad) => H.hat[ad] ? ad : (Object.keys(H.hat).find((k) => sade(k) === sade(ad)) || null);

  fNereden.addEventListener('change', () => nereyeDoldur(fNereye.value));
  $('#a02-degis').addEventListener('click', () => {
    if (!H) return;
    const eski = fNereden.value, yeni = kalkisBul(fNereye.value);
    if (!yeni) { bildir(`${fNereye.value} çıkışlı sefer bulunamadı.`); return; }
    fNereden.value = yeni;
    const varis = (H.hat[yeni] || []).find((h) => sade(h.v) === sade(eski));
    nereyeDoldur(varis ? varis.v : '');
  });
  $('#a02-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!H) return;
    location.href = biletAdresi({ nereden: fNereden.value, nereye: fNereye.value, tarih: fTarih.value || yarin() });
  });

  haritaVerisi().then((h) => {
    H = h;
    const kalkislar = Object.keys(H.hat).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : trSira(a, b)));
    fNereden.innerHTML = kalkislar.map((k) => `<option>${esc(k)}</option>`).join('');
    fNereden.value = 'Konya';
    nereyeDoldur('Ankara');
  }).catch((e) => console.warn(e));
}
