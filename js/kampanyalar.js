/* Kampanyalar — P1. Kaydırmaya bağlı: sayfa başı KM/SA, +PARA yankı kayması, «nasıl» bölümünde yürüyen otobüs ve duraklar. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var az = window.OZK && OZK.azHareket;

  var hiz = $(".p1-hiz span"), bas = $(".sayfa-bas");
  var yanki = $(".pp-yanki"), cumle = $(".pp-cumle");
  var yol = $("#nasilYol"), arac = $("#nasilArac"), iz = $("#nasilIz");
  var duraklar = $$(".durak"), noktalar = $$(".nasil-nokta");
  var dev = $("#nasilDev"), nHiz = $("#nasilHiz");
  var esik = [1 / 6, 0.5, 5 / 6];

  function guncelle() {
    bekle = false;
    var vh = innerHeight;
    if (hiz && bas) {
      var rb = bas.getBoundingClientRect();
      hiz.textContent = Math.round(clamp(-rb.top / Math.max(1, rb.height * 0.8), 0, 1) * 90);
    }
    if (yanki && cumle) {
      var rc = cumle.getBoundingClientRect();
      var pc = clamp((vh - rc.top) / (vh + rc.height), 0, 1);
      yanki.style.transform = "translate(" + (0.04 - pc * 0.08).toFixed(3) + "em," + (0.22 - pc * 0.2).toFixed(3) + "em)";
    }
    if (yol && arac) {
      var ry = yol.getBoundingClientRect();
      // bölüm ekranın altından girip ortasına gelene kadar 0 → 1
      var p = clamp((vh * 0.92 - ry.top) / (vh * 0.75), 0, 1);
      var W = yol.clientWidth, w = arac.offsetWidth;
      var burun = p * W;                       // otobüsün ön ucu
      arac.style.transform = "translateX(" + (burun - w) + "px)";
      if (iz) iz.style.width = clamp(burun, 0, W) + "px";
      if (dev) dev.style.transform = "translateX(" + (W * 0.1 - p * W * 0.5) + "px)";
      if (nHiz) nHiz.textContent = Math.round(Math.sin(Math.PI * Math.min(p, 0.999)) * 90);
      esik.forEach(function (e, i) {
        var gecti = p >= e;
        if (duraklar[i]) duraklar[i].classList.toggle("gecti", gecti);
        if (noktalar[i]) noktalar[i].classList.toggle("gecti", gecti);
      });
    }
  }
  var bekle = false;
  if (az) {
    duraklar.concat(noktalar).forEach(function (d) { d.classList.add("gecti"); });
    if (iz && yol) iz.style.width = "100%";
    if (arac && yol) arac.style.transform = "translateX(" + (yol.clientWidth - arac.offsetWidth) + "px)";
    return;
  }
  addEventListener("scroll", function () { if (!bekle) { bekle = true; requestAnimationFrame(guncelle); } }, { passive: true });
  addEventListener("resize", guncelle);
  addEventListener("load", guncelle);
  guncelle();
})();
