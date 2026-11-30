/* bilet.html: koltuk seçimi bilet/ altındaki 3D akışta. ?mod=kus|ic ya da ?koltuk=N ile gelindiyse doğrudan oraya geçilir
   (adres sözleşmesi: SAYFA-SOZLESMESI.md). Parametresiz gelişte sayfa kalır, sefer özeti gösterilir. Veri gönderilmez. */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search);
  var mod = q.get("mod"), koltuk = parseInt(q.get("koltuk"), 10);
  var hedef = new URLSearchParams();
  if (mod === "kus" || mod === "ic") hedef.set("mod", mod);
  if (koltuk >= 1 && koltuk <= 36) hedef.set("koltuk", String(koltuk));
  if (hedef.toString()) { location.replace("bilet/index.html?" + hedef.toString()); return; }

  var nereden = (q.get("nereden") || "").trim(), nereye = (q.get("nereye") || "").trim(), tarih = (q.get("tarih") || "").trim();
  if (nereden || nereye || tarih) {
    var not = document.getElementById("blIstek");
    var g = (nereden || "—") + " → " + (nereye || "—");
    not.textContent = "Aradığınız: " + g + (tarih ? " · " + tarih : "") + ". Bu demoda koltuk seçimi örnek Konya → Ankara seferiyle gösterilir; gerçek sefer listesi satış sisteminden gelir.";
    not.hidden = false;
  }
})();
