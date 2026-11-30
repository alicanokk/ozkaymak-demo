/* Özkaymak site v3 — YASAL (P3): okuma ilerlemesi, «tümünü aç», adresle gelen bölümü açma, tek belge yazdırma. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  /* okuma ilerlemesi (sayfanın en üstünde ince kırmızı çizgi) */
  var cizgi = $(".yasal-ilerleme span"), bekle = false;
  function ilerle() {
    bekle = false;
    var h = document.documentElement.scrollHeight - innerHeight;
    if (cizgi) cizgi.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")";
  }
  addEventListener("scroll", function () { if (!bekle) { bekle = true; requestAnimationFrame(ilerle); } }, { passive: true });
  ilerle();

  /* tümünü aç / kapat */
  function dugmeGuncelle(b) {
    var d = $$("details", document.getElementById(b.dataset.hepsi)), acik = d.length && d.every(function (x) { return x.open; });
    b.textContent = acik ? "Tümünü kapat" : "Tümünü aç";
    b.setAttribute("aria-expanded", acik ? "true" : "false");
  }
  $$("[data-hepsi]").forEach(function (b) {
    var belge = document.getElementById(b.dataset.hepsi);
    b.addEventListener("click", function () {
      var d = $$("details", belge), ac = !d.every(function (x) { return x.open; });
      d.forEach(function (x) { x.open = ac; });
      dugmeGuncelle(b);
    });
    $$("details", belge).forEach(function (x) { x.addEventListener("toggle", function () { dugmeGuncelle(b); }); });
  });

  /* her belgenin ilk bölümü açık gelsin; adresle gelinen alt bölüm (#kvkk-3) açılsın */
  $$(".yasal-belge").forEach(function (s) { var d = $("details", s); if (d) d.open = true; });
  function hashAc() {
    var h = location.hash.slice(1); if (!h) return;
    var el = document.getElementById(h);
    if (el && el.tagName === "DETAILS") { el.open = true; el.scrollIntoView(); }
  }
  addEventListener("hashchange", hashAc); hashAc();

  /* tek belge yazdır: o belgenin tüm bölümleri açılır, diğerleri gizlenir */
  $$("[data-yazdir]").forEach(function (b) {
    b.addEventListener("click", function () {
      var belge = document.getElementById(b.dataset.yazdir), d = $$("details", belge), once = d.map(function (x) { return x.open; });
      d.forEach(function (x) { x.open = true; });
      document.body.classList.add("yazdir-tek"); belge.classList.add("yazdirilan");
      var geri = function () {
        document.body.classList.remove("yazdir-tek"); belge.classList.remove("yazdirilan");
        d.forEach(function (x, i) { x.open = once[i]; });
        removeEventListener("afterprint", geri);
      };
      addEventListener("afterprint", geri);
      print();
    });
  });
})();
