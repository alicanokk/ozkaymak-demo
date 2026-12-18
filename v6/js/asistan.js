// Sesli asistan (2026-12-07): WhatsApp düğmesinin üstünde. Konuşarak ya da yazarak «Konya'dan Ankara'ya yarın» → seferler.
// Tarayıcıda çalışır (Web Speech API, tr-TR); sunucu ve anahtar yok. Anlamadığını WhatsApp'a / çağrı merkezine yönlendirir.
import { esc, sade, isoGun, biletAdresi, haritaVerisi, ILETISIM } from './ortak.js?v=20261218kr2';

// ---------- ses ayarları (tek yerden) ----------
// Klip (hazır mp3) çalma: sakin, yumuşak, kurumsal. Hız düşünce ses kalınlaşmasın diye preservesPitch açık.
const KLIP_HIZ = 0.94;          // 1 = kayıt hızı
const KLIP_SES = 0.9;           // 0..1 hedef ses düzeyi
const KLIP_GIRIS_MS = 150;      // ses 0'dan hedefe bu sürede çıkar
const KLIP_NEFES_MS = 120;      // klip başlayınca ilk bu kadar süre ses 0'da (play() gecikmesiz çağrılır)
const KLIP_SONU_PAYI_MS = 500;  // klip bitince yönlendirmeden önce küçük pay
const YONLENDIR_EN_AZ_MS = 2200; // sessizken (klip yok/çalmadı) yazıyı okutmak için en az bekleme
const YONLENDIR_EN_COK_MS = 6000; // klip hiç bitmezse üst sınır
// Yedek tarayıcı sesi
const YEDEK_HIZ = 0.92;
const YEDEK_TON = 1;
const YEDEK_SES = 0.9;
const YEDEK_ARA_MS = 250;       // cümleler arası duraklama

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const SENTEZ = window.speechSynthesis;
const SAYFA = new URL('../bilet/', import.meta.url).href;
const AYLAR = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];
const AY_AD = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['pazar', 'pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi'];
const GUN_AD = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const IK = {
  mik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg>',
  kulaklik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>',
  ses: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
  sessiz: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  kapat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

// ---------- metin ----------
const katla = (s) => String(s || '').toLocaleLowerCase('tr')
  .replace(/[çğıöşüâîû]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c]))
  .replace(/['’`´]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
const kacis = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- şehirler (hat verisinden) ----------
let H = null, SEHIR = []; // { ad, k } k = katlanmış
const TAKMA = { 'antep': 'Gaziantep', 'maras': 'Kahramanmaraş', 'esenler': 'İstanbul', 'alibeykoy': 'İstanbul', 'istanbul esenler': 'İstanbul', 'istanbul alibeykoy': 'İstanbul' };
function sehirleriKur(h) {
  H = h;
  const ad = new Set();
  for (const k of Object.keys(h.hat)) { ad.add(sade(k)); for (const x of h.hat[k]) ad.add(sade(x.v)); }
  SEHIR = [...ad].filter((a) => !/[.]/.test(a)).map((a) => ({ ad: a, k: katla(a) }));
  for (const [k, a] of Object.entries(TAKMA)) SEHIR.push({ ad: a, k });
  SEHIR.sort((a, b) => b.k.length - a.k.length);
}
const kalkislar = () => H ? Object.keys(H.hat).map(sade) : [];
const hatVar = (n, v) => !!H && Object.entries(H.hat).some(([k, l]) => sade(k) === n && l.some((x) => sade(x.v) === v));
const varislar = (n) => !H ? [] : [...new Set(Object.entries(H.hat).filter(([k]) => sade(k) === n).flatMap(([, l]) => l.map((x) => sade(x.v))))];

const EK_DEN = ['dan', 'den', 'tan', 'ten', 'ndan', 'nden'];
const EK_E = ['ya', 'ye', 'a', 'e', 'na', 'ne'];
const EKLER = [...EK_DEN, ...EK_E, 'da', 'de', 'ta', 'te', 'dir', 'yim', 'im', 'i', 'yi', 'u', 'yu', 'nin', 'nun', ''].sort((a, b) => b.length - a.length);
function sehirBul(t) {
  const bulunan = [], dolu = [];
  for (const s of SEHIR) {
    const re = new RegExp('(^|\\s)(' + kacis(s.k) + ')(' + EKLER.join('|') + ')(?=\\s|$)', 'g');
    let m;
    while ((m = re.exec(t))) {
      const bas = m.index + m[1].length, son = bas + m[2].length + m[3].length;
      if (dolu.some(([a, b]) => bas < b && son > a)) continue;
      dolu.push([bas, son]);
      const ek = m[3];
      bulunan.push({ ad: s.ad, yer: bas, rol: EK_DEN.includes(ek) ? 'nereden' : EK_E.includes(ek) ? 'nereye' : null });
    }
  }
  return bulunan.sort((a, b) => a.yer - b.yer);
}

// ---------- tarih ----------
function bugun() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function ekle(g) { const d = bugun(); d.setDate(d.getDate() + g); return d; }
function tarihBul(t) {
  if (/\b(bugun|bu gun|bu aksam|bu gece)\b/.test(t)) return ekle(0);
  if (/\b(obur gun|obir gun|ertesi gun|yarindan sonra)\b/.test(t)) return ekle(2);
  if (/\byarin/.test(t)) return ekle(1);
  let m = t.match(/\b(\d{1,2}) ?(?:i|si|u|su|ü|nci|inci|unda|inde|sinde|ında)? ?(ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)/);
  if (m) {
    const g = +m[1], ay = AYLAR.indexOf(m[2]);
    if (g >= 1 && g <= 31) { const b = bugun(); let d = new Date(b.getFullYear(), ay, g); if (d < b) d = new Date(b.getFullYear() + 1, ay, g); if (d.getDate() !== g) return null; return d; }
  }
  m = t.match(/\bayin (\d{1,2})/);
  if (m) { const g = +m[1], b = bugun(); if (g >= 1 && g <= 31) { let d = new Date(b.getFullYear(), b.getMonth(), g); if (d < b) d = new Date(b.getFullYear(), b.getMonth() + 1, g); if (d.getDate() !== g) return null; return d; } }
  const sira = [...GUNLER].map((g, i) => [g, i]).sort((a, b) => b[0].length - a[0].length);
  for (const [g, i] of sira) {
    if (new RegExp('\\b' + g + '(ya|ye|a|e|si|ki|gunu)?\\b').test(t)) {
      let fark = (i - bugun().getDay() + 7) % 7;
      if (/\b(haftaya|gelecek hafta|onumuzdeki hafta|sonraki hafta)\b/.test(t)) fark += 7;
      return ekle(fark);
    }
  }
  if (/\b(haftaya)\b/.test(t)) return ekle(7);
  return null;
}
const tarihYaz = (d) => `${d.getDate()} ${AY_AD[d.getMonth()]} ${GUN_AD[d.getDay()]}`;
const gunFarki = (d) => Math.round((d - bugun()) / 864e5);
const tarihSoyle = (d) => { const f = gunFarki(d); return (f === 0 ? 'bugün, ' : f === 1 ? 'yarın, ' : '') + tarihYaz(d); };

// ---------- niyet ----------
const NIYET = [
  ['takip', /\b(otobus\w* nerede|yolcum nerede|yolcum|otobusum|takip)/],
  ['iptal', /\b(iptal|iade|ertele|degistir|acik bilet|vazgec)/],
  ['pnr', /\b(pnr|e ?bilet|biletimi|bilet sorgula|biletim|rezervasyon|bilet kodu|bilet no)/],
  ['bagaj', /\b(bagaj|valiz|bavul|esya)/],
  ['evcil', /\b(kedi|kopek|evcil|hayvan)/],
  ['yht', /\b(tren|yht|aktarma)/],
  ['otel', /\b(otel|konaklama)/],
  ['koltuk', /\b(koltuk|cam kenari|3d|ucboyut)/],
  ['canli', /\b(temsilci|insan|canli|yetkili|musteri hizmet|cagri merkez|whatsapp|telefon|sikayet|gorusmek|operator)/],
  ['fiyat', /\b(fiyat|ucret|kac para|kac lira|ne kadar|indirim)/],
  ['sefer', /\b(sefer|saat|kacta|ne zaman|kalkis|bilet al|bilet|yolculuk|gitmek|gidecegim|donus)/],
  ['tesekkur', /\b(tesekkur|sagol|sag ol|eyvallah)/],
  ['selam', /\b(merhaba|selam|gunaydin|iyi gunler|iyi aksamlar|alo\b)/],
];
const niyetBul = (t) => (NIYET.find(([, re]) => re.test(t)) || [null])[0];

// ---------- arayüz ----------
const HIZLI_ILK = ['Bilet al', 'Sefer saatleri', 'E-biletimi bul', 'Otobüsüm nerede', 'Bilet iptali', 'Bagaj', 'Canlı destek'];
let kok, akis, hizli, durum, girdi, mik, sesBtn;
const depoOku = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };
const depoYaz = (k, v) => { try { localStorage.setItem(k, v); } catch (_) { /* depolama kapalı: tercih bu sayfada kalır */ } };
const SES_TERCIH = depoOku('ozk-asistan-ses'); // '1' / '0' / null (seçilmedi)
let sesAcik = SES_TERCIH !== '0'; // varsayılan açık; kullanıcı kapattıysa ('0') saygı görür
let tanima = null, dinliyor = false, sonGirdiSes = false, gitZaman = null, yonlendirmeNo = 0;
function yonlendirmeIptal() { yonlendirmeNo++; clearTimeout(gitZaman); }
const durumu = { nereden: null, nereye: null, tarih: null };

function kur() {
  const d = document.createElement('button');
  d.type = 'button'; d.className = 'as-dugme';
  d.setAttribute('aria-label', 'Sesli asistanı aç'); d.setAttribute('aria-haspopup', 'dialog'); d.setAttribute('aria-expanded', 'false');
  d.innerHTML = `${IK.kulaklik}<span>Sesli asistan</span><i class="as-nokta" aria-hidden="true"></i>`;
  const p = document.createElement('section');
  p.className = 'as-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Özkaymak sesli asistan'); p.setAttribute('aria-hidden', 'true');
  p.innerHTML = `
    <div class="as-bas">
      <span class="as-bas-ikon">${IK.kulaklik}</span>
      <div class="as-bas-yazi"><b>Sesli asistan</b><small>Konuşun ya da yazın, sizi hemen yönlendireyim.</small></div>
      <button type="button" class="as-ses" aria-pressed="${sesAcik}" aria-label="Sesli yanıt">${sesAcik ? IK.ses : IK.sessiz}</button>
      <button type="button" class="as-kapat" aria-label="Asistanı kapat">${IK.kapat}</button>
    </div>
    <div class="as-akis" aria-live="polite"></div>
    <div class="as-hizli" role="group" aria-label="Hızlı seçenekler"></div>
    <div class="as-durum" role="status"></div>
    <div class="as-alt">
      <form class="as-form"><input type="text" enterkeyhint="send" autocomplete="off" aria-label="Mesajınızı yazın" placeholder="Örn. Konya'dan Ankara'ya yarın"></form>
      <button type="button" class="as-mik" aria-label="Konuşmak için dokun">${IK.mik}</button>
    </div>
    <p class="as-not">Tanıtım demosu. Ses tanıma tarayıcının kendi hizmetiyle yapılır.</p>`;
  document.body.append(p, d);
  kok = p; akis = p.querySelector('.as-akis'); hizli = p.querySelector('.as-hizli'); durum = p.querySelector('.as-durum');
  girdi = p.querySelector('input'); mik = p.querySelector('.as-mik'); sesBtn = p.querySelector('.as-ses');
  if (!SR) { mik.hidden = true; }

  d.addEventListener('click', () => ac(d));
  p.querySelector('.as-kapat').addEventListener('click', () => kapat(d));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('as-acik')) kapat(d); });
  sesBtn.addEventListener('click', () => {
    sesAcik = !sesAcik; depoYaz('ozk-asistan-ses', sesAcik ? '1' : '0');
    sesDugmesi();
    if (!sesAcik) { klipDur(); sentezDur(); bekleyeniBitir(); }
  });
  p.querySelector('.as-form').addEventListener('submit', (e) => {
    e.preventDefault(); const v = girdi.value.trim(); if (!v) return;
    girdi.value = ''; sonGirdiSes = false; isle(v);
  });
  mik.addEventListener('click', () => (dinliyor ? dinlemeyiBitir() : dinle()));
  hizli.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    sonGirdiSes = false; yonlendirmeIptal();
    if (b.dataset.s === '__otel') { mesaj('as-mesaj--sen', esc(b.textContent)); return otelGoster(durumu.otelDurak); }
    if (b.dataset.s === '__git') { mesaj('as-mesaj--sen', esc(b.textContent)); return seferlereGit(); }
    if (b.dataset.s === '__tarih') { durumu.tarih = null; mesaj('as-mesaj--sen', 'Başka tarih'); return rotaIlerle(); }
    if (b.dataset.s === '__yeni') { sifirla(); mesaj('as-mesaj--sen', 'Yeni arama'); return bot('Nereden nereye yolculuk yapacaksınız?', ornekRotalar(), { sor: true, klip: 'nereden-nereye' }); }
    isle(b.textContent);
  });
}

