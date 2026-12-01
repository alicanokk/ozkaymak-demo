/*
 * ozet-ek.js - Bilet özetine/bilet sayfasına ek: «Bu seferde sunulanlar» (ikram) ve yolculuk zaman çizelgesi.
 * Veri yalnız veri-ozellik.js (global OzkOzellik) içinden gelir; kaynaksız değer yazılmaz,
 * eksik olan [FİRMADAN ALINACAK] diye gösterilir. Global: OzkEk.
 */
(function (global) {
  'use strict';
  var YOK = '[FİRMADAN ALINACAK]';
  var V = function () { return global.OzkOzellik || {}; };
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function yok() { return '<span class="ek-yok" title="Firmadan alınacak">' + YOK + '</span>'; }

  var SIMGE = {
    'sicak-icecek': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 14h14v6a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6z"/><path d="M21 15h2.5a3 3 0 0 1 0 6H21"/><path d="M11 5c-1.4 1.6 1.4 2.6 0 4.5M16 5c-1.4 1.6 1.4 2.6 0 4.5"/></svg>',
    'soguk-icecek': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 9h16l-2 17H10z"/><path d="M9.2 15h13.6"/><path d="M17 9l3-6"/><rect x="12" y="17.5" width="4" height="4" rx="1"/></svg>',
    'tatli': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 16h18l-2 10H9z"/><path d="M6 16a6 5 0 0 1 4-5 5 5 0 0 1 12 0 6 5 0 0 1 4 5"/><path d="M16 6V3"/><path d="M12 20v3M16 20v3M20 20v3"/></svg>',
    'tuzlu': '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 6h12l2 20H8z"/><path d="M9.5 11h13"/><path d="M13 16l3 3 3-3M13 21l3 3 3-3"/></svg>'
  };
  var KISA = { 'sicak-icecek': 'Sıcak içecek', 'soguk-icecek': 'Soğuk içecek', 'tatli': 'Tatlı atıştırmalık', 'tuzlu': 'Tuzlu atıştırmalık' };

  function norm(s) {
    return String(s).toLowerCase().replace(/İ/g, 'i').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
      .replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]/g, '');
  }
  function baslik(s) {
    var t = String(s).toLocaleLowerCase('tr-TR').replace(/(^|[\s(\-\/])(\S)/g, function (m, a, b) { return a + b.toLocaleUpperCase('tr-TR'); });
    if (/^K\.karabek/i.test(t)) return 'Karabekir';
    return t.replace(/^İst\(/, 'İstanbul (');
  }
  function sureYaz(dk) {
    var s = Math.floor(dk / 60), m = dk % 60;
    return ((s ? s + ' sa ' : '') + (m ? m + ' dk' : '')).trim();
  }

  /* Hat taramasındaki ara duraklar; varış noktasından sonrasını (ve kendisini) kes. liste null = veri yok */
  function araDuraklar(u) {
    var m = V().molalar, k = m && m[u.nereden + '-' + u.nereye];
    if (!k || !k.araDuraklar) return { liste: null, k: k || null };
    var son = norm(u.nereye), out = [];
    for (var i = 0; i < k.araDuraklar.length; i++) {
      if (norm(k.araDuraklar[i]).indexOf(son) === 0) break;
      out.push(baslik(k.araDuraklar[i]));
    }
    return { liste: out, k: k };
  }

  function ikramHtml(d, kompakt) {
    var u = d.sefer, v = V();
    if (!u || !v.ikramlar) return '';
    var h = '<section class="ek-blok ek-ikram' + (kompakt ? ' ek-kompakt' : '') + '" aria-label="Bu seferde sunulanlar">' +
      '<div class="ek-baslik"><span class="ek-baslik-ad">Bu seferde sunulanlar</span></div>' +
      '<ul class="ek-ikram-liste">';
    v.ikramlar.forEach(function (x) {
      h += '<li><span class="ek-simge">' + (SIMGE[x.simge] || '') + '</span><span class="ek-ikram-ad">' + esc(KISA[x.simge] || x.ad) + '</span></li>';
    });
    h += '</ul>' +
      '<p class="ek-not">Sefer süresine (' + esc(sureYaz(u.sure)) + ') göre sıcak-soğuk içecek ve atıştırmalık ikram edilir. Kesin ikram kalemleri: ' + yok() + '</p>' +
      '<p class="ek-teyit">Genel ifadedir, firmadan teyit edilecek.</p></section>';
    return h;
  }

  function cizelgeHtml(d, kompakt) {
    var u = d.sefer, T = global.Ozk;
    if (!u) return '';
    var A = (T && T.sehir(u.nereden)) || { ad: u.nereden }, B = (T && T.sehir(u.nereye)) || { ad: u.nereye };
    var ara = araDuraklar(u), esn = u.ertesiGun > 0 ? '<small>+' + u.ertesiGun + ' gün</small>' : '';
    var h = '<section class="ek-blok ek-cizelge' + (kompakt ? ' ek-kompakt' : '') + '" aria-label="Yolculuk zaman çizelgesi">' +
      '<div class="ek-baslik"><span class="ek-baslik-ad">Yolculuk çizelgesi</span><span class="ek-baslik-sag">' + esc(sureYaz(u.sure)) + '</span></div>' +
      '<ol class="ek-zaman">';
    h += '<li class="ek-dur ek-kalkis"><span class="ek-saat">' + esc(u.kalkis) + '</span><div class="ek-ic"><b>Kalkış</b><span>' + esc(A.ad || u.nereden) + '</span></div></li>';
    h += '<li class="ek-dur ek-ara"><span class="ek-saat"></span><div class="ek-ic"><b>Ara duraklar</b>';
    if (ara.liste && ara.liste.length) {
      h += '<ul class="ek-cipler">' + ara.liste.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        '<span class="ek-kucuk">Yolcu alma ve indirme durakları; dinlenme molası değildir. Ara durak saatleri: ' + yok() + '</span>';
    } else if (ara.liste) {
      h += '<span class="ek-kucuk">Bu hatta ara durak yok.</span>';
    } else {
      h += '<span class="ek-kucuk">Ara durak bilgisi: ' + yok() + '</span>';
    }
    h += '</div></li>';
    h += '<li class="ek-dur ek-mola"><span class="ek-saat"></span><div class="ek-ic"><b>Mola</b><span class="ek-kucuk">Yeri ve süresi: ' + yok() + '</span></div></li>';
    h += '<li class="ek-dur ek-ikram-an"><span class="ek-saat"></span><div class="ek-ic"><b>İkram</b><span class="ek-kucuk">Zamanı: ' + yok() + '</span></div></li>';
    h += '<li class="ek-dur ek-varis"><span class="ek-saat">' + esc(u.varis) + esn + '</span><div class="ek-ic"><b>Varış</b><span>' + esc(B.ad || u.nereye) + '</span></div></li>';
    h += '</ol><p class="ek-teyit">Saatler örnektir. Ara duraklar firmanın sefer sorgusundan (02.12.2026) alındı; firmadan teyit edilecek.</p></section>';
    return h;
  }

  /* Özet panelinde (yolcu adımı): iki katlanır küçük satır; açık/kapalı durumu yeniden çizimde korunur */
  var ACIK = {};
  document.addEventListener('toggle', function (ev) {
    var t = ev.target;
    if (t && t.getAttribute && t.getAttribute('data-ek')) ACIK[t.getAttribute('data-ek')] = t.open;
  }, true);
  function katla(ad, ozet, ic) {
    return '<section class="ozet-bolum ek-ozet"><details class="ek-ac" data-ek="' + ad + '"' + (ACIK[ad] ? ' open' : '') + '>' +
      '<summary>' + ozet + '</summary>' + ic + '</details></section>';
  }
  function ozetHtml(d) {
    var u = d.sefer;
    if (!u) return '';
    return katla('ikram', '<span class="ek-ac-ad">Bu seferde sunulanlar</span><span class="ek-ac-ipucu">4 çeşit</span>', ikramHtml(d, true)) +
      katla('cizelge', '<span class="ek-ac-ad">Yolculuk çizelgesi</span><span class="ek-ac-ipucu">' + esc(u.kalkis) + ' &rarr; ' + esc(u.varis) + '</span>', cizelgeHtml(d, true));
  }
  /* Ödeme ve bilet sayfasında tam kart */
  function planHtml(d) {
    if (!d.sefer) return '';
    return '<section class="ek-plan-kart"><h2>Yolculuğunun planı</h2>' +
      '<p class="ek-alt">Kalkıştan varışa neler olacağını ve bu seferde nelerin sunulduğunu gör.</p>' +
      '<div class="ek-plan">' + cizelgeHtml(d, false) + ikramHtml(d, false) + '</div></section>';
  }

  global.OzkEk = { ikramHtml: ikramHtml, cizelgeHtml: cizelgeHtml, ozetHtml: ozetHtml, planHtml: planHtml, araDuraklar: araDuraklar };
})(window);
