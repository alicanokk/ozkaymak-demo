/* =====================================================================
   v6-ref: referans görüntü katmanı
   - «Dış görünüm 360°»: 3D gövde yerine 4 referans açı (sürükle / oklar / klavye, yumuşak geçiş)
   - «Otobüsü gez»: 4 dış açı + kabin koridor + şoför, kendiliğinden döner; dokununca durur
   - Koltuktayken «Öne bak» = şoför (06), «Koridora bak» = koridor (05)
   Koltuk planı, seçim ve bilet akışı 3D sayfada olduğu gibi kalır.
   ===================================================================== */
(function () {
  'use strict';
  var sahne = document.getElementById('sahne'), gor = document.getElementById('gor'), bakis = document.getElementById('bakis');
  if (!sahne || !gor) return;

  /* dönüş sırası (görüntüden): ön-sol → ön-sağ → arka-sağ → arka-sol */
  var DIS = [
    { ad: 'dis-on-sag', alt: 'Otobüs, ön sağ çapraz' },
    { ad: 'dis-arka-sag', alt: 'Otobüs, arka sağ çapraz' },
    { ad: 'dis-arka-sol', alt: 'Otobüs, arka sol çapraz' },
    { ad: 'dis-on-sol', alt: 'Otobüs, ön sol çapraz' }
  ];
  var KAB = { koridor: { ad: 'kabin-koridor', alt: 'Kabin: koridor boyunca koltuklar' }, sofor: { ad: 'kabin-sofor', alt: 'Kabin: şoför yeri ve ön bölüm' } };
  var KOK = 'ref/';

  var kat = document.createElement('div');
  kat.className = 'ref-katman'; kat.id = 'refKatman'; kat.setAttribute('aria-hidden', 'true');
  kat.innerHTML =
    '<button class="ref-ok sol" type="button" aria-label="Önceki açı"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button class="ref-ok sag" type="button" aria-label="Sonraki açı"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
    '<div class="ref-noktalar" role="group" aria-label="Açı"></div>' +
    '<button class="ref-kapat" type="button">3D görünüme dön</button>';
  var canvas = document.getElementById('cv');
  sahne.insertBefore(kat, canvas ? canvas.nextSibling : sahne.firstChild);

  function resim(o, sinif) {
    var im = document.createElement('img');
    im.className = sinif; im.alt = o.alt; im.decoding = 'async'; im.draggable = false;
    im.width = 1920; im.height = 1080; im.dataset.src = KOK + o.ad + '.webp';
    kat.insertBefore(im, kat.firstChild);
    return im;
  }
  var disImg = DIS.map(function (o) { return resim(o, 'dis'); });
  var kabImg = { koridor: resim(KAB.koridor, 'kab'), sofor: resim(KAB.sofor, 'kab') };
  function yukle(im) { if (!im.getAttribute('src')) im.src = im.dataset.src; }
  var noktalar = kat.querySelector('.ref-noktalar');
  DIS.forEach(function (o, i) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', o.alt); b.dataset.i = i; noktalar.appendChild(b); });

  var R = { acik: false, tip: null, i: 0, kab: null, tur: null, kestirme: false, pan: { x: 50, y: 50 } };

  /* geçiş beyazdan geçer: eski kare söner, sonra yenisi belirir; iki otobüs hiçbir an üst üste görünmez */
  var gecisTm = null;
  function goster(im) {
    var hepsi = [].slice.call(kat.querySelectorAll('img')), acikOlan = hepsi.filter(function (x) { return x.classList.contains('on'); });
    if (gecisTm) { clearTimeout(gecisTm); gecisTm = null; }
    /* hâlâ sönmekte olan kare varsa (hızlı ardışık tıklama) yeni kare onun bitmesini bekler */
    var sonen = hepsi.some(function (x) { return x !== im && parseFloat(getComputedStyle(x).opacity) > 0.01; });
    if (!im || (!acikOlan.length && !sonen) || (acikOlan.length === 1 && acikOlan[0] === im && !sonen)) {
      hepsi.forEach(function (x) { x.classList.toggle('on', x === im); }); return;
    }
    hepsi.forEach(function (x) { x.classList.remove('on'); });
    gecisTm = setTimeout(function () { gecisTm = null; im.classList.add('on'); }, 260);
  }
  function gorBas(g) {
    var bs = gor.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute('data-g') === g));
  }
  function bakisBas(ad) {
    if (!bakis) return;
    var bs = bakis.querySelectorAll('[data-b]');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-b') === ad);
  }
  function ac(tip) {
    R.acik = true; R.tip = tip;
    kat.classList.add('acik'); kat.setAttribute('aria-hidden', 'false');
    kat.classList.toggle('dis-mod', tip === 'dis');
    kat.classList.toggle('kabin', tip === 'kabin');
    sahne.classList.add('ref-acik');
    sahne.classList.toggle('ref-dis', tip === 'dis');
    sahne.classList.toggle('ref-kabin', tip === 'kabin');
    if (typeof uyan === 'function') uyan();
  }
  function kapat() {
    turDur();
    R.acik = false; R.tip = null; R.kab = null; R.kestirme = false;
    kat.classList.remove('acik', 'dis-mod', 'kabin', 'kayar', 'suruk'); kat.setAttribute('aria-hidden', 'true');
    sahne.classList.remove('ref-acik', 'ref-dis', 'ref-kabin', 'ref-sakin');
    goster(null);
  }

  /* ---------- dış: 4 açı ---------- */
  function disGit(i) {
    R.i = (i % DIS.length + DIS.length) % DIS.length;
    var im = disImg[R.i]; yukle(im);
    yukle(disImg[(R.i + 1) % DIS.length]); yukle(disImg[(R.i + DIS.length - 1) % DIS.length]);
    goster(im);
    var ns = noktalar.querySelectorAll('button');
    for (var k = 0; k < ns.length; k++) ns[k].classList.toggle('on', k === R.i);
  }
  function disAc(i) { ac('dis'); disGit(i == null ? R.i : i); gorBas('dis'); }

  /* ---------- kabin: 05 / 06 ---------- */
  function panUygula() {
    if (!R.kab) return;
    kabImg[R.kab].style.objectPosition = R.pan.x.toFixed(2) + '% ' + R.pan.y.toFixed(2) + '%';
  }
  function tasma() {   /* görüntü cover ile taşıyorsa hangi eksende */
    var w = kat.clientWidth || innerWidth, h = kat.clientHeight || innerHeight, oran = 1920 / 1080, eo = w / h;
    return { x: eo < oran - 0.01, y: eo > oran + 0.01, pxX: Math.max(0, h * oran - w), pxY: Math.max(0, w / oran - h) };
  }
  function kabinAc(ad) {
    ac('kabin'); R.kab = ad; R.pan = { x: 50, y: 50 };
    var im = kabImg[ad]; yukle(im); panUygula(); goster(im);
    var t = tasma(); kat.classList.toggle('kayar', t.x || t.y);
    if (t.x || t.y) ipucu();
    bakisBas(ad === 'sofor' ? 'on' : 'koridor');
  }

  var ipTm = null, ipEl = document.createElement('div');
  ipEl.className = 'ref-ipucu'; ipEl.textContent = 'Sürükle: kabinin geri kalanını gör'; kat.appendChild(ipEl);
  function ipucu() { ipEl.classList.add('goster'); clearTimeout(ipTm); ipTm = setTimeout(function () { ipEl.classList.remove('goster'); }, 2600); }

  /* kabin karesinde düğmeler 2,5 sn hareketsizlikte söner: kare tamamen açık kalır; fare/dokunuşla geri gelir */
  /* dışta da aynı: hareketsizlikte üst bar, görünüm çubuğu, oklar ve noktalar söner (kare referansla aynı kalır) */
  var sakinTm = null, uyandiAn = 0;
  function uyan(e) {
    if (sahne.classList.contains('ref-sakin')) {
      sahne.classList.remove('ref-sakin');
      if (e && (e.type === 'pointerdown' || e.type === 'touchstart')) uyandiAn = Date.now();   /* bu dokunuş yalnız uyandırır */
    }
    clearTimeout(sakinTm);
    if (R.acik && !R.tur) sakinTm = setTimeout(function () { if (R.acik && !R.tur) sahne.classList.add('ref-sakin'); }, 2500);
  }
  ['pointermove', 'pointerdown', 'keydown', 'touchstart'].forEach(function (ad) { addEventListener(ad, uyan, { passive: true, capture: true }); });
  /* sönükken gelen dokunuşun tıklaması hiçbir düğmeye gitmez */
  addEventListener('click', function (e) { if (uyandiAn && Date.now() - uyandiAn < 700) { uyandiAn = 0; e.stopPropagation(); e.preventDefault(); } }, true);

  /* ---------- Otobüsü gez: 6 kare kendiliğinden ---------- */
  var TUR = [{ d: 0 }, { d: 1 }, { d: 2 }, { d: 3 }, { k: 'koridor' }, { k: 'sofor' }];
  function turAdim(n) {
    if (n >= TUR.length) { R.tur = null; disAc(0); gorBas('dis'); return; }
    var a = TUR[n];
    if (a.k) { ac('kabin'); R.kab = a.k; R.pan = { x: 50, y: 50 }; yukle(kabImg[a.k]); panUygula(); goster(kabImg[a.k]); kat.classList.remove('dis-mod'); }
    else { ac('dis'); disGit(a.d); }
    if (n + 1 < TUR.length) yukle(TUR[n + 1].k ? kabImg[TUR[n + 1].k] : disImg[TUR[n + 1].d]);
    gorBas('tur');
    R.tur = setTimeout(function () { turAdim(n + 1); }, a.k ? 3600 : 2800);
  }
  function turBaslat() { turDur(); DIS.forEach(function (o, i) { yukle(disImg[i]); }); turAdim(0); }
  function turDur() { if (R.tur) { clearTimeout(R.tur); R.tur = null; } }

  /* ---------- 3D düğmelerinin önüne geç (yakalama evresi) ---------- */
  gor.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]'); if (!b) return;
    var g = b.getAttribute('data-g');
    if (g === 'dis') { e.stopPropagation(); e.preventDefault(); turDur(); disAc(); }
    else if (g === 'tur') { e.stopPropagation(); e.preventDefault(); turBaslat(); }
    else if (g === 'plan' && R.acik) { e.stopPropagation(); e.preventDefault(); kapat(); gorBas('plan'); }
  }, true);
  if (bakis) bakis.addEventListener('click', function (e) {
    var b = e.target.closest('[data-b]'); if (!b) return;
    var ad = b.getAttribute('data-b');
    if (ad === 'on') { e.stopPropagation(); e.preventDefault(); kabinAc('sofor'); }
    else if (ad === 'koridor') { e.stopPropagation(); e.preventDefault(); kabinAc('koridor'); }
    else if (R.acik) kapat();   /* cama / arkaya bak: 3D'ye geçer */
  }, true);
  kat.querySelector('.ref-kapat').addEventListener('click', function () { var t = R.tip; kapat(); if (t === 'kabin') bakisBas(null); else gorBas('plan'); });
  kat.querySelector('.ref-ok.sol').addEventListener('click', function () { turDur(); disGit(R.i - 1); });
  kat.querySelector('.ref-ok.sag').addEventListener('click', function () { turDur(); disGit(R.i + 1); });
  noktalar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { turDur(); disGit(+b.dataset.i); } });

  /* koltuktan kalkınca kabin görüntüsü kapanır */
  new MutationObserver(function () {
    if (R.acik && R.tip === 'kabin' && !R.tur && !R.kestirme && !sahne.classList.contains('koltukta')) kapat();
  }).observe(sahne, { attributes: true, attributeFilter: ['class'] });

  /* ---------- sürükleme: dışta açı değiştirir, kabinde taşan kısmı kaydırır ---------- */
  var S = null;
  kat.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    turDur();
    S = { id: e.pointerId, x: e.clientX, y: e.clientY, px: R.pan.x, py: R.pan.y };
    try { kat.setPointerCapture(e.pointerId); } catch (er) { }
    kat.classList.add('suruk');
  });
  kat.addEventListener('pointermove', function (e) {
    if (!S || e.pointerId !== S.id) return;
    if (R.tip === 'dis') {
      var esik = Math.max(50, kat.clientWidth * 0.07), dx = e.clientX - S.x;
      if (Math.abs(dx) >= esik) { disGit(R.i + (dx < 0 ? 1 : -1)); S.x = e.clientX; }
    } else if (R.tip === 'kabin' && R.kab) {
      var t = tasma();
      if (t.x && t.pxX > 0) R.pan.x = Math.min(100, Math.max(0, S.px - (e.clientX - S.x) / t.pxX * 100));
      if (t.y && t.pxY > 0) R.pan.y = Math.min(100, Math.max(0, S.py - (e.clientY - S.y) / t.pxY * 100));
      panUygula();
    }
  });
  function birak(e) { if (S && (!e || e.pointerId === S.id)) { S = null; kat.classList.remove('suruk'); } }
  kat.addEventListener('pointerup', birak);
  kat.addEventListener('pointercancel', birak);
  kat.addEventListener('wheel', function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false });

  /* klavye: dışta ←/→ açı, Esc kapatır (3D kısayollarına geçmez) */
  window.addEventListener('keydown', function (e) {
    if (!R.acik) return;
    if (e.key === 'ArrowLeft' && R.tip === 'dis') { turDur(); disGit(R.i - 1); e.stopPropagation(); e.preventDefault(); }
    else if (e.key === 'ArrowRight' && R.tip === 'dis') { turDur(); disGit(R.i + 1); e.stopPropagation(); e.preventDefault(); }
    else if (e.key === 'Escape') { var t = R.tip; kapat(); if (t === 'dis') gorBas('plan'); else bakisBas(null); e.stopPropagation(); e.preventDefault(); }
  }, true);
  addEventListener('resize', function () { if (R.tip === 'kabin') { var t = tasma(); kat.classList.toggle('kayar', t.x || t.y); if (!t.x) R.pan.x = 50; if (!t.y) R.pan.y = 50; panUygula(); } });

  /* denetim/bağlantı için: ?ref=dis0..3 | koridor | sofor ile doğrudan açılır */
  try {
    var q = new URLSearchParams(location.search).get('ref');
    if (q) {
      var m = /^dis([0-3])$/.exec(q);
      var basla = function () { if (m) disAc(+m[1]); else if (q === 'koridor' || q === 'sofor') { ac('kabin'); R.kab = q; R.pan = { x: 50, y: 50 }; yukle(kabImg[q]); panUygula(); goster(kabImg[q]); } else if (q === 'tur') turBaslat(); };
      R.kestirme = true; basla();   /* betik gövdenin sonunda: DOM hazır, 3D yüklenmesini beklemez */
    }
  } catch (er) { }
  window.__ref = { disAc: disAc, kabinAc: kabinAc, kapat: kapat, turBaslat: turBaslat, durum: R };
})();
