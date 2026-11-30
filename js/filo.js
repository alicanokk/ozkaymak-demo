/* Filo (P2): model seçici + kabin noktaları. Dış kaynak yok. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  /* Model bilgileri: yalnız eski sitedeki model listesi + çekim bilgisi; adet yazılmaz. */
  var MODEL = {
    tourismo: { marka: "Mercedes-Benz", ad: "Tourismo", foto: true,
      metin: "Kabin görüntülerini bu sayfada gördüğünüz, 2+1 koltuk düzenli Tourismo'muz. Koltuk arkası ekran, kumaş koltuklar ve ahşap görünümlü zemin." },
    travego: { marka: "Mercedes-Benz", ad: "Travego",
      metin: "Filomuzdaki Mercedes-Benz modellerinden. Bu modelin Özkaymak fotoğrafı eklenince burada gerçek görüntüyle yer alacak." },
    tourliner: { marka: "Neoplan", ad: "Tourliner",
      metin: "Filomuzdaki Neoplan modellerinden. Bu modelin Özkaymak fotoğrafı eklenince burada gerçek görüntüyle yer alacak." },
    cityliner: { marka: "Neoplan", ad: "Cityliner",
      metin: "Filomuzdaki Neoplan modellerinden. Bu modelin Özkaymak fotoğrafı eklenince burada gerçek görüntüyle yer alacak." }
  };
  var foto = $('[data-panel="tourismo"]'), cizim = $('[data-panel="diger"]');
  function sec(ad) {
    var m = MODEL[ad]; if (!m) return;
    $$("#flListe button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.model === ad); });
    foto.hidden = !m.foto; cizim.hidden = !!m.foto;
    $("#flMarka").textContent = m.marka;
    $("#flAd").textContent = m.ad;
    $("#flMetin").textContent = m.metin;
    $("#flCizimNot").textContent = m.marka + " " + m.ad + ": Özkaymak fotoğrafı henüz yok.";
    $("#flCizimAd").textContent = "Temsili otobüs çizimi: " + m.marka + " " + m.ad;
  }
  $("#flListe").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-model]"); if (b) sec(b.dataset.model);
  });
  $("#flListe").addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    var bs = $$("#flListe button"), i = bs.indexOf(document.activeElement); if (i < 0) return;
    e.preventDefault();
    var n = bs[(i + (e.key === "ArrowDown" ? 1 : bs.length - 1)) % bs.length];
    n.focus(); sec(n.dataset.model);
  });

  /* Kabin noktaları ↔ lejant */
  function etkin(n) {
    $$(".fl-nokta").forEach(function (b) { b.classList.toggle("etkin", b.dataset.n === n); b.setAttribute("aria-pressed", b.dataset.n === n); });
    $$("#flLejant li").forEach(function (li) { li.classList.toggle("etkin", li.dataset.n === n); });
  }
  $$(".fl-nokta").forEach(function (b) {
    b.addEventListener("click", function () { etkin(b.classList.contains("etkin") ? null : b.dataset.n); });
    b.addEventListener("mouseenter", function () { etkin(b.dataset.n); });
    b.addEventListener("focus", function () { etkin(b.dataset.n); });
  });
  $$("#flLejant li").forEach(function (li) {
    li.addEventListener("mouseenter", function () { etkin(li.dataset.n); });
  });
  var model = OZK.parametre.get("model");
  if (model) sec(model);
})();
