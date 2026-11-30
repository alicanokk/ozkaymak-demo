/* Kurumsal — P1. Haber açılır listesi, sayfa başı hız etiketi, şikâyet/öneri demo formu. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var az = window.OZK && OZK.azHareket;

  /* haberler: satıra dokununca metin açılır */
  $$("#haberListe > li > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var acik = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", acik);
      var m = document.getElementById(b.getAttribute("aria-controls"));
      if (m) m.hidden = !acik;
    });
  });

  /* sayfa başı: ref-4 «KM/SA» etiketi, kaydırmayla 0 → 90 */
  var hiz = $(".p1-hiz span"), bas = $(".sayfa-bas");
  if (hiz && bas) {
    var bekle = false;
    var yaz = function () {
      bekle = false;
      var r = bas.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height * 0.8)));
      hiz.textContent = Math.round(p * 90);
    };
    if (!az) addEventListener("scroll", function () { if (!bekle) { bekle = true; requestAnimationFrame(yaz); } }, { passive: true });
    yaz();
  }

  /* şikâyet / öneri: alan hataları + karakter sayacı (demo; veri hiçbir yere gitmez) */
  var form = $("#soForm");
  if (!form) return;
  var metin = $("#soMetin"), sayac = $("#soSayac");
  if (metin && sayac) metin.addEventListener("input", function () { sayac.textContent = metin.value.length; });
  var mesaj = {
    valueMissing: "Bu alan zorunlu.",
    typeMismatch: "Geçerli bir e-posta yazın.",
    patternMismatch: "Telefon numarasını rakamlarla yazın.",
    tooShort: "Biraz daha ayrıntı yazın (en az 10 karakter)."
  };
  function denetle(g) {
    var alan = g.closest(".alan"); if (!alan) return true;
    var h = $(".alan__hata", alan), v = g.validity, t = "";
    if (!v.valid) for (var k in mesaj) if (v[k]) { t = mesaj[k]; break; }
    alan.classList.toggle("alan--hatali", !!t);
    if (h) h.textContent = t;
    return !t;
  }
  $$(".girdi, .secim, .metin-alani", form).forEach(function (g) {
    g.addEventListener("blur", function () { denetle(g); });
    g.addEventListener("input", function () { if (g.closest(".alan--hatali")) denetle(g); });
  });
  // novalidate: ortak.js checkValidity ile durdurur; burada alan altına Türkçe hata yazıyoruz
  form.addEventListener("submit", function () {
    var ilk = null;
    $$(".girdi, .secim, .metin-alani", form).forEach(function (g) { if (!denetle(g) && !ilk) ilk = g; });
    var onay = $("input[name=aydinlatma]", form);
    if (!ilk && onay && !onay.checked) ilk = onay;
    if (ilk) ilk.focus();
  }, true);
  form.addEventListener("demo-gonder", function (e) {
    e.preventDefault();
    var s = $(".form-sonuc", form);
    var konu = e.detail.veri.konu || "Mesaj";
    if (s) s.innerHTML = "<b>Demo:</b> «" + konu.replace(/[<>&"]/g, "") + "» mesajınız gönderilmedi. Gerçek sitede bu adımda mesaj müşteri hizmetlerine iletilir.";
    form.reset(); if (sayac) sayac.textContent = "0";
  });
})();