let acildi = false;
function ac(d) {
  document.body.classList.add('as-acik'); kok.setAttribute('aria-hidden', 'false'); d.setAttribute('aria-expanded', 'true');
  if (!acildi) {
    acildi = true;
    bot('Özkaymak Turizm\'e hoş geldiniz. Nereden nereye yolculuk yapacaksınız?', HIZLI_ILK, { klip: 'karsilama-turizm' });
  }
  setTimeout(() => (SR ? mik : girdi).focus(), 50);
}
function kapat(d) {
  document.body.classList.remove('as-acik'); kok.setAttribute('aria-hidden', 'true'); d.setAttribute('aria-expanded', 'false');
  dinlemeyiBitir(); klipDur(); sentezDur(); yonlendirmeIptal();
  d.focus();
}

function mesaj(sinif, html) {
  const m = document.createElement('div'); m.className = 'as-mesaj ' + sinif; m.innerHTML = html;
  akis.appendChild(m); akis.scrollTop = akis.scrollHeight; return m;
}
function secenek(l) { hizli.innerHTML = (l || []).map((x) => `<button type="button">${esc(x)}</button>`).join(''); }
function bot(metin, secenekler, { html = null, sor = false, klip = null } = {}) {
  mesaj('as-mesaj--bot', html || esc(metin));
  secenek(secenekler);
  konus(metin, sor, klip);
}

