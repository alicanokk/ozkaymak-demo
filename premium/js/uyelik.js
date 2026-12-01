// Üyelik (demo): gerçek hesap yok, şifre yok. Durum yalnız bu tarayıcının localStorage'ında (try/catch: depo yardımcı fonksiyonu).
import { ustAltKur, $, esc, depo, biletAdresi, bildir } from './ortak.js';
ustAltKur();

const ANAHTAR = 'ozk-demo-uye';
const ORNEK_PUAN = 1240, HEDEF = 2000;
const ilkYolcular = [{ ad: 'Demo Yolcu', tip: 'Yetişkin', ben: true }];
const gun = (n) => new Date(Date.now() - n * 864e5);
const GECMIS = [
  { a: 'Konya', b: 'İstanbul (Esenler)', t: gun(12), k: 7 },
  { a: 'Antalya', b: 'Konya', t: gun(41), k: 1 },
  { a: 'Konya', b: 'İzmir', t: gun(77), k: 22 },
];

let durum = depo.al(ANAHTAR);
const ciz = () => {
  const acik = !!durum?.giris;
  $('#giris-bolum').hidden = acik;
  $('#panel-bolum').hidden = !acik;
  $('#panel-icerik').hidden = !acik;
  if (!acik) return;
  // puan halkası
  const yay = $('#puan-yay'), L = 326.7;
  requestAnimationFrame(() => { yay.style.strokeDashoffset = (L * (1 - ORNEK_PUAN / HEDEF)).toFixed(1); });
  const s = $('#puan-sayi'), t0 = performance.now();
  (function say(t) { const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); s.textContent = Math.round(ORNEK_PUAN * e).toLocaleString('tr-TR'); if (p < 1) requestAnimationFrame(say); })(t0);
  yolculariCiz();
  $('#gecmis').innerHTML = GECMIS.map((g) => `<li>
      <div class="gecmis-tarih"><b>${g.t.getDate()}</b><small>${g.t.toLocaleDateString('tr-TR', { month: 'short' })}</small></div>
      <div><strong>${esc(g.a.replace(/ \(.*\)/, ''))} → ${esc(g.b.replace(/ \(.*\)/, ''))}</strong><span>Koltuk ${g.k} · ${g.t.getFullYear()}</span></div>
      <a class="dugme dugme-kucuk" href="${biletAdresi({ nereden: g.a, nereye: g.b })}">Tekrar al</a>
    </li>`).join('');
};
function yolculariCiz() {
  const l = durum.yolcular;
  $('#yolcu-say').textContent = `${l.length} yolcu`;
  $('#yolcular').innerHTML = l.map((y, i) => `<li>
      <span class="avatar" aria-hidden="true">${esc(y.ad.split(/\s+/).map((x) => x[0] || '').slice(0, 2).join('').toLocaleUpperCase('tr'))}</span>
      <div><b>${esc(y.ad)}</b><small>${esc(y.tip)}${y.ben ? ' · sen' : ''}</small></div>
      ${y.ben ? '<span></span>' : `<button type="button" class="sil" data-i="${i}" aria-label="${esc(y.ad)} yolcusunu sil">✕</button>`}
    </li>`).join('');
}
$('#yolcular').addEventListener('click', (e) => {
  const b = e.target.closest('.sil'); if (!b) return;
  durum.yolcular.splice(+b.dataset.i, 1); depo.yaz(ANAHTAR, durum); yolculariCiz(); bildir('Yolcu silindi');
});
$('#yolcu-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const ad = $('#y-ad').value.trim().replace(/\s+/g, ' ');
  if (ad.length < 3 || !/\s/.test(ad)) { bildir('Ad ve soyadı birlikte yaz'); $('#y-ad').focus(); return; }
  durum.yolcular.push({ ad, tip: $('#y-tip').value });
  depo.yaz(ANAHTAR, durum); $('#y-ad').value = ''; yolculariCiz(); bildir('Yolcu eklendi');
});
$('#demo-giris').addEventListener('click', () => {
  durum = { giris: true, yolcular: durum?.yolcular?.length ? durum.yolcular : [...ilkYolcular] };
  depo.yaz(ANAHTAR, durum); ciz(); scrollTo({ top: 0 });
});
$('#cikis').addEventListener('click', () => {
  durum = { ...durum, giris: false }; depo.yaz(ANAHTAR, durum); ciz(); scrollTo({ top: 0 });
});
if (!durum) durum = { giris: false, yolcular: [...ilkYolcular] };
ciz();
