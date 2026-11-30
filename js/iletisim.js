/* İletişim (P2): demo form alan hataları + haritaya şube noktaları. Veri hiçbir yere gitmez. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  /* ---------- FORM (data-demo; ortak.js gönderimi engeller) ---------- */
  var form = $("#ilForm");
  var MESAJ = { ad: "Adınızı yazın.", telefon: "Telefon numaranızı yazın.", konu: "Konu yazın.", eposta: "Geçerli bir e-posta adresi yazın.", mesaj: "Mesajınızı yazın." };
  function denetle(el) {
    var alan = el.closest(".alan"); if (!alan) return;
    var hata = $(".alan__hata", alan), gecerli = el.checkValidity();
    alan.classList.toggle("alan--hatali", !gecerli);
    if (hata) hata.textContent = gecerli ? "" : (MESAJ[el.name] || "Bu alanı doldurun.");
  }
  if (form) {
    form.addEventListener("submit", function () {
      $$(".girdi, .metin-alani", form).forEach(denetle);
      var onay = form.elements.onay;
      var s = $(".form-sonuc", form);
      if (onay && !onay.checked && s) s.innerHTML = "<b>Devam etmek için</b> aydınlatma metnini onaylayın.";
    });
    $$(".girdi, .metin-alani", form).forEach(function (el) {
      el.addEventListener("blur", function () { if (el.value) denetle(el); });
      el.addEventListener("input", function () { if (el.closest(".alan--hatali")) denetle(el); });
    });
    form.addEventListener("demo-gonder", function (e) {
      e.preventDefault();
      var ad = (e.detail.veri.ad || "").split(" ")[0];
      $(".form-sonuc", form).innerHTML = "<b>Demo:</b> Teşekkürler" + (ad ? " " + ad.replace(/[<>&"]/g, "") : "") + ". Form gönderilmedi; gerçek sitede mesajınız çağrı merkezine iletilir.";
      form.reset();
    });
  }

  /* ---------- HARİTA: şube noktaları (yerel veri) ---------- */
  var K = 51.5, LON0 = 25.6, LAT0 = 42.3, ASP = 1.29, NS = "http://www.w3.org/2000/svg";
  fetch("icerik/seyahat-bilgileri-subeler.json").then(function (r) { return r.json(); }).then(function (v) {
    var g = $("#ilNoktalar"), gor = {};
    v.subeler.forEach(function (s) {
      var x = ((s.boylam - LON0) * K).toFixed(0), y = ((LAT0 - s.enlem) * K * ASP).toFixed(0);
      if (gor[x + "," + y]) return; gor[x + "," + y] = 1;
      var c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", "3.2"); c.setAttribute("class", "il-sube");
      g.appendChild(c);
    });
  }).catch(function () {});
})();