// ---------- ses ----------
// En iyi Türkçe ses: doğal/çevrimiçi (Edge: Emel, Ahmet) > Google > diğerleri > Windows Tolga (robotik).
// Yalnız robotik ses varsa ve kullanıcı seçmediyse asistan sessiz başlar, yazıyla yanıtlar.
let trSes = null;
const sesPuani = (v) => /natural|online|neural|do[gğ]al/i.test(v.name) ? 3 : /google/i.test(v.name) ? 2 : /tolga|desktop/i.test(v.name) ? 0 : 1;
// Türkçe ses hiç yoksa trSes = null kalır: İngilizce sesle Türkçe okutulmaz, yalnız ekrana yazılır.
function sesSec() {
  if (!SENTEZ) return;
  const trTR = (v) => /^tr[-_]TR$/i.test(v.lang) ? 1 : 0;
  const l = SENTEZ.getVoices().filter((v) => /^tr/i.test(v.lang)).sort((a, b) => (sesPuani(b) - sesPuani(a)) || (trTR(b) - trTR(a)));
  trSes = l[0] || null;
}
function sesDugmesi() { if (sesBtn) { sesBtn.setAttribute('aria-pressed', String(sesAcik)); sesBtn.innerHTML = sesAcik ? IK.ses : IK.sessiz; } }
if (SENTEZ) { sesSec(); SENTEZ.addEventListener?.('voiceschanged', sesSec); }
// Önceden kaydedilmiş ElevenLabs klipleri (ses/asistan/<ad>.mp3). Klip yoksa yalnız iyi bir tarayıcı sesi varsa konuşur.
let calan = null;
// Konuşma yarıda kesilince (sessize alma, yeni konuşma, durdurma) bekleyen `bitince` hemen çalışsın diye saklanır; en çok bir kez.
let bekleyenBitir = null;
function bekleyeniBitir() { const f = bekleyenBitir; bekleyenBitir = null; if (f) f(); }
function klipDur() {
  if (!calan) return;
  const a = calan; calan = null; a.onended = null; a.onerror = null;
  clearTimeout(a._basla); clearInterval(a._giris);
  try { a.pause(); } catch (_) {}
  bekleyeniBitir();
}
let konusmaNo = 0;
function sentezDur() { konusmaNo++; if (SENTEZ) SENTEZ.cancel(); }
// Yedek ses: metin cümlelere bölünür, aralarına kısa duraklama konur; yeni konuşma/iptal gelince kuyruk silinir.
function tarayiciKonus(metin, dinleSonra, yalnizIyi) {
  if (!SENTEZ || !trSes || (yalnizIyi && sesPuani(trSes) < 1)) { dinleSonra(); return; }
  sentezDur();
  const no = konusmaNo;
  const parcalar = (metin.replace(/[→«»]/g, '').match(/[^.!?…]+[.!?…]*/g) || []).map((x) => x.trim()).filter(Boolean);
  let i = 0;
  const sonraki = () => {
    if (no !== konusmaNo) return;
    if (i >= parcalar.length) { dinleSonra(); return; }
    const u = new SpeechSynthesisUtterance(parcalar[i]);
    u.lang = 'tr-TR'; u.voice = trSes; u.rate = YEDEK_HIZ; u.pitch = YEDEK_TON; u.volume = YEDEK_SES;
    const bitti = () => { if (no !== konusmaNo) return; i++; if (i < parcalar.length) setTimeout(sonraki, YEDEK_ARA_MS); else sonraki(); };
    u.onend = bitti; u.onerror = bitti;
    SENTEZ.speak(u);
  };
  sonraki();
}
// bitince: konuşma (klip ya da yedek ses) bitince ya da hiç konuşulmayacaksa bir kez çağrılır.
function konus(metin, sonraDinle, klip, bitince) {
  let bitti = false;
  const bitir = () => { if (bitti) return; bitti = true; if (bekleyenBitir === bitir) bekleyenBitir = null; if (bitince) bitince(); };
  const dinleSonra = () => { bitir(); if (sonraDinle && sonGirdiSes && SR && document.body.classList.contains('as-acik')) setTimeout(dinle, 250); };
  klipDur(); sentezDur();
  if (bitince) bekleyenBitir = bitir;
  if (!sesAcik) { dinleSonra(); return; }
  if (!klip) { tarayiciKonus(metin, dinleSonra, true); return; }
  let a;
  try { a = new Audio(new URL('../ses/asistan/' + klip + '.mp3?v=20261207turizm', import.meta.url)); } catch (_) { tarayiciKonus(metin, dinleSonra, false); return; }
  calan = a;
  try { a.defaultPlaybackRate = KLIP_HIZ; a.playbackRate = KLIP_HIZ; } catch (_) {}
  try { a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true; } catch (_) {}
  const sesYaz = (v) => { try { a.volume = v; } catch (_) {} }; // iOS'ta volume salt okunur: sessizce etkisiz
  sesYaz(0);
  const dus = () => { if (calan !== a) return; calan = null; a.onended = null; a.onerror = null; clearInterval(a._giris); tarayiciKonus(metin, dinleSonra, false); };
  a.onended = () => { if (calan === a) calan = null; clearInterval(a._giris); dinleSonra(); };
  a.onerror = dus;
  const p = a.play(); // gecikmesiz, kullanıcı dokunuşuyla aynı çağrı yığınında (iOS)
  if (p && p.catch) p.catch(dus);
  const t0 = performance.now();
  a._giris = setInterval(() => {
    if (calan !== a) { clearInterval(a._giris); return; }
    const k = Math.min(1, Math.max(0, (performance.now() - t0 - KLIP_NEFES_MS) / KLIP_GIRIS_MS));
    sesYaz(KLIP_SES * k);
    if (k >= 1) clearInterval(a._giris);
  }, 20);
}
// Klip bitene kadar bekleyip sayfaya geçer (klip kesilmesin); en az/en çok süre sınırlı.
function konusupGit(metin, klip, adres, sessizMs) {
  yonlendirmeIptal();
  const no = yonlendirmeNo, t0 = performance.now();
  const git = () => { if (no !== yonlendirmeNo) return; yonlendirmeIptal(); location.href = adres; }; // en çok bir kez: sayaç artar, bekleyen zamanlayıcı ve geç gelen bitince etkisiz kalır
  if (!sesAcik) { konus(metin, false, klip); gitZaman = setTimeout(git, sessizMs); return; }
  gitZaman = setTimeout(git, YONLENDIR_EN_COK_MS);
  konus(metin, false, klip, () => {
    if (no !== yonlendirmeNo) return;
    clearTimeout(gitZaman);
    gitZaman = setTimeout(git, Math.max(KLIP_SONU_PAYI_MS, YONLENDIR_EN_AZ_MS - (performance.now() - t0)));
  });
}
function dinle() {
  if (!SR || dinliyor) return;
  yonlendirmeIptal();
  klipDur(); sentezDur();
  tanima = new SR(); tanima.lang = 'tr-TR'; tanima.interimResults = true; tanima.maxAlternatives = 1; tanima.continuous = false;
  let son = '';
  tanima.onresult = (e) => {
    let ara = '';
    for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) son += e.results[i][0].transcript; else ara += e.results[i][0].transcript; }
    durum.textContent = (son + ara) ? '«' + (son + ara) + '»' : 'Dinliyorum…';
  };
  tanima.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') durum.textContent = 'Mikrofon izni yok. Adres çubuğundan izin verebilir ya da yazarak sorabilirsiniz.';
    else if (e.error === 'no-speech') durum.textContent = 'Ses gelmedi. Tekrar dokunabilir ya da yazabilirsiniz.';
    else durum.textContent = 'Ses alınamadı. Yazarak da sorabilirsiniz.';
  };
  tanima.onend = () => {
    dinliyor = false; kok.classList.remove('as-dinliyor'); mik.setAttribute('aria-label', 'Konuşmak için dokun');
    if (son.trim()) { durum.textContent = ''; sonGirdiSes = true; isle(son.trim()); }
    else if (durum.textContent === 'Dinliyorum…') durum.textContent = '';
  };
  try { tanima.start(); } catch (_) { return; }
  dinliyor = true; kok.classList.add('as-dinliyor'); mik.setAttribute('aria-label', 'Dinlemeyi bitir'); durum.textContent = 'Dinliyorum…';
}
function dinlemeyiBitir() { if (tanima && dinliyor) { try { tanima.stop(); } catch (_) {} } }

