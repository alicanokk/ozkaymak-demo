/* Seyahat bilgileri (P2): servis saatleri + şube bulucu. Veri: icerik/servisler.json, icerik/seyahat-bilgileri-subeler.json.
   Dış kaynak yok; harita yerel SVG, yol tarifi Google Haritalar bağlantısı (yeni sekme). */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var tr = function (t) { return String(t).toLocaleUpperCase("tr-TR"); };
  var kucuk = function (t) { return String(t).toLocaleLowerCase("tr-TR"); };
  var telHref = function (t) { return "tel:" + String(t).replace(/[^\d+]/g, ""); };
  var bas = function (t) { return kucuk(t).replace(/(^|[\s\/(.-])(\S)/g, function (m, a, b) { return a + tr(b); }); };

  /* ---------- SERVİSLER ---------- */
  var SV = null, sehir = "adana", secili = 0;

  function saatSirala(a, b) {
    var x = a.aracKalkis < "03:00" ? "9" + a.aracKalkis : a.aracKalkis, y = b.aracKalkis < "03:00" ? "9" + b.aracKalkis : b.aracKalkis;
    return x < y ? -1 : x > y ? 1 : 0;
  }
  function seferler() {
    var s = (SV[sehir].seferler || []).slice();
    return sehir === "adana" ? s.sort(saatSirala) : s;
  }
  function durakListesi(s) {
    if (sehir === "adana") return Object.keys(s.merkezServis).map(function (k) { return [s.merkezServis[k], k]; });
    var sira = SV.izmir.guzergahlar || Object.keys(s.duraklar);
    return sira.filter(function (k) { return s.duraklar[k]; }).map(function (k) { return [s.duraklar[k], k]; });
  }
  function hatCiz() {
    var s = seferler()[secili]; if (!s) return;
    $("#svBaslik").textContent = sehir === "adana" ? s.guzergah.replace("/", " → ") : "İzmir → Otogar";
    $("#svHatEtiket").textContent = "Servis güzergâhı · otobüs " + s.aracKalkis;
    var d = durakListesi(s), h = "";
    d.forEach(function (x, i) { h += '<li style="animation-delay:' + (i * 45) + 'ms"><time>' + esc(x[0]) + "</time><span>" + esc(x[1]) + "</span></li>"; });
    h += '<li class="sv-son" style="animation-delay:' + (d.length * 45) + 'ms"><time>' + esc(s.aracKalkis) + "</time><span>" + (sehir === "adana" ? "Adana Merkez Otogar · otobüs kalkışı" : "Otobüs kalkışı") + "</span></li>";
    $("#svHat").innerHTML = h;
    var ilce = $("#svIlce");
    if (sehir === "adana" && s.ilceServis && Object.keys(s.ilceServis).some(function (k) { return s.ilceServis[k]; })) {
      var r = '<div class="sv-ilce"><p class="etiket">İlçe servisi</p><ul class="cizgi-liste">';
      Object.keys(s.ilceServis).forEach(function (k) { if (s.ilceServis[k]) r += '<li><div class="satir-ic"><span>' + esc(bas(k)) + "</span><em>" + esc(s.ilceServis[k]) + "</em></div></li>"; });
      ilce.innerHTML = r + "</ul></div>";
    } else ilce.innerHTML = "";
    $$("#svSaatler button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === secili); });
  }
  function saatlerCiz() {
    var h = "";
    seferler().forEach(function (s, i) {
      var alt = sehir === "adana" ? s.guzergah.split("/")[1] : Object.keys(s.duraklar).length + " durak";
      h += '<li><button type="button" aria-pressed="false" data-i="' + i + '"><b>' + esc(s.aracKalkis) + "</b><span>" + esc(alt) + "</span></button></li>";
    });
    $("#svSaatler").innerHTML = h;
    $("#svNot").textContent = sehir === "adana"
      ? "Adana: servis merkez duraklardan otogara gider. Otobüs kalkış saatini seçin."
      : "İzmir: servis duraklardan otogara gider. Otobüs kalkış saatini seçin.";
    tabloCiz();
    $("#svTelKap").hidden = sehir !== "adana";
    hatCiz();
  }
  function tabloCiz() {
    var s = seferler(); if (!s.length) return;
    var duraklar = durakListesi(s[0]).map(function (x) { return x[1]; });
    var h = '<table class="tablo"><thead><tr><th scope="col">Otobüs</th>' + (sehir === "adana" ? '<th scope="col">Güzergâh</th>' : "");
    duraklar.forEach(function (d) { h += '<th scope="col">' + esc(d) + "</th>"; });
    if (sehir === "adana") Object.keys(s[0].ilceServis).forEach(function (k) { h += '<th scope="col">' + esc(k) + "</th>"; });
    h += "</tr></thead><tbody>";
    s.forEach(function (x) {
      h += "<tr><td>" + esc(x.aracKalkis) + "</td>" + (sehir === "adana" ? "<td>" + esc(x.guzergah) + "</td>" : "");
      var src = sehir === "adana" ? x.merkezServis : x.duraklar;
      duraklar.forEach(function (d) { h += "<td>" + esc(src[d] || "—") + "</td>"; });
      if (sehir === "adana") Object.keys(x.ilceServis).forEach(function (k) { h += "<td>" + esc(x.ilceServis[k] || "—") + "</td>"; });
      h += "</tr>";
    });
    $("#svTablo").innerHTML = h + "</tbody></table>";
  }
  function telCiz() {
    var t = (SV.adana && SV.adana.iletisim) || {}, h = "";
    Object.keys(t).forEach(function (k) {
      var no = t[k].replace(/\s*\(.*\)\s*/, ""), not = (t[k].match(/\((.*)\)/) || [])[1];
      h += '<li><div class="satir-ic"><span>' + esc(k) + (not ? " <small>· " + esc(not) + "</small>" : "") + '</span><em><a href="' + telHref(no) + '">' + esc(no) + "</a></em></div></li>";
    });
    $("#svTel").innerHTML = h;
  }

  $$("[data-sehir]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!SV) return;
      sehir = b.dataset.sehir; secili = 0;
      $$("[data-sehir]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      saatlerCiz();
    });
  });
  $("#svSaatler").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    secili = +b.dataset.i; hatCiz();
  });

  fetch("icerik/servisler.json").then(function (r) { return r.json(); }).then(function (v) {
    SV = v; telCiz(); saatlerCiz();
  }).catch(function () { $("#svNot").textContent = "Servis saatleri yüklenemedi. 444 42 06'yı arayın."; });

  /* ---------- ŞUBELER ---------- */
  var SB = [], ilSec = "Konya", acik = null;
  var K = 51.5, LON0 = 25.6, LAT0 = 42.3, ASP = 1.29;
  var xy = function (s) { return [(s.boylam - LON0) * K, (LAT0 - s.enlem) * K * ASP]; };
  var NS = "http://www.w3.org/2000/svg";
  var ara = $("#sbAra"), ilKutu = $("#sbIl");

  function eslesir(s, q) {
    if (!q) return true;
    return kucuk([s.ad, s.yer, s.il, s.adres, s.ham_ad].join(" ")).indexOf(q) > -1;
  }
  function listeCiz() {
    var q = kucuk(ara.value.trim()), il = ilKutu.value;
    var sonuc = SB.filter(function (s) { return (!il || s.il === il) && eslesir(s, q); });
    var h = "", sonIl = "";
    sonuc.forEach(function (s) {
      if (!il && s.il !== sonIl) { h += '<li class="sb-il-baslik">' + esc(s.il) + "</li>"; sonIl = s.il; }
      var tel = s.telefon[0] || "";
      h += '<li data-id="' + s.id + '"><button type="button" aria-expanded="false" aria-controls="sbd' + s.id + '"><span>' + esc(s.ad) +
        "<small>" + esc(s.yer !== s.ad && s.yer !== s.il ? s.yer + " · " + s.il : s.il) + "</small></span><em>" + esc(tel) + "</em></button>" +
        '<div class="sb-detay" id="sbd' + s.id + '" hidden></div></li>';
    });
    $("#sbListe").innerHTML = h;
    $("#sbBos").hidden = sonuc.length > 0;
    $("#sbSayi").innerHTML = "<b>" + sonuc.length + "</b>şube";
    noktaGuncelle(sonuc);
    $$("#sbHizli button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.il === il); });
  }
  function detayAc(id, kaydir) {
    var li = $('#sbListe li[data-id="' + id + '"]'); if (!li) return;
    var b = $("button", li), d = $(".sb-detay", li), s = SB.filter(function (x) { return x.id === id; })[0];
    var ac = b.getAttribute("aria-expanded") !== "true";
    $$("#sbListe button[aria-expanded=true]").forEach(function (x) { x.setAttribute("aria-expanded", "false"); x.nextElementSibling.hidden = true; });
    if (!ac) { acik = null; halka(null); return; }
    var h = "<p>" + (s.adres ? esc(s.adres) : "<span class=\"sb-yaklasik\">Adres eski sitede yazmıyor; çağrı merkezinden öğrenebilirsiniz.</span>") + "</p>";
    var e = '<div class="sb-eylem">';
    s.telefon.forEach(function (t) { e += '<a class="baglanti-ok" href="' + telHref(t) + '">Ara · ' + esc(t) + "</a>"; });
    s.eposta.forEach(function (t) { e += '<a class="baglanti-ok" href="mailto:' + esc(t) + '">' + esc(t) + "</a>"; });
    e += '<a class="baglanti-ok" href="https://www.google.com/maps/search/?api=1&amp;query=' + s.enlem + "," + s.boylam + '" target="_blank" rel="noopener">Yol tarifi <span aria-hidden="true">↗</span></a>';
    if (s.konum === "yaklasik") e += '<span class="sb-yaklasik">Konum yaklaşık (ilçe/şehir merkezi)</span>';
    d.innerHTML = h + e + "</div>";
    d.hidden = false; b.setAttribute("aria-expanded", "true"); acik = id; halka(s);
    if (kaydir) li.scrollIntoView({ block: "center", behavior: OZK.azHareket ? "auto" : "smooth" });
  }
  function noktalarKur() {
    var g = $("#sbNoktalar");
    SB.forEach(function (s) {
      var p = xy(s), c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", p[0].toFixed(1)); c.setAttribute("cy", p[1].toFixed(1)); c.setAttribute("r", "4");
      c.setAttribute("class", "sb-nokta"); c.dataset.id = s.id; c.dataset.il = s.il;
      var t = document.createElementNS(NS, "title"); t.textContent = s.ad + " · " + s.il; c.appendChild(t);
      g.appendChild(c);
    });
    var r = document.createElementNS(NS, "circle"); r.setAttribute("class", "sb-halka"); r.setAttribute("r", "11"); r.style.display = "none"; r.id = "sbHalka";
    g.appendChild(r);
    g.addEventListener("click", function (e) {
      var c = e.target.closest(".sb-nokta"); if (!c) return;
      var id = +c.dataset.id;
      if (ilKutu.value && ilKutu.value !== c.dataset.il) { ilKutu.value = c.dataset.il; ara.value = ""; listeCiz(); }
      else if (!$('#sbListe li[data-id="' + id + '"]')) { ilKutu.value = c.dataset.il; ara.value = ""; listeCiz(); }
      detayAc(id, true);
    });
  }
  function noktaGuncelle(sonuc) {
    var ids = {}; sonuc.forEach(function (s) { ids[s.id] = 1; });
    var hepsi = sonuc.length === SB.length;
    $$("#sbNoktalar .sb-nokta").forEach(function (c) {
      var v = !!ids[c.dataset.id];
      c.classList.toggle("secili", v && !hepsi);
      c.setAttribute("r", v && !hepsi ? "5.5" : "4");
    });
    halka(null);
  }
  function halka(s) {
    var r = $("#sbHalka"); if (!r) return;
    if (!s) { r.style.display = "none"; return; }
    var p = xy(s); r.setAttribute("cx", p[0].toFixed(1)); r.setAttribute("cy", p[1].toFixed(1)); r.style.display = "";
  }

  $("#sbListe").addEventListener("click", function (e) {
    var b = e.target.closest("li[data-id] > button"); if (!b) return;
    detayAc(+b.parentNode.dataset.id, false);
  });
  ara.addEventListener("input", function () { listeCiz(); });
  ilKutu.addEventListener("change", function () { listeCiz(); });
  $("#sbHizli").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    ilKutu.value = b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.il; listeCiz();
  });

  fetch("icerik/seyahat-bilgileri-subeler.json").then(function (r) { return r.json(); }).then(function (v) {
    SB = v.subeler.slice().sort(function (a, b) { return a.il.localeCompare(b.il, "tr") || a.ad.localeCompare(b.ad, "tr"); });
    var sayac = {};
    SB.forEach(function (s) { sayac[s.il] = (sayac[s.il] || 0) + 1; });
    Object.keys(sayac).sort(function (a, b) { return a.localeCompare(b, "tr"); }).forEach(function (il) {
      var o = document.createElement("option"); o.value = il; o.textContent = il + " (" + sayac[il] + ")"; ilKutu.appendChild(o);
    });
    var hizli = ["Konya", "Antalya", "İstanbul", "Ankara", "Mersin", "Bursa", "İzmir", "Adana"], h = "";
    hizli.forEach(function (il) { if (sayac[il]) h += '<button type="button" data-il="' + il + '" aria-pressed="false">' + il + "<small>" + sayac[il] + "</small></button>"; });
    $("#sbHizli").innerHTML = h;
    var p = OZK.parametre.get("il");
    ilKutu.value = p && sayac[p] ? p : ilSec;
    noktalarKur(); listeCiz();
  }).catch(function () { $("#sbBos").hidden = false; $("#sbSayi").textContent = "Şube listesi yüklenemedi"; });
})();
