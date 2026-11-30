/* Özkaymak site v3 — OTELLER (P3): bölge süzgeci + şematik harita, liste önizlemesi, galeri şeridi, ışık kutusu. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  /* ---------- BÖLGE SÜZGECİ (düğmeler + harita noktaları) ---------- */
  var dugmeler = $$(".otel-suzgec button"), satirlar = $$(".otel-liste > li"), noktalar = $$(".hr-nokta"), harita = $(".otel-harita"), bos = $(".otel-liste__bos");
  function suz(bolge) {
    dugmeler.forEach(function (d) { d.setAttribute("aria-pressed", d.dataset.bolge === bolge ? "true" : "false"); });
    var say = 0;
    satirlar.forEach(function (li) { var g = bolge === "hepsi" || li.dataset.bolge === bolge; li.hidden = !g; if (g) say++; });
    noktalar.forEach(function (n) { n.classList.toggle("etkin", n.dataset.bolge === bolge); });
    if (harita) harita.classList.toggle("suzuldu", bolge !== "hepsi");
    if (bos) bos.hidden = say > 0;
    var ilk = satirlar.filter(function (li) { return !li.hidden; })[0];
    if (ilk) onizle($("a", ilk));
  }
  dugmeler.forEach(function (d) { d.addEventListener("click", function () { suz(d.dataset.bolge); }); });
  noktalar.forEach(function (n) {
    var sec = function () { suz(n.classList.contains("etkin") ? "hepsi" : n.dataset.bolge); };
    n.addEventListener("click", sec);
    n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(); } });
  });

  /* ---------- LİSTE ÖNİZLEMESİ ---------- */
  var onImg = $(".otel-onizleme__kap img"), onAd = $(".otel-onizleme figcaption b"), onYer = $(".otel-onizleme figcaption span"), zaman;
  function onizle(a) {
    if (!a || !onImg || onImg.getAttribute("src") === a.dataset.onizleme) return;
    satirlar.forEach(function (li) { li.classList.toggle("secili", li.contains(a)); });
    onAd.textContent = a.dataset.ad; onYer.textContent = a.dataset.yer;
    if (OZK.azHareket) { onImg.src = a.dataset.onizleme; return; }
    onImg.classList.add("degisiyor");
    clearTimeout(zaman);
    zaman = setTimeout(function () {
      onImg.src = a.dataset.onizleme;
      var bitir = function () { onImg.classList.remove("degisiyor"); };
      if (onImg.complete) requestAnimationFrame(bitir); else onImg.onload = bitir;
    }, 180);
  }
  satirlar.forEach(function (li) {
    var a = $("a", li);
    a.addEventListener("mouseenter", function () { onizle(a); });
    a.addEventListener("focus", function () { onizle(a); });
  });

  /* ---------- GALERİ ŞERİDİ ---------- */
  $$(".galeri").forEach(function (g) {
    var serit = $(".galeri__serit", g), ogeler = $$("li", serit), sayac = $(".galeri__sayac b", g);
    var geri = $('[data-yon="-1"]', g), ileri = $('[data-yon="1"]', g);
    function sira() {
      var sol = serit.getBoundingClientRect().left, en = 0, fark = 1e9;
      ogeler.forEach(function (li, i) { var d = Math.abs(li.getBoundingClientRect().left - sol - parseFloat(getComputedStyle(serit).paddingLeft)); if (d < fark) { fark = d; en = i; } });
      if (serit.scrollLeft + serit.clientWidth >= serit.scrollWidth - 4) en = ogeler.length - 1;
      return en;
    }
    function guncelle() {
      var i = sira();
      sayac.textContent = String(i + 1).padStart(2, "0");
      geri.disabled = serit.scrollLeft <= 2;
      ileri.disabled = serit.scrollLeft + serit.clientWidth >= serit.scrollWidth - 4;
    }
    function git(yon) {
      var i = Math.max(0, Math.min(ogeler.length - 1, sira() + yon));
      var hedef = ogeler[i].offsetLeft - parseFloat(getComputedStyle(serit).paddingLeft);
      serit.scrollTo({ left: hedef, behavior: OZK.azHareket ? "auto" : "smooth" });
    }
    geri.addEventListener("click", function () { git(-1); });
    ileri.addEventListener("click", function () { git(1); });
    serit.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); git(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); git(-1); }
    });
    var bekle = false;
    serit.addEventListener("scroll", function () { if (!bekle) { bekle = true; requestAnimationFrame(function () { bekle = false; guncelle(); }); } }, { passive: true });
    addEventListener("resize", guncelle);
    guncelle();
    ogeler.forEach(function (li, i) { $("button", li).addEventListener("click", function () { kutuAc(g, i); }); });
  });

  /* ---------- IŞIK KUTUSU ---------- */
  var kutu = $(".isik-kutusu"), kImg = kutu && $("img", kutu), kYazi = kutu && $("figcaption", kutu), kGaleri = null, kSira = 0, donus = null;
  function kutuGoster() {
    var imgler = $$(".galeri__serit img", kGaleri), im = imgler[kSira];
    kImg.src = im.getAttribute("src"); kImg.alt = im.alt;
    kYazi.textContent = im.alt + " · " + (kSira + 1) + " / " + imgler.length;
  }
  function kutuAc(g, i) {
    if (!kutu || typeof kutu.showModal !== "function") return;
    kGaleri = g; kSira = i; donus = document.activeElement;
    kutuGoster(); kutu.showModal(); document.documentElement.style.overflow = "hidden";
  }
  function kutuKapat() { if (kutu.open) kutu.close(); }
  function kaydir(y) { var n = $$(".galeri__serit img", kGaleri).length; kSira = (kSira + y + n) % n; kutuGoster(); }
  if (kutu) {
    $(".isik-kutusu__kapat", kutu).addEventListener("click", kutuKapat);
    $$(".isik-kutusu__ok", kutu).forEach(function (b) { b.addEventListener("click", function () { kaydir(+b.dataset.yon); }); });
    kutu.addEventListener("click", function (e) { if (e.target === kutu) kutuKapat(); });
    kutu.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") kaydir(1); if (e.key === "ArrowLeft") kaydir(-1); });
    kutu.addEventListener("close", function () { document.documentElement.style.overflow = ""; if (donus) donus.focus(); });
  }
})();
