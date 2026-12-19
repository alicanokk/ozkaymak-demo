// v6 «Seyahat Bilgileri»: Servislerimiz, Şubelerimiz, Yolcu Hakları.
// Veri: subeler.json + bilgiler.json (ikisi de gercek-site-envanter/betik/seyahat_veri_uret.py ile üretilir; elle düzenlenmez).
// Değerler kaynaktan birebir gösterilir: boş alan çizilmez, biçim düzeltilmez.
import { ustAltKur, esc, IKON, $, $$ } from '../js/ortak.js?v=20261219iy2';

ustAltKur();
// Ortak menüdeki ana sayfa bölüm bağlantıları (#hatlar vb.) bu sayfada ana sayfaya gitsin.
const ANA = new URL('../index.html', import.meta.url).href;
$$('header.ust a[href^="#"], #mobil-menu a[href^="#"], footer.alt a[href^="#"]').forEach((a) => { a.href = ANA + a.getAttribute('href'); });

const veri = (ad) => fetch(new URL(ad, import.meta.url)).then((r) => { if (!r.ok) throw new Error(ad + ' ' + r.status); return r.json(); });
const bilgiSoz = veri('bilgiler.json?v=20261216sy2');
let subeSoz = null;

// ---------- Sekmeler (adres çubuğundaki #servislerimiz | #subelerimiz | #yolcu-haklari) ----------
const SEKME = ['servislerimiz', 'subelerimiz', 'yolcu-haklari'];
function sekmeGoster() {
  const h = decodeURIComponent(location.hash.slice(1));
  const s = SEKME.includes(h) ? h : SEKME[0];
  $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== s; });
  $$('[data-sekme]').forEach((a) => { if (a.dataset.sekme === s) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (s === 'subelerimiz') subeKur();
}
addEventListener('hashchange', sekmeGoster);
sekmeGoster();

// ---------- Servislerimiz + Yolcu Hakları ----------
const telBagla = (metin) => esc(metin).replace(/\b0\d{3} \d{3} \d{2} \d{2}\b/g, (n) => `<a href="tel:${n.replace(/\D/g, '')}">${n}</a>`);

bilgiSoz.then((B) => {
  $('#sy-h-servis').textContent = B.servis_baslik;
  const sehir = $('#sy-sehir');
  sehir.innerHTML = B.servisler.map((v, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(v.ad)}</button>`).join('');
  const ciz = (i) => {
    const v = B.servisler[i];
    $('#sy-servis-ust').textContent = v.ust_metin;
    const bas = v.satirlar.slice(0, v.baslik_satir), gov = v.satirlar.slice(v.baslik_satir);
    // Hücreler kaynak tablodaki yapıyla: {m: metin, cs: colspan, rs: rowspan}
    const ek = (c) => (c.cs > 1 ? ` colspan="${c.cs}"` : '') + (c.rs > 1 ? ` rowspan="${c.rs}"` : '');
    const satir = (r, ust) => '<tr>' + r.map((c, k) => (ust ? `<th scope="${c.cs > 1 ? 'colgroup' : 'col'}"${ek(c)}${c.cs > 1 ? ' class="sy-grup-bas"' : ''}>${esc(c.m)}</th>` : k === 0 ? `<th scope="row"${ek(c)}>${esc(c.m)}</th>` : `<td${ek(c)}>${esc(c.m)}</td>`)).join('') + '</tr>';
    $('#sy-tablo-kap').innerHTML = `<table class="sy-tablo" data-servis="${esc(v.ad)}"><thead>${bas.map((r) => satir(r, true)).join('')}</thead><tbody>${gov.map((r) => satir(r, false)).join('')}</tbody></table>`;
    $('#sy-servis-not').innerHTML = v.notlar.map((n) => `<li>${telBagla(n)}</li>`).join('');
    $$('button', sehir).forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
  };
  sehir.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) ciz(+b.dataset.i); });
  ciz(0);

  $('#sy-h-yolcu').textContent = B.yolcu.baslik;
  $('#sy-yolcu').innerHTML = B.yolcu.paragraflar.map((p) => `<p>${esc(p)}</p>`).join('');
}).catch((e) => console.warn('Seyahat bilgileri yüklenemedi', e));

// ---------- Şubelerimiz ----------
// Arama: Türkçe büyük/küçük harf (İ/i, I/ı) doğru; işaretler katlanır (ığdır = IĞDIR = igdir).
const katla = (s) => String(s ?? '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/\s+/g, ' ').trim();
const ilAnahtar = (il) => (il ? il.toLocaleUpperCase('tr') : '');
const ILSIZ = 'İl belirtilmemiş';

function kart(s) {
  let h = `<article class="sy-sube" data-no="${s.no}"><h3 class="sy-sube-ad">${esc(s.ad)}</h3>`;
  if (s.adres) h += `<p class="sy-sube-adres">${IKON.konum}<span>${esc(s.adres)}</span></p>`;
  if (s.telefonlar.length) {
    h += '<ul class="sy-sube-tel">' + s.telefonlar.map((t) => `<li>${IKON.tel}${t.tel ? `<a href="${esc(t.tel)}">${esc(t.yazi)}</a>` : `<span>${esc(t.yazi)}</span>`}</li>`).join('') + '</ul>';
  }
  if (s.eposta.length) h += '<p class="sy-sube-eposta">' + s.eposta.map((e) => `<a href="mailto:${esc(e)}">${esc(e)}</a>`).join(' ') + '</p>';
  if (s.harita) h += `<a class="sy-harita" href="https://www.google.com/maps?q=${s.harita.enlem},${s.harita.boylam}" target="_blank" rel="noopener">${IKON.yol}<span>Haritada aç</span></a>`;
  return h + '</article>';
}

function subeKur() {
  if (subeSoz) return;
  subeSoz = veri('subeler.json?v=20261216sy2').then((V) => {
    $('#sy-h-sube').textContent = V.baslik;
    $('#sy-sube-aciklama').textContent = V.aciklama;
    const S = V.subeler.map((s) => ({ ...s, _k: katla([s.ad, s.il, s.adres, ...s.telefonlar.map((t) => t.yazi + ' ' + t.yazi.replace(/\D/g, '')), ...s.eposta].join(' ')), _il: ilAnahtar(s.il) }));
    const gruplar = new Map();
    for (const s of S) { if (!gruplar.has(s._il)) gruplar.set(s._il, []); gruplar.get(s._il).push(s); }
    const sirali = [...gruplar.keys()].sort((a, b) => (!a) - (!b) || a.localeCompare(b, 'tr'));
    const sec = $('#sy-il');
    sec.insertAdjacentHTML('beforeend', sirali.map((k) => `<option value="${esc(k || '-')}">${esc(k || ILSIZ)} (${gruplar.get(k).length})</option>`).join(''));
    const liste = $('#sy-liste'), sayi = $('#sy-sayi'), ara = $('#sy-ara');

    const ciz = () => {
      const q = katla(ara.value), il = sec.value === '-' ? '' : sec.value, ilVar = sec.value !== '';
      if (!q && !ilVar) {
        sayi.textContent = `${S.length} şube · ${sirali.length} başlık`;
        liste.innerHTML = sirali.map((k) => `<details class="sy-grup" data-il="${esc(k || '-')}"><summary><span>${esc(k || ILSIZ)}</span><small>${gruplar.get(k).length}</small></summary><div class="sy-grup-ic"></div></details>`).join('');
        return;
      }
      const sonuc = (ilVar ? gruplar.get(il) || [] : S).filter((s) => !q || q.split(' ').every((p) => s._k.includes(p)));
      sayi.textContent = sonuc.length ? `${sonuc.length} şube` : '';
      liste.innerHTML = sonuc.length
        ? `<div class="sy-izgara">${sonuc.map(kart).join('')}</div>`
        : `<div class="sy-bos"><p>Aramana uyan şube bulunamadı.</p><button type="button" class="dugme ikincil" data-temizle>Aramayı temizle</button></div>`;
    };
    // Katlanır grup ilk açıldığında çizilir (ilk yükte 188 kart DOM'a dökülmez).
    liste.addEventListener('toggle', (e) => {
      const d = e.target; if (!(d instanceof HTMLDetailsElement) || !d.open) return;
      const ic = $('.sy-grup-ic', d);
      if (!ic.childElementCount) { const k = d.dataset.il === '-' ? '' : d.dataset.il; ic.innerHTML = `<div class="sy-izgara">${(gruplar.get(k) || []).map(kart).join('')}</div>`; }
    }, true);
    liste.addEventListener('click', (e) => { if (e.target.closest('[data-temizle]')) { ara.value = ''; sec.value = ''; ciz(); ara.focus(); } });
    let bekle = 0;
    ara.addEventListener('input', () => { clearTimeout(bekle); bekle = setTimeout(ciz, 120); });
    sec.addEventListener('change', ciz);
    ciz();
  }).catch((e) => { subeSoz = null; console.warn('Şube listesi yüklenemedi', e); });
}
