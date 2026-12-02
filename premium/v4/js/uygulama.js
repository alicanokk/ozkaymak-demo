// v4 · Bilet önce: arama, popüler hatlar, üstten 3D kabin, vitrin, hat listesi.
import { ustAltKur, biletAdresi, esc, isoGun, gozle, adres } from '../../js/ortak.js';
import { kesitKur } from './kesit.js';

ustAltKur({ anaSayfa: true });   // ortak üst menü, alt bilgi, WhatsApp, çerez bandı, «Tanıtım demosu» ibaresi
document.documentElement.classList.add('js');

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const TL = (n) => new Intl.NumberFormat('tr-TR').format(n) + ' TL';
const TARAF = { 'tekli': 'Tekli koltuk · cam kenarı', 'ikili-koridor': 'İkili koltuk · koridor', 'ikili-cam': 'İkili koltuk · cam kenarı' };

// ---------- Arama ----------
const sn = $('#a-nereden'), sy = $('#a-nereye'), st = $('#a-tarih');
let HARITA = null, HATLAR = null;
const secim = () => ({ nereden: sn.value, nereye: sy.value, tarih: st.value });
function adresle(ek = {}) { return biletAdresi({ ...secim(), ...ek }); }
function baglantilariGuncelle() {
  $('#kk-bilet').href = adresle();
  for (const a of $$('a[data-nereden]')) a.href = adresle({ nereden: a.dataset.nereden, nereye: a.dataset.nereye });
}

function gunleriKur() {
  const bugun = new Date();
  const gunler = [0, 1, 2].map((i) => new Date(bugun.getTime() + i * 864e5));
  const ad = (d, i) => (i === 0 ? 'Bugün' : i === 1 ? 'Yarın' : d.toLocaleDateString('tr-TR', { weekday: 'short' }).replace('.', ''));
  $('#a-gunler').innerHTML = gunler.map((d, i) => `<button type="button" data-gun="${isoGun(d)}" aria-pressed="false"><b>${ad(d, i)}</b><span>${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}</span></button>`).join('');
  const isaretle = () => $$('#a-gunler button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gun === st.value)));
  $('#a-gunler').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.value = b.dataset.gun; isaretle(); baglantilariGuncelle(); });
  st.addEventListener('change', () => { isaretle(); baglantilariGuncelle(); });
  st.value = isoGun(gunler[1]); st.min = isoGun(bugun);
  isaretle();
}

async function aramaKur() {
  HARITA = await fetch(adres('veri/harita.json')).then((r) => r.json());
  const kalkis = Object.keys(HARITA.hat);
  sn.innerHTML = kalkis.map((k) => `<option>${esc(k)}</option>`).join('');
  sn.value = 'Konya';
  const varisDoldur = (secili) => {
    const l = (HARITA.hat[sn.value] || []).map((h) => h.v).sort((a, b) => a.localeCompare(b, 'tr'));
    sy.innerHTML = l.map((k) => `<option>${esc(k)}</option>`).join('');
    sy.value = l.includes(secili) ? secili : (l.includes('Ankara') ? 'Ankara' : l.includes('Konya') ? 'Konya' : l[0]);
  };
  varisDoldur('Ankara');
  sn.addEventListener('change', () => { varisDoldur(sy.value); baglantilariGuncelle(); });
  sy.addEventListener('change', baglantilariGuncelle);
  $('#a-degistir').addEventListener('click', (e) => {
    const a = sn.value, b = sy.value;
    const anahtar = Object.keys(HARITA.hat).find((k) => k === b || k.replace(/\s*\(.*\)$/, '') === b);
    if (anahtar) { sn.value = anahtar; varisDoldur(a.replace(/\s*\(.*\)$/, '')); }
    e.currentTarget.classList.remove('don'); void e.currentTarget.offsetWidth; e.currentTarget.classList.add('don');
    baglantilariGuncelle();
  });
  $('#bilet').addEventListener('submit', (e) => { e.preventDefault(); location.href = adresle(); });
  baglantilariGuncelle();
}
// Popüler kart ya da hat satırı seçilince arama kutusunu da o hatla doldur
function aramayaYaz(a, b) {
  if (!HARITA) return;
  const k = Object.keys(HARITA.hat).find((x) => x === a || x.replace(/\s*\(.*\)$/, '') === a);
  if (!k) return;
  sn.value = k; sn.dispatchEvent(new Event('change'));
  const v = [...sy.options].map((o) => o.value).find((x) => x === b || x.replace(/\s*\(.*\)$/, '') === b);
  if (v) sy.value = v;
  baglantilariGuncelle();
}