// ---------- konuşma akışı ----------
function sifirla() { durumu.nereden = durumu.nereye = durumu.tarih = null; durumu.otelDurak = durumu.adres = null; }
function isle(ham) {
  yonlendirmeIptal();
  mesaj('as-mesaj--sen', esc(ham));
  const t = katla(ham);
  const sehirler = sehirBul(t);
  const tarih = tarihBul(t);
  const niyet = niyetBul(t);
  // Konaklama sorusuna («Konaklayacak yeriniz var mı?») sesli/yazılı yanıt. Sıra önemli:
  // 1) açık ret (gerek yok, istemiyorum, seferlere geç) 2) açık istek (göster, otel, yerim yok) 3) tek kelime: hayır/yok = yer yok → oteller, evet/var = yer var → seferler
  if (durumu.otelDurak && !sehirler.length && !tarih) {
    const durak = durumu.otelDurak;
    if (/\b(gerek yok|gerekmiyor|istemiyorum|istemiyoruz|istemem|lazim degil|ihtiyac\w* yok|gostermeyin|otelim var|otelde kal\w*|seferler\w*|devam|gec(elim|in|iyorum)?|yerim var|kalacak yer(im)? var)\b/.test(t)) { durumu.otelDurak = null; return seferlereGit(); }
    if (/\b(goster\w*|otel\w*|isterim|olur|bak(ayim|alim)?|yerim yok|yer yok|kalacak yer(im)? yok)\b/.test(t)) return otelGoster(durak);
    if (/\b(hayir|yok)\b/.test(t)) return otelGoster(durak);
    if (/\b(evet|var)\b/.test(t)) { durumu.otelDurak = null; return seferlereGit(); }
  }

  if (niyet === 'pnr') {
    bot('E-biletini PNR kodun ve telefon numaranla hemen bulabilirsin.', ['Bilet al', 'Canlı destek'],
      { html: `E-biletini PNR kodun ve telefon numaranla hemen bulabilirsin. <a href="${SAYFA}sorgula.html">E-biletimi bul →</a>`, klip: 'pnr' });
    return;
  }
  {
    const bilinmeyen = ham.match(/([A-ZÇĞİÖŞÜ][a-zçğıöşü]+)['’](ya|ye|a|e|dan|den|tan|ten)\b/);
    if (bilinmeyen && !SEHIR.some((s) => s.k === katla(bilinmeyen[1])) && !/ozkaymak/.test(katla(bilinmeyen[1]))) {
      const yon = /^(d|t)/.test(bilinmeyen[2]) ? 'nereden' : 'nereye';
      rotaGuncelle(sehirler.filter((x) => x.rol !== yon), tarih);
      durumu[yon] = null;
      return bot(`${bilinmeyen[1]} hat listemizde görünmüyor. ${yon === 'nereden' ? 'Nereden yola çıkacaksın?' : 'Nereye gideceksin?'} Çağrı merkezimiz de yardımcı olur.`, yon === 'nereden' ? ['Konya', 'Ankara', 'İstanbul', 'İzmir'] : ['Ankara', 'İstanbul', 'Antalya', 'Canlı destek'], { sor: true, klip: 'sehir-yok' });
    }
  }
  if ((sehirler.length || tarih) && !['otel', 'iptal', 'pnr', 'takip', 'bagaj', 'evcil', 'canli'].includes(niyet)) { rotaGuncelle(sehirler, tarih); return rotaIlerle(); }
  switch (niyet) {
    case 'takip': return bot('Otobüsünün nerede olduğunu PNR koduyla, yakınınınkini ise kalkış saatini seçerek görebilirsin.', ['Otobüsüm nerede', 'Yolcum nerede', 'Canlı destek'],
      { html: `Otobüsünün nerede olduğunu PNR koduyla, yakınınınkini ise kalkış saatini seçerek görebilirsin. <a href="${SAYFA}takip.html${/yolcum/.test(t) ? '?sekme=yolcum' : ''}">${/yolcum/.test(t) ? 'Yolcum nerede' : 'Otobüsüm nerede'} →</a>`, klip: 'takip' });
    case 'iptal': return bot('E-bilet kalkıştan 3 saat öncesine kadar iptal edilebilir. Açık bilet 6 ay geçerlidir. İptal için çağrı merkezimiz yardımcı olur.', ['E-biletimi bul', 'Canlı destek', 'Bilet al'], { klip: 'iptal' });
    case 'bagaj': return bot('Bilet alırken yolcu bilgilerinden sonra ek bagaj ekleyebilirsin. Ayrıntı için çağrı merkezimize sorabilirsin.', ['Bilet al', 'Canlı destek'], { klip: 'bagaj' });
    case 'evcil': return bot('Evcil hayvanla yolculuk için en doğru bilgiyi çağrı merkezimiz verir.', ['Canlı destek', 'Bilet al'], { klip: 'evcil' });
    case 'yht': return bot('Ankara ve İstanbul\'dan hızlı trenle Konya\'ya gelip Özkaymak\'a aktarma yapabilirsin. Seydişehir, Manavgat, Alanya ve Antalya\'ya otobüsle devam edersin.', ['Bilet al', 'Canlı destek'],
      { html: 'Ankara ve İstanbul\'dan hızlı trenle Konya\'ya gelip Özkaymak\'a aktarma yapabilirsin. Seydişehir, Manavgat, Alanya ve Antalya\'ya otobüsle devam edersin. <a href="#04-yht">Bağlantıyı gör →</a>', klip: 'yht' });
    case 'otel': if (sehirler.length && OTEL && OTEL.yakin(sehirler[sehirler.length - 1].ad).length) return otelGoster(sehirler[sehirler.length - 1].ad);
      return bot('Konya, Antalya, Kemer ve Alanya\'da yedi Özkaymak oteli var.', ['Bilet al', 'Canlı destek'],
      { html: 'Konya, Antalya, Kemer ve Alanya\'da yedi Özkaymak oteli var. <a href="#s07-oteller">Otelleri gör →</a>', klip: 'otel' });
    case 'koltuk': return bot('Koltuğunu otobüsün içinde gezerek seçebilirsin. Önce nereden nereye gideceğini söyle.', ['Bilet al'], { sor: true, klip: 'koltuk' });
    case 'canli': return bot(`Çağrı merkezimiz: ${ILETISIM.cagri}. WhatsApp'tan da yazabilirsin.`, ['Bilet al', 'E-biletimi bul'],
      { html: `Çağrı merkezimiz: <a href="${ILETISIM.cagriTel}">${esc(ILETISIM.cagri)}</a>. <a href="${ILETISIM.wa1Bag}" target="_blank" rel="noopener">WhatsApp'tan yaz →</a>`, klip: 'canli' });
    case 'fiyat': return bot('Fiyat sefere göre değişir. Nereden nereye gideceksin?', ornekRotalar(), { sor: true, klip: 'fiyat' });
    case 'tesekkur': return bot('Rica ederim. İyi yolculuklar!', HIZLI_ILK, { klip: 'tesekkur' });
    case 'selam': return bot('Merhaba! Nereden nereye yolculuk yapacaksınız?', ornekRotalar(), { sor: true, klip: 'selam' });
    case 'sefer': return rotaIlerle();
  }
  bot('Tam anlayamadım. Şöyle diyebilirsin: «Konya\'dan Ankara\'ya yarın».', HIZLI_ILK, { sor: true, klip: 'anlamadim' });
}
function ornekRotalar() { return ['Konya → Ankara', 'Konya → İstanbul', 'Ankara → Antalya', 'İzmir → Konya']; }

function rotaGuncelle(sehirler, tarih) {
  if (tarih) durumu.tarih = tarih;
  if (!sehirler.length) return;
  const n = sehirler.find((s) => s.rol === 'nereden'), v = sehirler.find((s) => s.rol === 'nereye');
  const rolsuz = sehirler.filter((s) => !s.rol);
  if (n) durumu.nereden = n.ad;
  if (v) durumu.nereye = v.ad;
  if (!n && !v) {
    if (rolsuz.length >= 2) { durumu.nereden = rolsuz[0].ad; durumu.nereye = rolsuz[1].ad; }
    else if (rolsuz.length === 1) { if (!durumu.nereden) durumu.nereden = rolsuz[0].ad; else durumu.nereye = rolsuz[0].ad; }
  } else if (rolsuz.length) {
    if (!n && !durumu.nereden) durumu.nereden = rolsuz[0].ad;
    else if (!v && !durumu.nereye) durumu.nereye = rolsuz[0].ad;
  }
  if (durumu.nereden && durumu.nereden === durumu.nereye) durumu.nereye = null;
}
function rotaIlerle() {
  const { nereden, nereye, tarih } = durumu;
  if (nereden && !kalkislar().includes(nereden)) {
    durumu.nereden = null;
    return bot(`${nereden} çıkışlı seferimiz yok. Kalkış noktalarımız: ${[...new Set(kalkislar())].join(', ')}. Nereden yola çıkacaksın?`, ['Konya', 'Ankara', 'İstanbul', 'İzmir'], { sor: true, klip: 'kalkis-yok' });
  }
  if (!nereden && !nereye) return bot('Nereden nereye yolculuk yapacaksınız?', ornekRotalar(), { sor: true, klip: 'nereden-nereye' });
  if (!nereden) return bot(`${nereye} için nereden yola çıkacaksın?`, kalkislar().filter((k) => hatVar(k, nereye)).slice(0, 5), { sor: true, klip: 'nereden' });
  if (!nereye) return bot(`${nereden}'dan nereye gideceksin?`.replace(/'dan/, ekAblatif(nereden)), varislar(nereden).filter((x) => ['Ankara', 'İstanbul', 'İzmir', 'Antalya', 'Konya', 'Alanya', 'Adana', 'Mersin'].includes(x)).slice(0, 5), { sor: true, klip: 'nereye' });
  if (!hatVar(nereden, nereye)) {
    const v = nereye; durumu.nereye = null;
    return bot(`${nereden}${ekAblatif(nereden)} ${v}${ekDatif(v)} doğrudan seferimiz yok. Başka bir yer söyler misin? Çağrı merkezimiz de aktarmalı yolları anlatabilir.`, ['Canlı destek', ...varislar(nereden).slice(0, 3)], { sor: true, klip: 'sefer-yok' });
  }
  if (!tarih) return bot('Hangi gün gideceksin?', ['Bugün', 'Yarın', GUN_AD[ekle(2).getDay()], 'Cuma', 'Cumartesi'], { sor: true, klip: 'hangi-gun' });
  const adres = biletAdresi({ nereden, nereye, tarih: isoGun(tarih) });
  const ozet = `${nereden} → ${nereye}`;
  const otelVar = !!(OTEL && OTEL.yakin(nereye).length);
  const metin = `${nereden}${ekAblatif(nereden)} ${nereye}${ekDatif(nereye)}, ${tarihSoyle(tarih)} için ${otelVar ? 'seferler hazır' : 'seferleri açıyorum'}.`;
  mesaj('as-mesaj--bot', esc(metin));
  const kart = document.createElement('div'); kart.className = 'as-kart';
  kart.innerHTML = `<div class="as-kart-yazi"><b>${esc(ozet)}</b>${esc(tarihYaz(tarih))}</div><a href="${esc(adres)}">Seferleri gör</a>`;
  akis.appendChild(kart); akis.scrollTop = akis.scrollHeight;
  secenek(['Başka tarih', 'Yeni arama']);
  hizli.querySelectorAll('button').forEach((b, i) => { b.dataset.s = i === 0 ? '__tarih' : '__yeni'; });
  durumu.adres = adres;
  // Varışta Özkaymak oteli varsa önce konaklama sorulur; yönlendirme yolcunun cevabını bekler.
  const yakindaki = OTEL ? OTEL.yakin(nereye) : [];
  if (yakindaki.length) {
    const durak = OTEL.durakAdi(nereye);
    durumu.otelDurak = durak;
    const soru = `${OTEL.datif(durak)} gidiyorsunuz. Konaklayacak yeriniz var mı? Yoksa size Özkaymak otellerini göstereyim.`;
    mesaj('as-mesaj--bot', esc(soru));
    secenek(['Otelleri göster', 'Yerim var, seferlere geç', 'Başka tarih']);
    hizli.querySelectorAll('button').forEach((b, i) => { b.dataset.s = ['__otel', '__git', '__tarih'][i]; });
    akis.scrollTop = akis.scrollHeight;
    konus(metin + ' ' + soru, true, KONAKLAMA_KLIP[OTEL.durakAdi(nereye)] || null);
    return;
  }
  durumu.otelDurak = null;
  konusupGit(metin, 'aciyorum', adres, 2200);
}
function seferlereGit() {
  if (!durumu.adres) return rotaIlerle();
  const adres = durumu.adres;
  const m = 'Seferleri açıyorum. İyi yolculuklar!';
  mesaj('as-mesaj--bot', esc(m)); secenek([]);
  konusupGit(m, 'aciyorum', adres, 900);
}
// Varış yakınındaki Özkaymak otelleri (bilet/oteller.js): fotoğraf, yer, uzaklık, oda ayır / ara, WhatsApp
function otelGoster(ad) {
  const durak = OTEL.durakAdi(ad), l = OTEL.yakin(durak);
  durumu.otelDurak = null;
  const tarihYazi = durumu.tarih ? tarihYaz(durumu.tarih) : '';
  const baslik = `${OTEL.yerIfade(durak, l)}ki Özkaymak otelleri:`;
  mesaj('as-mesaj--bot', esc(baslik));
  const kap = document.createElement('div'); kap.className = 'as-oteller';
  kap.innerHTML = l.map((x) => `
    <div class="as-otel">
      <img src="${esc(OTEL.fotoAdres(x.o))}" alt="" width="96" height="96" loading="lazy" decoding="async">
      <div class="as-otel-yazi"><b>${esc(x.o.tamAd)}</b><span>${esc(x.o.yer)} · ${esc(OTEL.uzaklikYaz(x, durak))}</span>
        <div class="as-otel-eylem">${x.o.rezervasyon ? `<a href="${esc(x.o.rezervasyon)}" target="_blank" rel="noopener">Oda ayır ↗</a>` : `<a href="${esc(x.o.telBag)}">Ara: ${esc(x.o.tel)}</a>`}<a class="ikincil" href="${esc(OTEL.waAdres(x.o, durak, tarihYazi))}" target="_blank" rel="noopener">WhatsApp</a></div>
      </div>
    </div>`).join('');
  akis.appendChild(kap); akis.scrollTop = akis.scrollHeight;
  const sec = durumu.adres ? ['Seferlere geç', 'Yeni arama'] : ['Bilet al', 'Canlı destek'];
  secenek(sec);
  if (durumu.adres) hizli.querySelectorAll('button').forEach((b, i) => { b.dataset.s = i === 0 ? '__git' : '__yeni'; });
  konus('İşte otellerimiz. Oda ayırmak için otelin sayfasını açabilir ya da WhatsApp\'tan sorabilirsiniz.', false, 'oteller');
}
// Türkçe ek uyumu (son ünlü ve sert ünsüz)
// Son ünlü katlanmadan bakılır: ö/ü ince ünlüdür (Ürgüp'ten, Bolu'dan).
function sonUnlu(s) { const m = String(s).toLocaleLowerCase('tr').match(/[aeıioöuü](?=[^aeıioöuü]*$)/); return m ? m[0] : 'a'; }
const kalin = (s) => 'aıou'.includes(sonUnlu(s));
function ekAblatif(s) { const sert = /[çfhkpsştç]$/i.test(s.toLocaleLowerCase('tr')); return "'" + (sert ? 't' : 'd') + (kalin(s) ? 'an' : 'en'); }
function ekDatif(s) { const l = s.toLocaleLowerCase('tr'); const unluSon = /[aeıioöuü]$/.test(l); return "'" + (unluSon ? 'y' : '') + (kalin(s) ? 'a' : 'e'); }

const OTEL = window.OzkOtel || null;
// Varış durağına özel kayıtlı konaklama sorusu (ses/asistan/konaklama-*.mp3)
const KONAKLAMA_KLIP = {"Alanya": "konaklama-alanya", "Antalya": "konaklama-antalya", "Kemer": "konaklama-kemer", "Konya": "konaklama-konya", "Mahmutlar": "konaklama-mahmutlar", "Manavgat": "konaklama-manavgat", "Serik": "konaklama-serik"};
haritaVerisi().then(sehirleriKur).catch((e) => console.warn('asistan: hat verisi', e));
kur();
sesSec();
