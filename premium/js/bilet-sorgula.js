// Bilet sorgula (demo): gerçek sistem yok. Girilen PNR'den sabit bir örnek bilet üretilir; kartın üstünde «Örnek bilet» yazar.
import { ustAltKur, $, $$, esc, biletAdresi, adres, IKON, haritaVerisi, bildir } from './ortak.js';
ustAltKur();

const ISLEM = {
  sorgula: { yazi: 'Biletinin sefer, koltuk ve yolcu bilgilerini gör.', dugme: 'Bileti bul' },
  iptal: { yazi: 'E-biletini hareket saatinden 3 saat öncesine kadar iptal edebilirsin.', dugme: 'İptal için bileti bul' },
  acik: { yazi: 'Bileti iptal etmek yerine 6 ay geçerli açık bilete çevir.', dugme: 'Açığa almak için bileti bul' },
};
let islem = 'sorgula';
const form = $('#sorgu');

// sekmeler
$$('[data-islem]', form).forEach((b) => b.addEventListener('click', () => {
  islem = b.dataset.islem;
  $$('[data-islem]', form).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
  $('#sekme-aciklama').textContent = ISLEM[islem].yazi;
  $('#gonder').textContent = ISLEM[islem].dugme;
}));
// doğrulama türü
$$('input[name=dogrula]').forEach((r) => r.addEventListener('change', () => {
  const tel = $('input[name=dogrula]:checked').value === 'tel';
  $('#g-tel').hidden = !tel; $('#g-soyad').hidden = tel;
  $('#hata').textContent = '';
}));
$('#pnr').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });

// sabit sözde rastgele (aynı PNR hep aynı örnek)
function tohum(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
const ORNEK_HAT = [['Konya', 'İstanbul (Esenler)'], ['Konya', 'Ankara'], ['Konya', 'İzmir'], ['Antalya', 'Konya'], ['İstanbul (Alibeyköy)', 'Konya'], ['Konya', 'Alanya'], ['Konya', 'Mersin']];
const SAAT = ['08:30', '10:00', '13:30', '16:00', '21:30', '23:00', '23:45'];

function kod(r) {
  // dekoratif kare kod (gerçek kod değil)
  const n = 21, b = 100 / n; let s = '';
  const kose = (x, y) => {
    for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      const ax = x - ox, ay = y - oy;
      if (ax >= -1 && ax <= 7 && ay >= -1 && ay <= 7) {
        if (ax < 0 || ay < 0 || ax > 6 || ay > 6) return false;
        return ax === 0 || ax === 6 || ay === 0 || ay === 6 || (ax >= 2 && ax <= 4 && ay >= 2 && ay <= 4);
      }
    }
    return null;
  };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = kose(x, y);
    const dolu = k === null ? r() > 0.52 : k;
    if (dolu) s += `<rect x="${(x * b).toFixed(2)}" y="${(y * b).toFixed(2)}" width="${(b + 0.05).toFixed(2)}" height="${(b + 0.05).toFixed(2)}"/>`;
  }
  return `<svg viewBox="0 0 100 100" fill="#0a0f1f" aria-hidden="true">${s}</svg>`;
}

function tarihYaz(d) { return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'short' }); }

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const pnr = $('#pnr').value.trim();
  const telMi = $('input[name=dogrula]:checked').value === 'tel';
  const tel = $('#tel').value.replace(/\D/g, ''), soyad = $('#soyad').value.trim();
  const hata = $('#hata');
  if (pnr.length < 5) { hata.textContent = 'PNR numarası en az 5 karakter olmalı.'; $('#pnr').focus(); return; }
  if (telMi && !/^0?5\d{9}$/.test(tel)) { hata.textContent = 'Cep telefonunu 05xx xxx xx xx biçiminde yaz.'; $('#tel').focus(); return; }
  if (!telMi && soyad.length < 2) { hata.textContent = 'Soyadını yaz.'; $('#soyad').focus(); return; }
  hata.textContent = '';
  const btn = $('#gonder'); btn.disabled = true; btn.textContent = 'Aranıyor…';
  const H = await haritaVerisi().catch(() => null);
  await new Promise((r) => setTimeout(r, 650));
  btn.disabled = false; btn.textContent = ISLEM[islem].dugme;
  goster({ pnr, soyad: telMi ? '' : soyad, H });
});

