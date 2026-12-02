/* Özkaymak site v3 — ORTAK betik (her sayfada, sayfa betiğinden önce). Yalnız iskelet sahibi değiştirir.
   Sağladıkları: üst menü (gizlen/göster, koyu bölümde koyu tema, açılır alt menüler, mobil menü),
   demo formlar, .belir / [data-sirali] belirmesi, .sekmeler etkin bölüm, iç sayfa başında yürüyen otobüs,
   .dev-yazi kayması. Dış kütüphane yok. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var parametre = new URLSearchParams(location.search);
  var vh = innerHeight;

  /* ---------- ÜST MENÜ ---------- */
  var ust = $("#ust"), menuAc = $("#menuAc"), sonY = scrollY;
  function menuKapat() {
    if (!ust) return;
    ust.classList.remove("acik");
    if (menuAc) { menuAc.setAttribute("aria-expanded", "false"); menuAc.setAttribute("aria-label", "Menüyü aç"); }
    $$(".ust-oge.acik").forEach(function (o) { o.classList.remove("acik"); var b = $("button", o); if (b) b.setAttribute("aria-expanded", "false"); });
  }
  if (menuAc) menuAc.addEventListener("click", function () {
    var a = ust.classList.toggle("acik");
    menuAc.setAttribute("aria-expanded", a); menuAc.setAttribute("aria-label", a ? "Menüyü kapat" : "Menüyü aç");
  });
  $$(".ust-oge > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var oge = b.parentNode, acik = !oge.classList.contains("acik");
      $$(".ust-oge.acik").forEach(function (o) { if (o !== oge) { o.classList.remove("acik"); $("button", o).setAttribute("aria-expanded", "false"); } });
      oge.classList.toggle("acik", acik); b.setAttribute("aria-expanded", acik);
    });
  });
  document.addEventListener("click", function (e) { if (ust && !ust.contains(e.target)) { $$(".ust-oge.acik").forEach(function (o) { o.classList.remove("acik"); $("button", o).setAttribute("aria-expanded", "false"); }); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") menuKapat(); });
  $$(".ust-menu a").forEach(function (a) { a.addEventListener("click", menuKapat); });

  // etkin sayfa: aria-current + üst öğe vurgusu
  var sayfa = document.body.dataset.sayfa || "index";
  $$(".ust a[href], .alt a[href]").forEach(function (a) {
    var h = a.getAttribute("href");
    if (h === sayfa + ".html") a.setAttribute("aria-current", "page");
  });
  $$(".ust-oge[data-grup]").forEach(function (o) {
    if (o.dataset.grup.split(" ").indexOf(sayfa) > -1) o.classList.add("ust-oge--etkin");
  });

  var temali = [];
  function temaTopla() { temali = $$("[data-tema]").filter(function (el) { return el.tagName !== "DIV"; }); }
  temaTopla();
  function menuGuncelle() {
    if (!ust) return;
    var y = scrollY;
    if (y > 90 && y > sonY + 4 && !ust.classList.contains("acik")) ust.classList.add("gizli");
    else if (y < sonY - 4 || y <= 90) ust.classList.remove("gizli");
    document.body.classList.toggle("ust-gizli", ust.classList.contains("gizli"));
    sonY = y;
    var tema = "acik";
    for (var i = 0; i < temali.length; i++) {
      var r = temali[i].getBoundingClientRect();
      if (r.top <= 32 && r.bottom > 32) tema = temali[i].dataset.tema;
    }
    ust.classList.toggle("koyu", tema === "koyu");
  }

  /* ---------- DEMO FORMLAR ----------
     <form data-demo> gönderilmez; hiçbir veri hiçbir yere gitmez. Sayfa betiği şu olayı dinler:
     form.addEventListener("demo-gonder", function (e) { e.detail.veri ... }) */
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f.matches("form[data-demo]")) return;
    e.preventDefault();
    if (!f.checkValidity()) { f.reportValidity(); return; }
    var veri = {};
    new FormData(f).forEach(function (v, k) { veri[k] = v; });
    var olay = new CustomEvent("demo-gonder", { detail: { veri: veri }, cancelable: true });
    if (f.dispatchEvent(olay)) {
      var s = $(".form-sonuc", f);
      if (s) s.innerHTML = "<b>Demo:</b> form gönderilmedi; gerçek sitede bu adımda işlem yapılır.";
    }
  });

  /* ---------- BELİRME ---------- */
  var gozcu = ("IntersectionObserver" in window && !azHareket) ? new IntersectionObserver(function (ks) {
    ks.forEach(function (k) {
      if (k.isIntersecting) {
        var el = k.target;
        if (el.hasAttribute("data-sirali")) $$(":scope > *", el).forEach(function (c, i) { c.style.transitionDelay = (i * 70) + "ms"; });
        el.classList.add("gorundu"); gozcu.unobserve(el);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function belirt(kap) {
    $$(".belir, [data-sirali]", kap || document).forEach(function (el) {
      if (gozcu && !parametre.has("y")) gozcu.observe(el); else el.classList.add("gorundu");
    });
  }
  belirt();

  /* ---------- SEKMELER: etkin bölüm ---------- */
  var sekmeLink = $$(".sekmeler a[href^='#']");
  var sekmeHedef = sekmeLink.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  function sekmeGuncelle() {
    if (!sekmeLink.length) return;
    var etkin = -1;
    sekmeHedef.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < vh * 0.4) etkin = i; });
    sekmeLink.forEach(function (a, i) {
      var e = i === etkin;
      if (e !== a.classList.contains("etkin")) {
        a.classList.toggle("etkin", e);
        if (e && a.scrollIntoView && a.parentNode.parentNode.scrollWidth > a.parentNode.parentNode.clientWidth) a.parentNode.parentNode.scrollLeft = a.offsetLeft - 16;
      }
    });
  }

  /* ---------- İÇ SAYFA BAŞI: yer çizgisinde yürüyen otobüs + .dev-yazi kayması ---------- */
  var araclar = $$(".sayfa-bas__arac"), devler = $$(".dev-yazi");
  function sahneGuncelle() {
    araclar.forEach(function (a) {
      var bas = a.closest(".sayfa-bas"), r = bas.getBoundingClientRect();
      var p = clamp(-r.top / Math.max(1, r.height), 0, 1);
      var w = a.offsetWidth, W = bas.clientWidth;
      var x = W * 0.06 + p * (W * 0.9 - w);
      a.style.transform = "translateX(" + x + "px)";
    });
    devler.forEach(function (d) {
      var r = d.parentNode.getBoundingClientRect();
      var p = (vh - r.top) / (vh + r.height);
      d.style.transform = "translateX(" + (innerWidth * 0.06 - p * innerWidth * 0.8) + "px)";
    });
  }

  /* ---------- DÖNGÜ ---------- */
  var bekliyor = false;
  function guncelle() { bekliyor = false; menuGuncelle(); sekmeGuncelle(); if (!azHareket) sahneGuncelle(); }
  addEventListener("scroll", function () { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }, { passive: true });
  addEventListener("resize", function () { vh = innerHeight; temaTopla(); guncelle(); });

  // ekran görüntüsü için: ?y=piksel (ana sayfa betiği kendi kaydırmasını yapar)
  if (sayfa !== "index" && parametre.has("y")) {
    history.scrollRestoration = "manual";
    addEventListener("load", function () { scrollTo(0, +parametre.get("y")); sonY = scrollY; guncelle(); });
  }
  guncelle();

  /* ---------- PAYLAŞILAN YARDIMCILAR ---------- */
  window.OZK = {
    azHareket: azHareket,
    parametre: parametre,
    belirt: belirt,
    menuKapat: menuKapat,
    temaTopla: temaTopla,
    tl: function (n) { return Number(n).toLocaleString("tr-TR") + " TL"; },
    sehirler: ["Konya", "İstanbul", "Ankara", "İzmir", "Antalya", "Alanya", "Manavgat", "Seydişehir", "Adana", "Mersin", "Afyon", "Kütahya", "Bursa", "Samsun"],
    /* YHT + otobüs aktarmalı yön mü? (Ankara/İstanbul → Akdeniz) */
    yhtYonu: function (a, b) { return /^(Ankara|İstanbul)$/.test(a) && /^(Antalya|Alanya|Manavgat|Seydişehir)$/.test(b); },
    /* bilet akışı adresi: OZK.biletAdresi({nereden, nereye, tarih, koltuk, mod})
       koltuk (ya da mod) varsa doğrudan koltuk sayfası; yoksa sefer listesi. */
    biletAdresi: function (o) {
      o = o || {};
      if (o.koltuk !== undefined && o.koltuk !== "") return "satis/koltuk.html?koltuk=" + encodeURIComponent(o.koltuk);
      if (o.mod) return "satis/koltuk.html";
      var q = new URLSearchParams();
      ["nereden", "nereye", "tarih"].forEach(function (k) { if (o[k] !== undefined && o[k] !== "") q.set(k, o[k]); });
      var t = q.toString();
      return "satis/seferler.html" + (t ? "?" + t : "");
    }
  };
})();