// ---------- Popüler hatlar ----------
const OTOBUS_IKON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="3"/><path d="M3 11h18M7.5 17v2M16.5 17v2"/></svg>';
function hatKart(h) {
  return `<a class="hat-kart" href="#" data-nereden="${esc(h.a)}" data-nereye="${esc(h.b)}" aria-label="Sefer ara: ${esc(h.a)} – ${esc(h.b)}. 02.12.2026'da ${h.s} sefer, listelenen fiyat ${TL(h.f)}">
    <span class="hk-yol"><b>${esc(h.a)}</b><i aria-hidden="true"><em>${OTOBUS_IKON}</em></i><b>${esc(h.b)}</b></span>
    <span class="hk-alt"><span class="hk-sefer">${h.s} sefer</span><span class="hk-fiyat"><strong>${TL(h.f)}</strong><small>listelenen fiyat</small></span></span>
  </a>`;
}
function populerKur() {
  const yon = $('.sekme [aria-selected="true"]').dataset.yon;
  const l = HATLAR.filter((h) => (yon === 'den' ? h.a === 'Konya' : h.b === 'Konya'))
    .filter((h) => !['Kulu', 'Karabekir', 'Serik', 'Seydişehir', 'Mahmutlar', 'Manavgat', 'Mut', 'Silifke'].includes(yon === 'den' ? h.b : h.a))
    .sort((a, b) => b.s - a.s).slice(0, 6);
  const iz = $('#pop-izgara');
  iz.innerHTML = l.map(hatKart).join('');
  baglantilariGuncelle();
}
$('.sekme').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  $$('.sekme button').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
  $('.sekme').dataset.yon = b.dataset.yon;
  populerKur();
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a.hat-kart, a.hat-satir'); if (!a) return;
  aramayaYaz(a.dataset.nereden, a.dataset.nereye);
  a.href = adresle({ nereden: a.dataset.nereden, nereye: a.dataset.nereye });
});

// ---------- Hat listesi ----------
let kalkisSecili = 'Konya';
function hatListeKur() {
  const sayac = {};
  for (const h of HATLAR) sayac[h.a] = (sayac[h.a] || 0) + 1;
  const kalkislar = Object.keys(sayac).sort((a, b) => sayac[b] - sayac[a]).slice(0, 10);
  $('#kalkis-cip').innerHTML = kalkislar.map((k) => `<button type="button" data-k="${esc(k)}" aria-pressed="${k === kalkisSecili}">${esc(k)}</button>`).join('');
  $('#kalkis-cip').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    kalkisSecili = b.dataset.k;
    $$('#kalkis-cip button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    hatListeCiz();
  });
  $('#hat-ara').addEventListener('input', hatListeCiz);
  hatListeCiz();
}
function hatListeCiz() {
  const q = $('#hat-ara').value.trim().toLocaleLowerCase('tr');
  let l = HATLAR.filter((h) => h.a === kalkisSecili);
  if (q) l = HATLAR.filter((h) => (h.a === kalkisSecili || !kalkisSecili) && h.b.toLocaleLowerCase('tr').includes(q));
  l = l.sort((a, b) => b.s - a.s).slice(0, 12);
  const enCok = Math.max(1, ...l.map((h) => h.s));
  $('#hat-liste').innerHTML = l.length ? l.map((h) => `
    <a class="hat-satir" href="#" data-nereden="${esc(h.a)}" data-nereye="${esc(h.b)}">
      <span class="hs-yol"><b>${esc(h.a)}</b><i aria-hidden="true">→</i><b>${esc(h.b)}</b></span>
      <span class="hs-sefer"><i style="--o:${(h.s / enCok).toFixed(3)}" aria-hidden="true"></i>${h.s} sefer</span>
      <span class="hs-fiyat">${TL(h.f)}</span>
      <span class="hs-git" aria-hidden="true">Sefer ara</span>
    </a>`).join('') : `<p class="hat-bos">Bu kalkıştan «${esc(q)}» için hat bulunamadı. <a href="../hatlar.html">Tüm hatlara bak</a>.</p>`;
  baglantilariGuncelle();
}

// ---------- 2+1 plan çizimleri (bento ve telefon) ----------
function planSvg(sira = 9, secili = 8) {
  let s = `<svg viewBox="0 0 ${38 + sira * 26} 92" role="presentation">`;
  s += `<rect x="1" y="1" width="${36 + sira * 26}" height="90" rx="16" class="p-govde"/>`;
  s += '<rect x="10" y="10" width="16" height="22" rx="4" class="p-sofor"/>';
  let no = 0;
  for (let i = 0; i < sira; i++) {
    const x = 34 + i * 26;
    for (const [y, t] of [[10, 'tekli'], [52, 'ikili-koridor'], [70, 'ikili-cam']]) {
      no++;
      const h = t === 'tekli' ? 22 : 16;
      s += `<rect x="${x}" y="${y}" width="18" height="${h}" rx="4" class="p-koltuk p-${t}${no === secili ? ' p-secili' : ''}" style="--i:${i}"/>`;
    }
  }
  return s + '</svg>';
}
$('#b-plan').innerHTML = planSvg(9, 8);