function goster({ pnr, soyad, H }) {
  const r = tohum(pnr);
  const [nereden, nereye] = ORNEK_HAT[Math.floor(r() * ORNEK_HAT.length)];
  const saat = SAAT[Math.floor(r() * SAAT.length)];
  const koltuk = 1 + Math.floor(r() * 36);
  const tarih = new Date(Date.now() + 864e5 * (1 + Math.floor(r() * 5)));
  const hat = H?.hat?.[nereden]?.find((h) => h.v === nereye);
  const ara = hat ? hat.g.slice(1, -1).filter((x) => !/^İst/.test(x)).slice(0, 4) : [];
  const yolcu = soyad ? `Örnek ${soyad.toLocaleUpperCase('tr')}` : 'Örnek Yolcu';
  const s = $('#sonuc');
  const islemPanel = {
    sorgula: `<div><h3>Biletin bulundu.</h3><p>Yolculuk günü otobüsünü haritada izleyebilir, aynı hatta yeniden bilet alabilirsin.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="dugme ikincil" href="${adres('otobusum-nerede.html')}?pnr=${encodeURIComponent(pnr)}">Otobüsüm nerede</a><a class="dugme" href="${biletAdresi({ nereden, nereye })}">Bu hatta yeniden al</a></div>`,
    iptal: `<div><h3>İptal etmek istiyor musun?</h3><p>E-biletler hareket saatinden 3 saat öncesine kadar iptal edilebilir. <a class="ok-bag" href="${adres('yardim.html#iptal')}">İade kuralları</a></p><p class="durum" id="durum" hidden></p></div>
      <button type="button" class="dugme kirmizi" id="islem-yap">Bileti iptal et</button>`,
    acik: `<div><h3>Açık bilete çevir.</h3><p>Bilet, 6 ay içinde aynı güzergâhta uygun bir seferde kullanılmak üzere açığa alınır. Açık tarihli biletlerde ücret iadesi yapılmaz.</p><p class="durum" id="durum" hidden></p></div>
      <button type="button" class="dugme" id="islem-yap">Açığa al</button>`,
  }[islem];
  s.innerHTML = `
    <article class="bilet-kart" aria-label="Örnek bilet">
      <span class="ornek-damga">Örnek bilet</span>
      <div class="bk-ana">
        <div class="bk-ust"><img src="${adres('img/ozkaymak_logo.png')}" alt="Özkaymak" width="90" height="18"><span class="rozet">E-bilet · 2+1</span></div>
        <div class="bk-rota">
          <div><small>Nereden</small><strong>${esc(nereden.replace(/ \(.*\)/, ''))}</strong><span class="saat">${saat}</span></div>
          <div class="bk-yol" aria-hidden="true">${IKON.otobus}</div>
          <div><small>Nereye</small><strong>${esc(nereye.replace(/ \(.*\)/, ''))}</strong><span class="saat">${esc(nereye.match(/\((.*)\)/)?.[1] || '')}</span></div>
        </div>
        <dl class="bk-bilgi">
          <div><dt>Tarih</dt><dd>${tarihYaz(tarih)}</dd></div>
          <div><dt>Kalkış</dt><dd>${saat}</dd></div>
          <div><dt>Koltuk</dt><dd>${koltuk}</dd></div>
          <div><dt>Yolcu</dt><dd>${esc(yolcu)}</dd></div>
        </dl>
        ${ara.length ? `<p class="ince-not">Güzergâh üzerinde: ${ara.map(esc).join(' · ')}</p>` : ''}
      </div>
      <div class="bk-kocan"><div class="kod">${kod(r)}</div><div style="text-align:center"><small>PNR</small><div class="pnr">${esc(pnr)}</div></div></div>
    </article>
    <div class="cam islem-panel">${islemPanel}</div>`;
  s.hidden = false;
  const yap = $('#islem-yap');
  yap?.addEventListener('click', () => {
    const d = $('#durum'); d.hidden = false;
    d.textContent = islem === 'iptal' ? 'Demo: gerçek bir iptal yapılmadı. Gerçek sistemde iade, ödeme yaptığın karta yapılır.' : 'Demo: gerçek bir işlem yapılmadı. Gerçek sistemde açık bilet kodun SMS ile gelir.';
    yap.disabled = true; yap.style.opacity = .5;
    bildir('Demo: işlem kaydedilmedi');
  });
  s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

// adres çubuğunda ?islem=iptal gibi gelirse sekmeyi aç
const q = new URLSearchParams(location.search).get('islem');
if (q && ISLEM[q]) $(`[data-islem="${q}"]`, form)?.click();
