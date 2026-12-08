/* Otobüsüm nerede / Yolcum nerede (demo).
   PNR + telefonla bu cihazdaki bilet arşivine (ya da demo kaydına) bakar. Gerçek konum yoktur: otobüsün yeri,
   kalkış ve varış saatine göre güzergâh üzerinde saat bazlı BENZETİLİR (premium/js/otobusum-nerede.js'teki mantık).
   Telefon numarası adrese hiç yazılmaz; adreste yalnız ?pnr= ve ?sekme= olabilir.
   2026-12-07 Alican: «Yolcum nerede'de insanlar PNR kodunu bilmeyebilir; hangi saatte nereden kalkış yapacaksın»
   → PNR'sız yol: nereden, nereye, gün ve kalkış saati seçilir (seferler ortak.js'teki T.seferler ile aynı).
   2026-12-08 Alican: «buraya plaka girince olsun» → plakayla yol (Otobüsüm nerede'de varsayılan).
   Demo filo: üç örnek plaka üç hatta bağlıdır; gerçek sistemde plaka → sefer eşlemesi firmanın filo verisinden gelir. */
(function () {
  var T = window.Ozk, e = T.esc;
  var HARITA = '../../premium/veri/harita.json';
  var SEKME = {
    kendi: {
      lead: 'Rezervasyon kodunu (PNR) ve bilet alırken yazdığın telefon numarasını gir; otobüsünün şu an nerede olduğunu gör.',
      leadSefer: 'Nereden nereye, hangi gün ve saatte yola çıkıyorsun? Seç, otobüsünün şu an nerede olduğunu gör. PNR kodu gerekmez.',
      leadPlaka: 'Bindiğin otobüsün plakasını gir; otobüsünün şu an nerede olduğunu gör. PNR kodu gerekmez.',
      tel: 'Telefon numaran', dugme: 'Otobüsüm nerede?', ozne: 'Otobüsün', onceki: 'Otobüsün'
    },
    yolcum: {
      lead: 'Yakının için PNR kodunu ve yolcunun biletteki telefon numarasını gir; yakınının otobüsünün şu an nerede olduğunu gör.',
      leadSefer: 'Yakının nereden nereye, hangi gün ve saatte yola çıktı? Seç, otobüsünün şu an nerede olduğunu gör. PNR kodu gerekmez.',
      leadPlaka: 'Yakınının bindiği otobüsün plakasını gir; otobüsün şu an nerede olduğunu gör. PNR kodu gerekmez.',
      tel: 'Yolcunun telefon numarası', dugme: 'Yolcum nerede?', ozne: 'Yakınının otobüsü', onceki: 'Yakınının otobüsü'
    }
  };
  var sekme = 'kendi', yol = 'pnr', harita = null, harita404 = false;
  var kayit = null, demoSaat = null, zamanlayici = 0;

  var form = document.getElementById('takip-form');
  var pnrIn = document.getElementById('pnr-kod'), telIn = document.getElementById('tel-no');
  var pnrHata = document.getElementById('pnr-hata'), telHata = document.getElementById('tel-hata');
  var sonuc = document.getElementById('sonuc'), yok = document.getElementById('yok');
  var sekmeler = Array.prototype.slice.call(document.querySelectorAll('[data-sekme]'));
  var sfForm = document.getElementById('sefer-form'), sfNereden = document.getElementById('sf-nereden'),
    sfNereye = document.getElementById('sf-nereye'), sfTarih = document.getElementById('sf-tarih'),
    sfSaat = document.getElementById('sf-saat'), sfHata = document.getElementById('sf-hata');

  var plForm = document.getElementById('plaka-form'), plIn = document.getElementById('plaka-no'),
    plHata = document.getElementById('plaka-hata'), yokMetin = document.getElementById('yok-metin');

  /* Demo filo: plaka → hat. Gerçek değil; örnek plakalar. */
  var FILO = [
    { plaka: '42OZK42', a: 'Konya', b: 'Ankara' },
    { plaka: '42OZK07', a: 'Konya', b: 'Antalya' },
    { plaka: '42OZK15', a: 'Konya', b: 'Alanya' }
  ];

  var dm = T.demoBilgi();
  var DENEME_PNR = 'Denemek için: PNR ' + dm.pnr + ' · Telefon ' + dm.telYazi;
  var DENEME_PLAKA = 'Denemek için örnek plakalar: ' + FILO.map(function (f) { return plakaYaz(f.plaka).replace(/ /g, '\u00a0'); }).join(' · ');
  var YOK_PNR = 'Bu PNR ve telefonla eşleşen bilet bulamadık. Bilgileri kontrol edip yeniden dene.';
  var YOK_PLAKA = 'Bu plakayla şu an kayıtlı bir Özkaymak seferi bulamadık. Plakayı kontrol et ya da PNR ile ara.';

  /* ---------- plaka ---------- */
  function plakaTemizle(s) {
    var tr = { 'İ': 'I', 'Ö': 'O', 'Ç': 'C', 'Ş': 'S', 'Ğ': 'G', 'Ü': 'U' };   // plakada bu harfler yok; yazılırsa karşılığı alınır
    return String(s || '').toLocaleUpperCase('tr').replace(/[İÖÇŞĞÜ]/g, function (h) { return tr[h]; }).replace(/[^0-9A-Z]/g, '');
  }
  function plakaGecerli(p) { return /^(0[1-9]|[1-7][0-9]|8[01])[A-Z]{1,3}[0-9]{2,4}$/.test(p); }
  function plakaYaz(p) {
    var m = /^(\d{2})([A-Z]{1,3})(\d{2,4})$/.exec(p);
    return m ? m[1] + ' ' + m[2] + ' ' + m[3] : p;
  }
  function plakaMesaj() {
    var p = plakaTemizle(plIn.value);
    if (!p) return 'Plakayı yaz.';
    if (!plakaGecerli(p)) return 'Plaka 42 ABC 123 biçiminde olmalı (il kodu, harf, rakam).';
    return '';
  }
  /* Plakanın hattında şu an yolda olan sefer; yoksa bugünün sıradaki seferi; o da yoksa bugünün son seferi */
  function plakaSeferi(f) {
    var simdi = new Date(), i, z, l;
    var dun = T.seferler(f.a, f.b, T.bugunIso(-1)), bugun = T.seferler(f.a, f.b, T.bugunIso(0));
    l = dun.concat(bugun);
    for (i = 0; i < l.length; i++) { z = seferZaman(l[i]); if (simdi >= z.kalk && simdi < z.vars) return l[i]; }
    for (i = 0; i < bugun.length; i++) { z = seferZaman(bugun[i]); if (simdi < z.kalk) return bugun[i]; }
    return bugun.length ? bugun[bugun.length - 1] : null;
  }
  plIn.addEventListener('input', function () {
    var ham = plIn.value, yeni = ham.toLocaleUpperCase('tr').replace(/[^0-9A-ZİÇĞÖŞÜ ]/g, '').replace(/\s{2,}/g, ' ');
    if (yeni !== ham) plIn.value = yeni;
    if (plIn.getAttribute('aria-invalid')) alanHata(plIn, plHata, '');
    yok.hidden = true;
  });
  plIn.addEventListener('blur', function () { if (plIn.value) alanHata(plIn, plHata, plakaMesaj()); });
  plForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    yok.hidden = true;
    var m = plakaMesaj();
    alanHata(plIn, plHata, m);
    if (m) { plIn.focus(); return; }
    var p = plakaTemizle(plIn.value), f = null;
    FILO.forEach(function (x) { if (x.plaka === p) f = x; });
    var u = f && plakaSeferi(f);
    if (!u) {
      kayit = null; sonuc.hidden = true; clearInterval(zamanlayici);
      yokMetin.textContent = YOK_PLAKA;
      yok.hidden = false;
      return;
    }
    plIn.value = plakaYaz(p);
    goster({ pnr: u.id, plaka: plakaYaz(p), durum: { sefer: u } });
  });

  /* ---------- sekmeler ---------- */
  function sekmeSec(s, odak) {
    if (!SEKME[s]) s = 'kendi';
    sekme = s;
    sekmeler.forEach(function (b) {
      var a = b.getAttribute('data-sekme') === s;
      b.setAttribute('aria-selected', a ? 'true' : 'false');
      b.tabIndex = a ? 0 : -1;
      if (a && odak) b.focus();
    });
    document.getElementById('tel-etiket').textContent = SEKME[s].tel;
    document.getElementById('goster').textContent = SEKME[s].dugme;
    document.getElementById('sf-goster').textContent = SEKME[s].dugme;
    document.getElementById('plaka-goster').textContent = SEKME[s].dugme;
    yolSec(s === 'yolcum' ? 'sefer' : 'plaka');
    document.getElementById('baslik').textContent = s === 'kendi' ? 'Otobüsüm nerede' : 'Yolcum nerede';
    document.title = (s === 'kendi' ? 'Otobüsüm nerede' : 'Yolcum nerede') + ' | Özkaymak';
    yok.hidden = true;
    if (kayit) ciz();
  }
  sekmeler.forEach(function (b, i) {
    b.addEventListener('click', function () { sekmeSec(b.getAttribute('data-sekme')); });
    b.addEventListener('keydown', function (ev) {
      var yon = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (!yon) return;
      ev.preventDefault();
      var n = sekmeler[(i + yon + sekmeler.length) % sekmeler.length];
      sekmeSec(n.getAttribute('data-sekme'), true);
    });
  });

  /* ---------- yol: PNR ile mi, sefer (güzergâh + saat) ile mi ---------- */
  function yolSec(y, odak) {
    yol = y === 'sefer' || y === 'plaka' ? y : 'pnr';
    form.hidden = yol !== 'pnr';
    sfForm.hidden = yol !== 'sefer';
    plForm.hidden = yol !== 'plaka';
    document.getElementById('lead').textContent = yol === 'sefer' ? SEKME[sekme].leadSefer : yol === 'plaka' ? SEKME[sekme].leadPlaka : SEKME[sekme].lead;
    var dn = document.getElementById('deneme');
    dn.hidden = yol === 'sefer';
    dn.textContent = yol === 'plaka' ? DENEME_PLAKA : DENEME_PNR;
    yokMetin.textContent = yol === 'plaka' ? YOK_PLAKA : YOK_PNR;
    yok.hidden = true;
    if (odak) (yol === 'sefer' ? sfNereden : yol === 'plaka' ? plIn : pnrIn).focus();
  }
  Array.prototype.slice.call(document.querySelectorAll('[data-yol]')).forEach(function (b) {
    b.addEventListener('click', function () { yolSec(b.getAttribute('data-yol'), true); });
  });

  function secenek(deger, yazi, sec) {
    return '<option value="' + e(deger) + '"' + (sec ? ' selected' : '') + '>' + e(yazi) + '</option>';
  }
  var ADLAR = T.SEHIRLER.map(function (s) { return s.kod; }).sort(function (a, b) { return a.localeCompare(b, 'tr'); });
  var sehirSecenek = secenek('', 'Şehir seç') + ADLAR.map(function (a) { return secenek(a, a); }).join('');
  sfNereden.innerHTML = sehirSecenek;
  sfNereye.innerHTML = sehirSecenek;
  sfTarih.innerHTML = [-1, 0, 1].map(function (g) {
    var iso = T.bugunIso(g);
    return secenek(iso, (g === -1 ? 'Dün' : g === 0 ? 'Bugün' : 'Yarın') + ' · ' + T.tarihYaz(iso, true), g === 0);
  }).join('');

  var sfListe = [];
  function seferZaman(u) {
    var kalk = zaman(u.tarih, u.kalkis, 0), vars = zaman(u.tarih, u.varis, u.ertesiGun || 0);
    if (!(vars > kalk)) vars = new Date(kalk.getTime() + (u.sure || 240) * 6e4);
    return { kalk: kalk, vars: vars };
  }
  function saatDoldur() {
    sfHata.textContent = ''; sfSaat.closest('.alan').classList.remove('hatali');
    var a = sfNereden.value, b = sfNereye.value;
    if (!a || !b) { sfListe = []; sfSaat.innerHTML = secenek('', 'Önce nereden ve nereye seç'); sfSaat.disabled = true; return; }
    if (a === b) { sfListe = []; sfSaat.innerHTML = secenek('', 'Kalkış ve varış aynı olamaz'); sfSaat.disabled = true; return; }
    sfListe = T.seferler(a, b, sfTarih.value);
    if (!sfListe.length) { sfSaat.innerHTML = secenek('', 'Bu güzergâhta sefer bulunamadı'); sfSaat.disabled = true; return; }
    var simdi = new Date(), secili = -1, ilkGelecek = -1;
    var html = sfListe.map(function (u, i) {
      var z = seferZaman(u), durum;
      if (simdi < z.kalk) { durum = 'henüz kalkmadı'; if (ilkGelecek < 0) ilkGelecek = i; }
      else if (simdi < z.vars) { durum = 'şu an yolda'; if (secili < 0) secili = i; }
      else durum = 'vardı';
      return [i, u.kalkis + ' kalkış · ' + saatYaz(z.vars) + (u.ertesiGun ? ' (ertesi gün)' : '') + ' varış (' + durum + ')'];
    });
    if (secili < 0) secili = ilkGelecek >= 0 ? ilkGelecek : sfListe.length - 1;
    sfSaat.innerHTML = html.map(function (x) { return secenek(String(x[0]), x[1], x[0] === secili); }).join('');
    sfSaat.disabled = false;
  }
  [sfNereden, sfNereye, sfTarih].forEach(function (s) { s.addEventListener('change', saatDoldur); });
  saatDoldur();

  sfForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var u = sfListe[+sfSaat.value];
    if (!sfNereden.value) { sfNereden.focus(); sfHata.textContent = 'Nereden kalktığını seç.'; return; }
    if (!sfNereye.value) { sfNereye.focus(); sfHata.textContent = 'Nereye gittiğini seç.'; return; }
    if (sfNereden.value === sfNereye.value) { sfNereye.focus(); sfHata.textContent = 'Kalkış ve varış aynı olamaz.'; return; }
    if (!sfListe.length) { sfNereye.focus(); sfHata.textContent = 'Bu güzergâhta sefer bulunamadı. Başka bir şehir ya da gün seç.'; return; }
    if (!u) { sfSaat.focus(); sfHata.textContent = 'Kalkış saatini seç.'; sfSaat.closest('.alan').classList.add('hatali'); return; }
    sfHata.textContent = '';
    goster({ pnr: u.id, durum: { sefer: u } });
  });

  /* ---------- form (sorgula.html ile aynı davranış) ---------- */
  function alanHata(inp, span, mesaj) {
    span.textContent = mesaj || '';
    inp.closest('.alan').classList.toggle('hatali', !!mesaj);
    if (mesaj) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid');
  }
  pnrIn.addEventListener('input', function () {
    var p = T.pnrTemizle(pnrIn.value).slice(0, 6);
    if (p !== pnrIn.value) pnrIn.value = p;
    if (pnrIn.getAttribute('aria-invalid')) alanHata(pnrIn, pnrHata, '');
    yok.hidden = true;
  });
  telIn.addEventListener('input', function () {
    var ham = telIn.value, t = T.telTemizle(ham), yeni = T.telBicim(t);
    if (!t && /^\s*\+?\s*[09]{0,5}\s*$/.test(ham)) yeni = ham;
    else if (!t && /\d/.test(ham)) yeni = '0';
    if (yeni !== ham) {
      var uc = telIn.selectionStart === ham.length;
      var onceki = ham.slice(0, telIn.selectionStart || 0).replace(/\D/g, '').length;
      telIn.value = yeni;
      if (!uc) {
        var say = 0, konum = yeni.length;
        for (var i = 0; i < yeni.length; i++) { if (/\d/.test(yeni.charAt(i))) say++; if (say >= onceki) { konum = i + 1; break; } }
        try { telIn.setSelectionRange(konum, konum); } catch (x) { /* geç */ }
      }
    }
    if (telIn.getAttribute('aria-invalid')) alanHata(telIn, telHata, '');
    yok.hidden = true;
  });
  function pnrMesaj() {
    var p = T.pnrTemizle(pnrIn.value);
    if (!p) return 'PNR kodunu yaz.';
    if (!T.pnrGecerli(p)) return 'PNR kodu 6 karakter olmalı (harf ve rakam).';
    return '';
  }
  function telMesaj() {
    var t = T.telTemizle(telIn.value);
    if (!/\d/.test(telIn.value)) return sekme === 'kendi' ? 'Telefon numaranı yaz.' : 'Yolcunun telefon numarasını yaz.';
    if (!T.telGecerli(t)) return 'Telefon numarası 05xx xxx xx xx biçiminde olmalı.';
    return '';
  }
  pnrIn.addEventListener('blur', function () { if (pnrIn.value) alanHata(pnrIn, pnrHata, pnrMesaj()); });
  telIn.addEventListener('blur', function () { if (telIn.value) alanHata(telIn, telHata, telMesaj()); });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    yok.hidden = true;
    var m1 = pnrMesaj(), m2 = telMesaj();
    alanHata(pnrIn, pnrHata, m1);
    alanHata(telIn, telHata, m2);
    if (m1 || m2) { (m1 ? pnrIn : telIn).focus(); return; }
    var k = T.arsivBul(pnrIn.value, telIn.value);
    if (!k || !k.durum || !k.durum.sefer) {
      kayit = null; sonuc.hidden = true; clearInterval(zamanlayici);
      yok.hidden = false;
      return;
    }
    goster(k);
  });
  function goster(k) {
    kayit = k; demoSaat = null;
    sonuc.hidden = false;
    ciz();
    clearInterval(zamanlayici);
    zamanlayici = setInterval(ciz, 20000);
    try { sonuc.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) { /* geç */ }
  }

  /* ---------- güzergâh ---------- */
  function yukleHarita() {
    if (harita || harita404) return Promise.resolve(harita);
    return fetch(HARITA).then(function (r) { return r.json(); }).then(function (j) { harita = j; return j; })
      .catch(function () { harita404 = true; return null; });
  }
  function dilim(g, a, b) {
    var i0 = g.indexOf(a), i1 = g.indexOf(b);
    if (i0 < 0 || i1 < 0 || i0 === i1) return null;
    return i0 < i1 ? g.slice(i0, i1 + 1) : g.slice(i1, i0 + 1).reverse();
  }
  /* İstanbul gibi hat sonu adı güzergâhta «İst(Esenler)» diye geçer: ilk üç harfle eşle */
  function dilimGevsek(g, a, b) {
    function bul(x) {
      var i = g.indexOf(x);
      if (i >= 0) return i;
      for (var j = g.length - 1; j >= 0; j--) if (g[j].slice(0, 3) === x.slice(0, 3) && g[j].indexOf('(') > 0) return j;
      return -1;
    }
    var i0 = bul(a), i1 = bul(b);
    if (i0 < 0 || i1 < 0 || i0 === i1) return null;
    return i0 < i1 ? g.slice(i0, i1 + 1) : g.slice(i1, i0 + 1).reverse();
  }
  function duraklariBul(H, a, b) {
    if (H && H.hat) {
      var anahtar, l, i, r;
      for (anahtar in H.hat) {
        l = H.hat[anahtar];
        for (i = 0; i < l.length; i++) { r = dilim(l[i].g, a, b); if (r) return r; }
      }
      for (anahtar in H.hat) {
        l = H.hat[anahtar];
        for (i = 0; i < l.length; i++) { r = dilimGevsek(l[i].g, a, b); if (r) return r; }
      }
    }
    return [a, b];
  }
  function ad(x) { return String(x).replace(/^İst\((.*)\)$/, 'İstanbul $1'); }
  /* durakların kalkıştan varışa payları (0..1): haritadaki konumlara göre; konum yoksa eşit aralık */
  function paylar(H, d) {
    var n = d.length, seg = [], top = 0, i, ok = true;
    for (i = 1; i < n; i++) {
      var A = H && H.sehir && H.sehir[d[i - 1]], B = H && H.sehir && H.sehir[d[i]];
      if (A && B) seg.push(Math.max(1, Math.hypot(A.x - B.x, A.y - B.y))); else { ok = false; seg.push(0); }
    }
    if (!ok) seg = seg.map(function () { return 1; });
    seg.forEach(function (s) { top += s; });
    var p = [0], c = 0;
    for (i = 0; i < seg.length; i++) { c += seg[i]; p.push(c / top); }
    p[p.length - 1] = 1;
    return p;
  }
  function zaman(tarih, hhmm, ek) {
    var p = String(tarih).split('-'), h = String(hhmm).split(':');
    return new Date(+p[0], +p[1] - 1, +p[2] + (ek || 0), +h[0], +h[1]);
  }
  function saatYaz(t) {
    return String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
  }
  function kalanYaz(ms) {
    var dk = Math.max(1, Math.round(ms / 6e4)), g = Math.floor(dk / 1440), s = Math.floor((dk % 1440) / 60), m = dk % 60, o = [];
    if (g) o.push(g + ' gün');
    if (s) o.push(s + ' saat');
    if (m && !g) o.push(m + ' dk');
    return o.join(' ');
  }

  /* Saf hesap: kalkış, varış, şimdi (Date) ve payları verir; faz ve ilerleme döner. Sınama için dışarı açıktır. */
  function hesapla(kalk, vars, simdi, pay) {
    var p = (simdi - kalk) / (vars - kalk);
    var faz = p < 0 ? 'once' : p >= 1 ? 'bitti' : 'yolda';
    p = Math.max(0, Math.min(1, p));
    var son = 0, i;
    for (i = 0; i < pay.length; i++) if (pay[i] <= p + 1e-9) son = i;
    var sonraki = faz === 'bitti' ? pay.length - 1 : Math.min(pay.length - 1, son + 1);
    if (faz === 'once') { son = 0; sonraki = 0; }
    return { faz: faz, p: p, son: son, sonraki: sonraki };
  }
  T.takipHesapla = hesapla;

  function simdiAl() { return demoSaat === null ? new Date() : new Date(Date.now() + demoSaat); }

  function ciz() {
    if (!kayit) return;
    yukleHarita().then(function () { cizSon(); });
  }
  function cizSon() {
    if (!kayit) return;
    var u = kayit.durum.sefer, S = SEKME[sekme];
    var d = duraklariBul(harita, u.nereden, u.nereye);
    var pay = paylar(harita, d);
    var kalk = zaman(u.tarih, u.kalkis, 0), vars = zaman(u.tarih, u.varis, u.ertesiGun || 0);
    if (!(vars > kalk)) vars = new Date(kalk.getTime() + (u.sure || 240) * 6e4);
    var simdi = simdiAl();
    var h = hesapla(kalk, vars, simdi, pay);
    var sure = vars - kalk;
    function saatDurak(i) { return new Date(kalk.getTime() + pay[i] * sure); }

    var durumMetin, ayrinti = '';
    if (h.faz === 'once') {
      durumMetin = S.ozne + ' henüz kalkmadı.';
      ayrinti = 'Kalkış ' + e(T.tarihYaz(u.tarih, true)) + ' ' + e(u.kalkis) + ' (' + e(ad(d[0])) + '). Kalkışa ' + e(kalanYaz(kalk - simdi)) + ' var.';
    } else if (h.faz === 'bitti') {
      durumMetin = 'Sefer tamamlandı.';
      ayrinti = e(S.ozne) + ' ' + e(ad(d[d.length - 1])) + ' durağına ulaştı (' + saatYaz(vars) + ').';
    } else {
      var k = h.son, s = h.sonraki;
      durumMetin = S.ozne + ' şu an ' + ad(d[k]) + ' ile ' + ad(d[s]) + ' arasında.';
      ayrinti = s === d.length - 1
        ? 'Sıradaki ve son durak <b>' + e(ad(d[s])) + '</b>, tahmini varış <b>' + saatYaz(vars) + '</b>.'
        : 'Sıradaki durak <b>' + e(ad(d[s])) + '</b>, tahmini ' + saatYaz(saatDurak(s)) + '. Son durak ' + e(ad(d[d.length - 1])) + ', tahmini varış <b>' + saatYaz(vars) + '</b>.';
    }

    var yuzde = (h.p * 100).toFixed(1);
    var nokta = d.map(function (x, i) {
      return '<span class="tk-nokta' + (i <= h.son && h.faz !== 'once' ? ' gecti' : '') + '" style="left:' + (pay[i] * 100).toFixed(2) + '%"></span>';
    }).join('');
    var liste = d.map(function (x, i) {
      var c = h.faz === 'once' ? (i === 0 ? ' simdi' : '') : h.faz === 'bitti' ? ' gecti' : (i <= h.son ? ' gecti' : '') + (i === h.sonraki ? ' simdi' : '');
      var etiket = h.faz === 'once' ? '' : (h.faz === 'bitti' || i <= h.son) ? '<small>geçildi</small>' : (i === h.sonraki ? '<small>sıradaki</small>' : '');
      return '<li class="' + c.trim() + '"><span class="tk-ad">' + e(ad(x)) + etiket + '</span><span class="tk-saat">' + saatYaz(saatDurak(i)) + '</span></li>';
    }).join('');

    sonuc.innerHTML =
      '<div class="kart tk-kart">' +
        '<p class="tk-ust">' + e(u.nereden) + ' → ' + e(u.nereye) + ' <span>' + (kayit.plaka ? 'Plaka ' + e(kayit.plaka) + ' · ' : '') + e(u.no) + ' · ' + e(T.tarihYaz(u.tarih, true)) + '</span></p>' +
        '<h2 class="tk-durum" aria-live="polite">' + e(durumMetin) + '</h2>' +
        '<p class="tk-ayrinti">' + ayrinti + '</p>' +
        '<div class="tk-cubuk" role="img" aria-label="Güzergâhın yüzde ' + Math.round(h.p * 100) + ' kadarı tamamlandı">' +
          '<div class="tk-iz"></div><div class="tk-dolu" style="width:' + yuzde + '%"></div>' + nokta +
          '<span class="tk-otobus" style="left:' + yuzde + '%" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="12" rx="3"/><path d="M4 11h16M8 16v3M16 16v3"/></svg></span>' +
        '</div>' +
        '<div class="tk-uclar"><span>' + e(ad(d[0])) + ' · ' + e(u.kalkis) + '</span><span>' + e(ad(d[d.length - 1])) + ' · ' + saatYaz(vars) + '</span></div>' +
        '<ol class="tk-liste">' + liste + '</ol>' +
        (demoSaat !== null ? '<button type="button" class="btn btn-hayalet btn-kucuk" id="demo-gercek">Gerçek saate dön</button>' : h.faz !== 'yolda' ? '<button type="button" class="btn btn-ikincil btn-kucuk" id="demo-yolda">Yolda nasıl görünür? (demo)</button>' : '') +
      '</div>';
    var dy = document.getElementById('demo-yolda'), dg = document.getElementById('demo-gercek');
    if (dy) dy.addEventListener('click', function () {
      var r = T.rng('takip|' + kayit.pnr);
      var hedef = 0.3 + 0.45 * r();
      demoSaat = (kalk.getTime() + hedef * (vars - kalk)) - Date.now();
      cizSon();
    });
    if (dg) dg.addEventListener('click', function () { demoSaat = null; cizSon(); });
  }

  /* ---------- açılış: ?pnr= ve ?sekme= (telefon adreste olmaz) ---------- */
  sekmeSec(T.sorgu('sekme') === 'yolcum' ? 'yolcum' : 'kendi');
  var oncekiPnr = T.pnrTemizle(T.sorgu('pnr')).slice(0, 6);
  if (oncekiPnr) { yolSec('pnr'); pnrIn.value = oncekiPnr; telIn.focus(); }
})();