// ---------- 3D kabin ----------
const kart = $('#koltuk-kart'), sahneKart = $('#sahne-kart');
const yukYazi = $('#sk-yukle-yazi'), yukCubuk = $('#sk-yukle-cubuk');
const yuk = { dis: 0, kabin: 0 };
let tercih = null, sonKoltuk = null, odakKartta = false;
const kesit = kesitKur({
  tuval: $('#kesit-tuval'), kap: sahneKart, isaretKap: $('#isaretler'),
  ilerleme(ne, o) {
    yuk[ne] = o;
    yukCubuk.style.width = Math.round((yuk.dis * 0.15 + yuk.kabin * 0.85) * 100) + '%';
    yukYazi.textContent = yuk.dis < 1 ? 'Otobüs hazırlanıyor' : 'Kabin hazırlanıyor';
  },
  sec(no, k) {
    $('#kk-no').textContent = `Koltuk ${no}`;
    $('#kk-taraf').textContent = `${k.sira}. sıra · ${TARAF[k.taraf] || k.taraf}`;
    tercih = { no, k };
    $('#ak-koltuk').hidden = false;
    $('#ak-koltuk-yazi').innerHTML = `Koltuk tercihin: <b>${no}</b> · ${esc((TARAF[k.taraf] || '').toLocaleLowerCase('tr'))}`;
  },
  durum(ne, no) {
    if (ne === 'iniyor') sonKoltuk = no;
    sahneKart.dataset.durum = ne;
    if (ne === 'acilis' || ne === 'genel') $('#sk-yukle').classList.add('bitti');
    if (ne === 'oturdu') $('#kk-kapat').focus({ preventScroll: true });
    if (ne === 'kalkiyor') odakKartta = kart.contains(document.activeElement);
    if (ne === 'genel' && sonKoltuk) {
      const b = $(`.isaret[aria-label^="Koltuk ${sonKoltuk},"]`), geri = odakKartta;
      sonKoltuk = null; odakKartta = false;
      // işaretler bir sonraki karede etkinleşir (inert kalkar); odak ondan sonra geri verilir
      if (b && geri) requestAnimationFrame(() => requestAnimationFrame(() => b.focus({ preventScroll: true })));
    }
    if (ne === 'oturdu' || ne === 'iniyor') {
      kart.hidden = false; requestAnimationFrame(() => kart.classList.add('acik'));
      $('#sk-geri').hidden = false;
      document.body.classList.add('koltukta');
      $('#sk-ipucu').classList.add('gizli');
    }
    if (ne === 'kalkiyor') {
      kart.classList.remove('acik'); setTimeout(() => { if (!kart.classList.contains('acik')) kart.hidden = true; }, 350);
      $('#sk-geri').hidden = true;
      document.body.classList.remove('koltukta');
    }
  },
});
kesit.hazir.kabin.catch((e) => { console.error(e); yukYazi.textContent = 'Kabin yüklenemedi'; });
$('#sk-geri').addEventListener('click', () => kesit.kalk());
$('#kk-kapat').addEventListener('click', () => kesit.kalk());
addEventListener('keydown', (e) => { if (e.key === 'Escape' && kesit.secili) kesit.kalk(); });
$('#ak-koltuk-sil').addEventListener('click', () => { tercih = null; $('#ak-koltuk').hidden = true; if (kesit.secili) kesit.kalk(); });
$('#sk-filtre').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#sk-filtre button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  kesit.filtre(b.dataset.tur);
});
// telefonda koltuk kartı alt sayfa: aşağı çekince kapanır
{
  let y0 = null;
  kart.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; }, { passive: true });
  kart.addEventListener('touchend', (e) => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 70) kesit.kalk(); y0 = null; }, { passive: true });
}
// «Kabine dön» / «Koltuğunu şimdiden seç»: telefonda paneli göster
for (const a of $$('a[href="#icerde"]')) a.addEventListener('click', (e) => {
  e.preventDefault();
  const hedef = matchMedia('(max-width: 1023px)').matches ? $('#yolculuk') : $('#icerde');
  scrollTo({ top: hedef.getBoundingClientRect().top + scrollY, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});

// ---------- Vitrin: yaklaşınca yükle ----------
{
  const kap = $('#vitrin-sahne');
  const io = new IntersectionObserver(async (l) => {
    if (!l[0].isIntersecting) return;
    io.disconnect();
    const { vitrinKur } = await import('./vitrin.js');
    vitrinKur({ tuval: $('#vitrin-tuval'), kap, dugmeler: $$('.vs-acilar button') });
  }, { rootMargin: '600px 0px' });
  io.observe(kap);
}

// ---------- Üst çubuk gölgesi ----------
const ust = $('#ust');
const ustDol = () => ust.classList.toggle('dolu', scrollY > 8);
addEventListener('scroll', ustDol, { passive: true }); ustDol();

// ---------- Başlat ----------
gunleriKur();
Promise.all([aramaKur(), fetch(adres('veri/hatlar.json')).then((r) => r.json())]).then(([, h]) => {
  HATLAR = h.hatlar;
  populerKur();
  hatListeKur();
  gozle();
});
gozle();
