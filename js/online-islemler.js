/* Özkaymak site v3 — Online İşlemler (P4).
   PNR ile arama + e-bilet işlemleri (iptal, açık bilet, yazdır). DEMO: veri hiçbir yere gitmez,
   localStorage / çerez kullanılmaz. Gösterilen bilet her zaman «ÖRNEK» etiketli sabit örnektir;
   kullanıcının yazdığı PNR ya da telefon karta yazılmaz. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var OZK = window.OZK || { belirt: function () {}, azHareket: false };

  /* ---------- örnek sefer (gerçek kayıt değil) ---------- */
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var iki = function (n) { return (n < 10 ? "0" : "") + n; };
  var tarihYaz = function (d) { return iki(d.getDate()) + "." + iki(d.getMonth() + 1) + "." + d.getFullYear(); };
  var uzunTarih = function (d) { return d.getDate() + " " + AYLAR[d.getMonth()] + " " + d.getFullYear(); };
  var kalkis = new Date(); kalkis.setDate(kalkis.getDate() + 1); kalkis.setHours(9, 30, 0, 0);
  var sonIptal = new Date(kalkis.getTime() - 3 * 3600 * 1000);
  var acikSon = new Date(); acikSon.setMonth(acikSon.getMonth() + 6);
  var ORNEK = { nereden: "Konya", nereye: "Ankara", koltuk: 10, saat: "09:30", tarih: tarihYaz(kalkis), yolcu: "Örnek Yolcu" };

  /* ---------- kuş bakışı mini plan (2+1, örnek doluluk) ---------- */
  function planSvg(secili) {
    var dolu = [2, 3, 8, 14, 23, 26, 27, 30, 34];
    var s = '<svg viewBox="0 0 440 118" role="img" aria-label="Örnek koltuk planı, koltuk ' + secili + ' seçili">';
    s += '<rect x="1" y="1" width="438" height="116" rx="22" fill="none" stroke="currentColor" stroke-width="1.6"/>';
    s += '<circle cx="30" cy="86" r="9" fill="none" stroke="currentColor" stroke-width="1.4"/>';
    s += '<path d="M14 72l40 14-40 14z" fill="#db1f1c" opacity=".14"/>';
    s += '<line x1="60" y1="64" x2="426" y2="64" stroke="currentColor" stroke-width="1" stroke-dasharray="3 5" opacity=".35"/>';
    for (var c = 0; c < 12; c++) {
      var x = 62 + c * 30;
      var yerler = [[c * 3 + 1, 74], [c * 3 + 2, 40], [c * 3 + 3, 14]];
      yerler.forEach(function (y) {
        var no = y[0], sec = no === secili, d = dolu.indexOf(no) > -1;
        s += '<g' + (sec ? ' class="secili"' : '') + '><rect x="' + x + '" y="' + y[1] + '" width="22" height="22" rx="3" fill="' + (sec ? "currentColor" : d ? "#e3e5ea" : "#fff") + '" stroke="' + (d && !sec ? "#c9ccd3" : "currentColor") + '" stroke-width="1.3"/>';
        s += '<text x="' + (x + 11) + '" y="' + (y[1] + 15) + '" text-anchor="middle" font-size="8.5" font-weight="700" font-family="Montserrat,sans-serif" fill="' + (sec ? "#fff" : d ? "#a3a6ae" : "currentColor") + '">' + no + "</text></g>";
      });
    }
    return s + "</svg>";
  }

  /* ---------- örnek QR benzeri kare (okunabilir kod DEĞİL, süs) ---------- */
  function karelerSvg() {
    var s = '<svg class="oi-kart__qr" viewBox="0 0 21 21" aria-hidden="true" shape-rendering="crispEdges"><g fill="currentColor">';
    var tohum = 7;
    function rnd() { tohum = (tohum * 9301 + 49297) % 233280; return tohum / 233280; }
    function koseli(x, y) { s += '<path d="M' + x + " " + y + 'h7v7h-7z M' + (x + 1) + " " + (y + 1) + 'v5h5v-5z M' + (x + 2) + " " + (y + 2) + 'h3v3h-3z" fill-rule="evenodd"/>'; }
    koseli(0, 0); koseli(14, 0); koseli(0, 14);
    for (var y = 0; y < 21; y++) for (var x = 0; x < 21; x++) {
      if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) continue;
      if (rnd() > 0.52) s += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    return s + "</g></svg>";
  }

  /* ---------- bilet kartı ---------- */
  function kart(durumHtml, eylemHtml, baski) {
    return '<article class="oi-kart yeni' + (baski ? " oi-kart--baski" : "") + '" aria-label="Örnek e-bilet">' +
      '<div class="oi-kart__ana">' +
        '<div class="oi-kart__ust"><img src="img/ozkaymak_logo_alt.png" alt="Özkaymak" width="221" height="43"><span class="rozet rozet--ornek">Örnek bilet · gerçek kayıt değil</span></div>' +
        '<p class="oi-kart__yon">' + ORNEK.nereden + ' <i aria-hidden="true">→</i><span class="gorunmez">den</span> ' + ORNEK.nereye + "</p>" +
        '<dl class="oi-kart__bilgi">' +
          "<div><dt>Tarih</dt><dd>" + ORNEK.tarih + "</dd></div>" +
          "<div><dt>Kalkış</dt><dd>" + ORNEK.saat + "</dd></div>" +
          "<div><dt>Koltuk</dt><dd>" + ORNEK.koltuk + " · tekli</dd></div>" +
          "<div><dt>Yolcu</dt><dd>" + ORNEK.yolcu + "</dd></div>" +
        "</dl>" +
        '<figure class="oi-plan">' + planSvg(ORNEK.koltuk) + "<figcaption>Kuş bakışı · örnek plan ve doluluk</figcaption></figure>" +
      "</div>" +
      '<div class="oi-kart__kocan">' +
        '<dl class="oi-kart__kod"><dt>PNR</dt><dd>ÖRNEK</dd></dl>' + karelerSvg() +
        '<dl class="oi-kart__kod"><dt>Koltuk</dt><dd>' + ORNEK.koltuk + "</dd></dl>" +
      "</div>" +
      '<div class="oi-kart__durum"><p>' + durumHtml + '</p><div class="oi-kart__eylem">' + (eylemHtml || "") + "</div></div>" +
    "</article>";
  }

  function koy(kap, html) {
    kap.innerHTML = html;
    var k = $(".oi-kart", kap);
    if (OZK.azHareket && k) k.classList.remove("yeni");
    var r = kap.getBoundingClientRect();
    if (r.top > innerHeight * 0.75 || r.bottom < 0) kap.scrollIntoView({ behavior: OZK.azHareket ? "auto" : "smooth", block: "center" });
    return k;
  }

  /* ---------- alan doğrulama (yerinde hata) ---------- */
  function rakam(v) { return v.replace(/\D/g, ""); }
  function denetle(inp) {
    var v = inp.value.trim(), msj = "";
    if (inp.classList.contains("oi-pnr")) {
      if (!v) msj = "PNR kodunu yaz.";
      else if (!/^[A-Za-z0-9]{4,12}$/.test(v)) msj = "Yalnız harf ve rakam; biletinde yazan kodu gir.";
    } else if (inp.classList.contains("oi-tel")) {
      var r = rakam(v);
      if (!v) msj = "Cep telefonunu yaz.";
      else if (!/^05\d{9}$/.test(r)) msj = "05 ile başlayan 11 haneli numara yaz.";
    }
    inp.setCustomValidity(msj);
    var alan = inp.closest(".alan"), hata = $(".alan__hata", alan);
    if (hata) hata.textContent = msj;
    alan.classList.toggle("alan--hatali", !!msj);
    return !msj;
  }
  $$(".oi-form .girdi").forEach(function (inp) {
    var dokunuldu = false;
    inp.addEventListener("blur", function () { if (inp.value) dokunuldu = true; if (dokunuldu) denetle(inp); });
    inp.addEventListener("input", function () {
      if (inp.classList.contains("oi-pnr")) { var p = inp.selectionStart; inp.value = inp.value.toLocaleUpperCase("tr-TR").replace(/İ/g, "I"); try { inp.setSelectionRange(p, p); } catch (e) {} }
      if (dokunuldu) denetle(inp); else inp.setCustomValidity("");
    });
  });
  // ortak.js checkValidity'den önce bizim kurallarımız çalışsın
  $$(".oi-form").forEach(function (f) {
    f.addEventListener("submit", function () { $$(".girdi", f).forEach(denetle); }, true);
  });

  /* ---------- 01 PNR ile arama ---------- */
  var pnrForm = $("#pnrForm"), pnrSonuc = $("#pnrSonuc");
  if (pnrForm) pnrForm.addEventListener("demo-gonder", function (e) {
    e.preventDefault();
    $(".form-sonuc", pnrForm).innerHTML = "<b>Demo:</b> sorgu gönderilmedi; aşağıda örnek bir bilet gösteriliyor.";
    koy(pnrSonuc, kart(
      "Gerçek sitede bu kartta <b>kendi biletin</b> açılır. Koltuğunu kuş bakışı planda ya da otobüsün içinde görebilirsin.",
      '<a class="baglanti-ok" href="bilet.html?mod=kus&amp;koltuk=' + ORNEK.koltuk + '">Kuş bakışı gör <span class="ok" aria-hidden="true">→</span></a>' +
      '<a class="baglanti-ok" href="bilet.html?mod=ic&amp;koltuk=' + ORNEK.koltuk + '">İçeride gez <span class="ok" aria-hidden="true">→</span></a>' +
      '<a class="baglanti-ok" href="#ebilet">E-bilet işlemleri <span class="ok" aria-hidden="true">→</span></a>'
    ));
  });

  /* ---------- 02 E-bilet işlemleri ---------- */
  var ebForm = $("#ebiletForm"), ebSonuc = $("#ebiletSonuc"), islemGirdi = ebForm ? ebForm.elements.islem : null;
  var ISLEM = {
    iptal: {
      dugme: "Ara",
      durum: function () { return "Örnek sefer " + uzunTarih(kalkis) + " " + ORNEK.saat + ". E-bilet iptali hareketten <b>3 saat öncesine</b> kadar: son iptal <b class=\"vurgu\">" + tarihYaz(sonIptal) + " " + iki(sonIptal.getHours()) + ":" + iki(sonIptal.getMinutes()) + "</b>."; },
      eylem: '<button class="dugme dugme--kucuk dugme--kirmizi" type="button" data-onay="iptal">İptali onayla</button>',
      onay: "<b>Demo:</b> iptal yapılmadı. Gerçek sitede iptal bu adımda tamamlanır ve sana bilgi verilir."
    },
    acik: {
      dugme: "Ara",
      durum: function () { return "Açık bilet <b>6 ay</b> geçerlidir; aynı güzergâhta uygun bir seferde kullanılır. Bugün çevrilse örnek son kullanım: <b class=\"vurgu\">" + uzunTarih(acikSon) + "</b>."; },
      eylem: '<button class="dugme dugme--kucuk" type="button" data-onay="acik">Açık bilete çevir</button>',
      onay: "<b>Demo:</b> açık bilet düzenlenmedi. Gerçek sitede yeni açık biletin bu adımda hazırlanır."
    },
    yazdir: {
      dugme: "Ara",
      durum: function () { return "E-biletin hazır. Yazdır ya da telefonunda sakla; yolculuk boyunca <b>biletin yanında olsun</b>."; },
      eylem: '<button class="dugme dugme--kucuk" type="button" data-yazdir>Yazdır <span class="ok" aria-hidden="true">→</span></button>',
      onay: ""
    }
  };
  $$(".oi-islem .parcali button").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".oi-islem .parcali button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      if (islemGirdi) islemGirdi.value = b.dataset.islem;
      // açık bir sonuç varsa seçilen işleme göre yenile
      if ($(".oi-kart", ebSonuc)) ebGoster(b.dataset.islem);
    });
  });
  function ebGoster(ad) {
    var t = ISLEM[ad] || ISLEM.iptal;
    var k = koy(ebSonuc, kart(t.durum(), t.eylem, ad === "yazdir"));
    var onayDugme = $("[data-onay]", k);
    if (onayDugme) onayDugme.addEventListener("click", function () {
      var p = $(".oi-kart__durum p", k); p.innerHTML = t.onay;
      onayDugme.disabled = true; onayDugme.textContent = "Demo: yapılmadı";
    });
    var yz = $("[data-yazdir]", k);
    if (yz) yz.addEventListener("click", function () {
      document.body.classList.add("oi-baski");
      var bitir = function () { document.body.classList.remove("oi-baski"); removeEventListener("afterprint", bitir); };
      addEventListener("afterprint", bitir);
      window.print();
      setTimeout(bitir, 1500);
    });
  }
  if (ebForm) ebForm.addEventListener("demo-gonder", function (e) {
    e.preventDefault();
    $(".form-sonuc", ebForm).innerHTML = "<b>Demo:</b> sorgu gönderilmedi; aşağıda örnek bir e-bilet gösteriliyor.";
    ebGoster(islemGirdi ? islemGirdi.value : "iptal");
  });

  // ekran görüntüsü / gösterim için: ?ornek=1 iki sonucu da açar (veri girilmez)
  if (OZK.parametre && OZK.parametre.get("ornek") === "1") {
    var eski = koy; koy = function (kap, html) { kap.innerHTML = html; return $(".oi-kart", kap); };
    $(".form-sonuc", pnrForm).innerHTML = "<b>Demo:</b> sorgu gönderilmedi; aşağıda örnek bir bilet gösteriliyor.";
    pnrForm.dispatchEvent(new CustomEvent("demo-gonder", { detail: { veri: {} }, cancelable: true }));
    var ist = OZK.parametre.get("islem");
    if (ist && ISLEM[ist]) { var bt = $('.oi-islem .parcali [data-islem="' + ist + '"]'); if (bt) bt.click(); }
    ebForm.dispatchEvent(new CustomEvent("demo-gonder", { detail: { veri: {} }, cancelable: true }));
    koy = eski;
  }
})();
