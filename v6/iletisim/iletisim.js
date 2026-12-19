// v6 «İletişim»: gerçek sitedeki iletisim.php'nin karşılığı (MERKEZ bilgileri + İLETİŞİM FORMU).
// Veri: iletisim.json (site-hazirlik/iletisim-yasal/betik/veri_uret.py ile kaydedilmiş kaynak sayfadan üretilir; elle düzenlenmez).
// Form tanıtım demosudur: hiçbir yere gönderilmez, depolamaya (localStorage/çerez) yazılmaz; Kurumsal'daki Şikayet/Öneri formuyla aynı davranış.
// Kaynaktaki gömülü Google Haritası (iframe) yerine aynı koordinata «Haritada aç» bağlantısı: sayfa açılırken üçüncü taraf isteği/çerezi olmasın.
import { ustAltKur, esc, IKON, $, $$, bildir } from '../js/ortak.js?v=20261219iy3';

ustAltKur();
// Ortak menüdeki ana sayfa bölüm bağlantıları (#hatlar vb.) bu sayfada ana sayfaya gitsin.
const ANA = new URL('../index.html', import.meta.url).href;
$$('header.ust a[href^="#"], #mobil-menu a[href^="#"], footer.alt a[href^="#"]').forEach((a) => { a.href = ANA + a.getAttribute('href'); });

const BILGI = new URL('../bilgilendirme/', import.meta.url).href;
const DIS = ' target="_blank" rel="noopener"';

fetch(new URL('iletisim.json?v=20261219iy', import.meta.url)).then((r) => { if (!r.ok) throw new Error('iletisim.json ' + r.status); return r.json(); }).then((V) => {
  // MERKEZ
  $('#il-h-merkez').textContent = V.merkez.baslik;
  const parca = (p) => (p.href ? `<a href="${esc(p.href)}"${p.dis ? DIS : ''}>${esc(p.m)}</a>` : esc(p.m));
  const ikon = (s) => { const h = (s.find((p) => p.href) || {}).href || ''; return h.startsWith('tel:') ? IKON.tel : h.startsWith('mailto:') ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>' : h.includes('wa.me') ? IKON.wa : h.includes('maps') ? IKON.konum : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h3"/></svg>'; };
  $('#il-satirlar').innerHTML = V.merkez.satirlar.map((s) => `<li>${ikon(s)}<span>${s.map(parca).join('')}</span></li>`).join('');
  const hr = $('#il-harita');
  hr.href = `https://www.google.com/maps?q=${V.harita.enlem},${V.harita.boylam}`;
  hr.innerHTML = `${IKON.yol}<span>Haritada aç</span>`;
  hr.hidden = false;

  // İLETİŞİM FORMU: kaynaktaki yerleşim (2×2 alan, altında tam genişlik mesaj)
  const F = V.form;
  $('#il-h-form').textContent = F.baslik;
  const oto = { adsoyad: 'name', telefon: 'tel', email: 'email' };
  $('#il-alanlar').innerHTML = F.alanlar.map((a) => `<label class="kr-alan${a.genis ? ' il-genis' : ''}"><span class="kr-etiket">${esc(a.etiket)}</span>${a.tip === 'textarea'
    ? `<textarea name="${esc(a.ad)}" rows="4" required spellcheck="false"></textarea>`
    : `<input type="${esc(a.tip)}" name="${esc(a.ad)}" required spellcheck="false"${oto[a.ad] ? ` autocomplete="${oto[a.ad]}"` : ''}>`}</label>`).join('');
  // «Aydınlatma Metni» kaynakta KVKK merkezindeki «Ziyaretçi ve Sabit Hat…» belgesine gider; demoda aynı belgenin Bilgilendirme sayfasındaki karşılığı.
  $('#il-onay-metin').innerHTML = `<a href="${esc(BILGI + F.onay.href)}"${DIS}>${esc(F.onay.bag)}</a>${esc(F.onay.ek)}`;
  $('#il-dugme').textContent = F.dugme;
  $('#il-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    bildir('Tanıtım demosu: form gönderilmez.');
  });
}).catch((e) => console.warn('İletişim içeriği yüklenemedi', e));
