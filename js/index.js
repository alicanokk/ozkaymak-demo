/* Ana sayfa — v4 kaydırma sahneleri. Kamera sabit, otobüs hareket eder. Menü, demo form, belirme: js/ortak.js. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var vw = innerWidth, vh = innerHeight, mobil = vw <= 760;
  var OZK = window.OZK || {};
  var parametre = new URLSearchParams(location.search);
  var ekranModu = parametre.has("y") || parametre.has("vh");

  function ilerleme(el) {
    var r = el.getBoundingClientRect();
    return clamp(-r.top / (r.height - vh), 0, 1);
  }

  /* ---------- SEFER ARAMA → bilet.html ---------- */
  var nereden = $("#nereden"), nereye = $("#nereye"), tarih = $("#tarih"), not = $("#aramaNot");
  OZK.sehirler.forEach(function (s) { nereden.add(new Option(s, s)); nereye.add(new Option(s, s)); });
  nereden.value = "Ankara"; nereye.value = "Alanya";
  var yarin = new Date(Date.now() + 864e5);
  tarih.value = yarin.toISOString().slice(0, 10);
  tarih.min = new Date().toISOString().slice(0, 10);
  function yhtIpucu() {
    return OZK.yhtYonu(nereden.value, nereye.value)
      ? "<b>YHT + Otobüs:</b> Konya'ya hızlı trenle, oradan Özkaymak ile. Ortalama 3–4 saat<span class=\"yildiz\">*</span> daha kısa. <span class=\"dipnot\"><span class=\"yildiz\">*</span>Sefer saatine göre değişir.</span>"
      : "";
  }
  function notYaz(ek) { not.innerHTML = [yhtIpucu(), ek || ""].filter(Boolean).join(" "); }
  nereden.addEventListener("change", function () { notYaz(); });
  nereye.addEventListener("change", function () { notYaz(); });
  $("#arama").addEventListener("submit", function (e) {
    e.preventDefault();
    if (nereden.value === nereye.value) { notYaz("<b>Kalkış ve varış aynı olamaz.</b>"); return; }
    location.href = OZK.biletAdresi({ nereden: nereden.value, nereye: nereye.value, tarih: tarih.value });
  });
  notYaz();

  /* ---------- SAYAÇ ---------- */
  var sayacSayi = $("#sayacSayi"), hedef = 50;
  if (ekranModu || OZK.azHareket) sayacSayi.textContent = hedef;
  else {
    var t0 = performance.now();
    (function say(t) {
      var k = easeOut(clamp((t - t0) / 1400, 0, 1));
      sayacSayi.textContent = Math.round(k * hedef);
      if (k < 1) requestAnimationFrame(say);
    })(t0);
  }

  /* ---------- 1-2 HERO: bagaj hikâyesi ---------- */
  var sahne = $("#sahne"), arac = $("#arac"), kapak = $("#kapak"), valiz = $("#valiz"), bagajIc = $(".bagaj-ic");
  var heroYazi = $("#heroYazi"), sayac = $("#sayac"), zemin = $("#zemin"), yukselen = $("#yukselen"), marki = $("#marki1"), hiz1 = $("#hiz1");
  function hero() {
    var p = ilerleme(sahne);
    var W = mobil ? vw * 0.98 : Math.min(vw * 0.58, vh * 1.07);
    var H = W * 607 / 1800;
    var zem0 = vh * (mobil ? 0.86 : 0.9), zem1 = vh * (mobil ? 0.5 : 0.42);
    var r = ease(seg(p, 0.56, 0.9));
    var lacUst = lerp(vh, zem1, r);
    var zem = Math.min(zem0, lacUst);
    var olcek = lerp(1, mobil ? 0.8 : 0.74, r);
    var x0 = mobil ? vw * 0.01 : vw * 0.1, x1 = mobil ? vw * 0.16 : vw * 0.3;
    var sur = ease(seg(p, 0.5, 0.95));
    var x = lerp(x0, x1, sur);
    var titre = (sur > 0 && sur < 1) ? Math.sin(p * 900) * 0.6 : 0;
    arac.style.width = W + "px";
    arac.style.left = "0px"; arac.style.top = "0px";
    arac.style.transform = "translate(" + x + "px," + (zem - H + titre) + "px) scale(" + olcek + ")";
    arac.style.transformOrigin = "0 100%";

    var yk = seg(p, 0.03, 0.3);
    heroYazi.style.transform = "translateY(" + (-yk * vh * 0.5) + "px)";
    heroYazi.style.opacity = 1 - seg(p, 0.12, 0.28);
    sayac.style.transform = heroYazi.style.transform;
    sayac.style.opacity = heroYazi.style.opacity;
    heroYazi.style.pointerEvents = p > 0.2 ? "none" : "";

    var ac = ease(seg(p, 0.06, 0.17)) * (1 - ease(seg(p, 0.41, 0.5)));
    kapak.style.transform = "perspective(" + (W * 1.2) + "px) rotateX(" + (-ac * 72) + "deg)";
    bagajIc.style.opacity = ac > 0.01 ? 1 : 0;
    var git = ease(seg(p, 0.15, 0.3)), kalk = ease(seg(p, 0.29, 0.34)), gir = ease(seg(p, 0.34, 0.41));
    var vx = lerp(1.04, 0.646, git) * W - 1.04 * W;
    var vy = -kalk * 0.095 * H;
    valiz.style.transform = "translate(" + vx + "px," + vy + "px) scale(" + lerp(1, 0.78, gir) + ")";
    valiz.style.opacity = 1 - gir;
    valiz.style.filter = "brightness(" + lerp(1, 0.35, gir) + ")";
    valiz.style.visibility = gir >= 1 ? "hidden" : "visible";

    zemin.style.top = zem + "px";
    zemin.style.opacity = lacUst < zem0 + 2 ? 0 : 0.55;
    yukselen.style.transform = "translateY(" + (lacUst - vh) + "px)";
    marki.style.opacity = 0.1 * seg(p, 0.55, 0.68);
    marki.style.transform = "translateX(" + (vw * 0.06 - (p - 0.5) * vw * 1.5) + "px)";
    hiz1.style.opacity = seg(p, 0.5, 0.58);
    hiz1.firstChild.textContent = Math.round(seg(p, 0.5, 0.9) * 39);
  }

  /* ---------- KUŞ BAKIŞI KOLTUK PLANI (bilet girişi) ----------
     Mercedes Tourismo 2+1, önü solda. Sürüş yönüne göre tekli sol (planda alt), ikili sağ (planda üst).
     Numaralama örnektir (plaket çekimi yok): sıra r → tekli 3r-2, ikili koridor 3r-1, ikili cam 3r. 7. sırada ikili taraf ikram dolabı. */
  var SIRA = 12, DOLAP_SIRA = 7, DOLU = [2, 3, 7, 8, 14, 23, 26, 27, 30, 34];
  var NS = "http://www.w3.org/2000/svg";
  function el(ad, ozl, ebeveyn) { var e = document.createElementNS(NS, ad); for (var k in ozl) e.setAttribute(k, ozl[k]); if (ebeveyn) ebeveyn.appendChild(e); return e; }
  var plan = $("#plan"), svg = el("svg", { viewBox: "0 0 400 132", "aria-hidden": "false" });
  var kirp = el("clipPath", { id: "planKirp" }, el("defs", {}, svg));
  el("rect", { x: 4, y: 6, width: 392, height: 120, rx: 18 }, kirp);
  el("rect", { "class": "govde", x: 4, y: 6, width: 392, height: 120, rx: 18 }, svg);
  el("line", { "class": "cam-cizgi", x1: 30, y1: 6, x2: 380, y2: 6 }, svg);
  el("line", { "class": "cam-cizgi", x1: 30, y1: 126, x2: 380, y2: 126 }, svg);
  el("line", { "class": "cam-cizgi", x1: 4, y1: 30, x2: 4, y2: 102 }, svg);
  el("line", { "class": "koridor", x1: 56, y1: 77, x2: 388, y2: 77 }, svg);
  el("circle", { "class": "sofor", cx: 26, cy: 100, r: 9 }, svg);
  el("rect", { "class": "dolap", x: 60 + (DOLAP_SIRA - 1) * 27.5, y: 14, width: 22, height: 52, rx: 3 }, svg);
  var goz = el("path", { "class": "goz", d: "M0 0 L-60 -22 L-60 22 Z" }, el("g", { "clip-path": "url(#planKirp)" }, svg));
  var koltukEl = {};
  function koltukCiz(no, x, y) {
    var g = el("g", { "class": "k" + (DOLU.indexOf(no) > -1 ? " dolu" : ""), tabindex: DOLU.indexOf(no) > -1 ? "-1" : "0", role: "button",
      "aria-label": "Koltuk " + no + (DOLU.indexOf(no) > -1 ? ", dolu (örnek)" : ""), "data-no": no, "data-x": x, "data-y": y }, svg);
    el("rect", { x: x - 10, y: y - 10, width: 20, height: 20, rx: 4 }, g);
    var t = el("text", { x: x, y: y + 0.5 }, g); t.textContent = no;
    koltukEl[no] = g;
  }
  for (var r = 1; r <= SIRA; r++) {
    var x = 70 + (r - 1) * 27.5;
    koltukCiz(3 * r - 2, x, 104);
    if (r !== DOLAP_SIRA) { koltukCiz(3 * r, x, 28); koltukCiz(3 * r - 1, x, 52); }
  }
  plan.appendChild(svg);

  var koltuklar = [
    { n: 12, b: "12 · CAM KENARI<br>· İKİLİ", m: "4. sıra, ikili tarafın cam kenarı." },
    { n: 1, b: "1 · ÖN SIRA<br>· TEKLİ", m: "Ön sıra, tek kişilik taraf. Yol, ön camdan önünüzde." },
    { n: 4, b: "4 · İKİNCİ SIRA<br>· TEKLİ", m: "2. sıra, tek kişilik taraf; kapıya ve öne yakın." },
    { n: 16, b: "16 · ORTA BÖLÜM<br>· TEKLİ", m: "6. sıra. Koridor ve ekranlar önünüzde." },
    { n: 19, b: "19 · DOLAP YANI<br>· TEKLİ", m: "7. sıra, ikram dolabının karşısı." }
  ];
  var kBaslik = $("#koltukBaslik"), kMetin = $("#koltukMetin"), modKus = $("#modKus"), modIc = $("#modIc"), panelBilet = $("#panelBilet");
  var seciliNo = 12, sonKaydirmaK = -1;
  function koltukSec(no, bilgi) {
    if (koltukEl[seciliNo]) koltukEl[seciliNo].classList.remove("secili");
    seciliNo = no;
    var g = koltukEl[no]; g.classList.add("secili");
    goz.setAttribute("transform", "translate(" + (+g.dataset.x - 12) + " " + g.dataset.y + ")");
    if (bilgi) { kBaslik.innerHTML = bilgi.b; kMetin.textContent = bilgi.m; }
    else {
      var r = Math.ceil(no / 3), tip = no % 3 === 1 ? "TEKLİ" : (no % 3 === 0 ? "CAM KENARI · İKİLİ" : "KORİDOR · İKİLİ");
      kBaslik.innerHTML = no + " · " + r + ". SIRA<br>· " + tip; kMetin.textContent = "Seçtiğiniz koltuk. Bilet sayfasında buradan bakarak görün.";
    }
    modKus.href = OZK.biletAdresi({ mod: "kus", koltuk: no });
    modIc.href = OZK.biletAdresi({ mod: "ic", koltuk: no });
    panelBilet.href = OZK.biletAdresi({ koltuk: no });
  }
  Object.keys(koltukEl).forEach(function (no) {
    var g = koltukEl[no];
    if (g.classList.contains("dolu")) return;
    var sec = function () { var b = koltuklar.filter(function (k) { return k.n === +no; })[0]; koltukSec(+no, b); };
    g.addEventListener("click", sec);
    g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(); } });
  });
  koltukSec(12, koltuklar[0]);

  /* ---------- 4-6 YOL → TÜRKİYE HARİTASI → PANELLER ----------
     Kuş bakışı otobüs (dıştan, img/otobus-ust.svg). Kaydırdıkça kamera yükselir: yol, seçili hattın haritadaki çizgisidir;
     yakında asfalt gibi kalın, yükseldikçe ince hat çizgisine döner. Sonra otobüs hatta ilerler, en sonda kamera otobüse iner,
     zemin kararır ve koltuk panelleri gelir. Harita: eşdikdörtgen izdüşüm, cos(39°) boylam düzeltmesi, 100 birim = 1° enlem.
     Kıyı, sınır ve göller Natural Earth 1:10m verisinden aynı izdüşümle üretilip index.html'e gömülü (harKomsu/harKara/harGol); il merkezleri gerçek koordinat. */
  function P(la, lo) { return [(lo - 25.5) * 77.7, (42.3 - la) * 100]; }
  // Hatlar: Konya terminalinden ana karayolu koridoru boyunca (temsili). Enlem, boylam çiftleri.
  var HATLAR = [
    { k: "ankara", ad: "Konya › Ankara", nereye: "Ankara", bolge: "İç Anadolu",
      y: [37.87,32.48, 38.25,32.55, 38.65,32.83, 39.09,33.08, 39.45,32.98, 39.79,32.81, 39.93,32.86] },
    { k: "istanbul", ad: "Konya › İstanbul", nereye: "İstanbul", bolge: "Marmara",
      y: [37.87,32.48, 38.28,31.91, 38.36,31.42, 38.76,30.54, 39.30,30.45, 39.78,30.52, 39.91,30.04, 40.14,29.98, 40.50,30.25, 40.78,30.40, 40.77,29.92, 40.80,29.43, 40.99,29.05, 41.04,28.90] },
    { k: "alanya", ad: "Konya › Alanya", nereye: "Alanya", bolge: "Akdeniz",
      y: [37.87,32.48, 37.62,32.10, 37.42,31.85, 37.05,31.79, 36.79,31.44, 36.62,31.75, 36.54,32.00] },
    { k: "antalya", ad: "Konya › Antalya", nereye: "Antalya", bolge: "Akdeniz",
      y: [37.87,32.48, 37.62,32.10, 37.42,31.85, 37.05,31.79, 36.79,31.44, 36.92,31.10, 36.89,30.71] },
    { k: "izmir", ad: "Konya › İzmir", nereye: "İzmir", bolge: "Ege",
      y: [37.87,32.48, 38.28,31.91, 38.36,31.42, 38.76,30.54, 38.75,30.00, 38.68,29.41, 38.50,28.70, 38.48,28.14, 38.50,27.70, 38.42,27.14] }
  ];
  // il merkezleri (gerçek koordinat); 4. alan: 1 hat ucu, 2 ikincil; 5. alan: etiket tarafı (r/l/t/b/bl); 6. alan "dar": küçük haritada gizli
  var SEHIRLER = [
    ["Konya", 37.87, 32.48, 1, "r"], ["Ankara", 39.93, 32.86, 1, "r"], ["İstanbul", 41.04, 28.90, 1, "t"], ["Alanya", 36.54, 32.00, 1, "r"],
    ["Antalya", 36.89, 30.71, 1, "l"], ["İzmir", 38.42, 27.14, 1, "l"],
    ["Bursa", 40.19, 29.06, 2, "l"], ["Eskişehir", 39.78, 30.52, 2, "l"], ["Afyon", 38.76, 30.54, 2, "l"], ["Kütahya", 39.42, 29.98, 2, "l"],
    ["Seydişehir", 37.42, 31.85, 2, "l"], ["Manavgat", 36.79, 31.44, 2, "bl", "dar"], ["Aksaray", 38.37, 34.03, 2, "r"], ["Kayseri", 38.72, 35.49, 2, "r"],
    ["Adana", 37.00, 35.32, 2, "r"], ["Mersin", 36.80, 34.64, 2, "b", "dar"], ["Samsun", 41.29, 36.33, 2, "b"], ["Sivas", 39.75, 37.02, 2, "r"],
    ["Trabzon", 41.00, 39.73, 2, "b"], ["Erzurum", 39.90, 41.27, 2, "r"], ["Van", 38.50, 43.38, 2, "b"], ["Diyarbakır", 37.91, 40.24, 2, "r"], ["Gaziantep", 37.07, 37.38, 2, "r"]
  ];
  function egri(d) { // Catmull-Rom → kübik Bezier
    var p = []; for (var i = 0; i < d.length; i += 2) p.push(P(d[i], d[i + 1]));
    var s = "M" + p[0][0].toFixed(2) + " " + p[0][1].toFixed(2);
    for (var j = 0; j < p.length - 1; j++) {
      var a = p[j - 1] || p[j], b = p[j], c = p[j + 1], e = p[j + 2] || c;
      s += "C" + (b[0] + (c[0] - a[0]) / 6).toFixed(2) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(2) + " " +
        (c[0] - (e[0] - b[0]) / 6).toFixed(2) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(2) + " " + c[0].toFixed(2) + " " + c[1].toFixed(2);
    }
    return s;
  }
  var yol = $("#yol"), yolSvg = $("#yolSvg"), dunya = $("#dunya"), yolAna = $("#yolAna"), yolSerit = $("#yolSerit"), hatIz = $("#hatIz"), yolOto = $("#yolOtobus");
  var harAg = $("#harAg"), harKara = $("#harKara"), harGol = $("#harGol"), harHatlar = $("#harHatlar"), harSehir = $("#harSehir");
  var yolKaranlik = $("#yolKaranlik"), yolBaslik = $("#yolBaslik"), panelSol = $("#panelSol"), panelSag = $("#panelSag"), hiz2 = $("#hiz2"), hiz3 = $("#hiz3");
  var hatUst = $("#hatUst"), hatAlt = $("#hatAlt"), hatListe = $("#hatListe"), hatBag = $("#hatBag");
  for (var lo = 10; lo <= 60; lo += 2) { var a1 = P(56, lo), a2 = P(24, lo); el("line", { x1: a1[0], y1: a1[1], x2: a2[0], y2: a2[1] }, harAg); }
  for (var la = 24; la <= 56; la += 1) { var b1 = P(la, 8), b2 = P(la, 62); el("line", { x1: b1[0], y1: b1[1], x2: b2[0], y2: b2[1] }, harAg); }
  HATLAR.forEach(function (h) { h.d = egri(h.y); el("path", { d: h.d }, harHatlar); });
  var sehirEl = SEHIRLER.map(function (s) {
    var g = el("g", { "class": s[3] === 1 ? "birincil" : "ikincil" }, harSehir);
    el("circle", { r: s[3] === 1 ? 4.5 : 2.2 }, g);
    var t = el("text", {}, g); t.textContent = s[0];
    var ara = s[3] === 1 ? 16 : 8; // birincil şehirde etiket seçili halkanın (r 11) dışında başlar
    if (s[4] === "r") { t.setAttribute("x", ara); t.setAttribute("y", 4); }
    else if (s[4] === "l") { t.setAttribute("x", -ara); t.setAttribute("y", 4); t.setAttribute("text-anchor", "end"); }
    else if (s[4] === "t") { t.setAttribute("y", -ara); t.setAttribute("text-anchor", "middle"); }
    else if (s[4] === "bl") { t.setAttribute("x", 4); t.setAttribute("y", ara + 8); t.setAttribute("text-anchor", "end"); } // altta, sola doğru (Alanya halkasından uzak)
    else { t.setAttribute("y", ara + 8); t.setAttribute("text-anchor", "middle"); }
    var h = HATLAR.filter(function (x) { return x.nereye === s[0]; })[0];
    if (h) { g.classList.add("secilebilir"); g.addEventListener("click", function () { hatSec(h.k, true); }); }
    return { g: g, t: t, yon: s[4], ters: false, w: P(s[1], s[2]), ad: s[0], s: s[3], ara: ara, dar: s[5] === "dar" };
  });
  var halka = el("circle", { "class": "halka", r: 11 }, harSehir);
  // Konya'dan önceki kısa yol parçası: yakın planda yol ekranın solundan gelsin (haritada görünmez)
  // Saydamlıkla söndürülünce koyu asfalt açık zeminde düz gri dikdörtgen gibi kalıyordu (tur 2 H7): artık saydamlık yok,
  // kamera yükseldikçe parça Konya'ya doğru kısalır ve ucu degrade ile erir.
  var yolOnceRenk = el("linearGradient", { id: "yolOnceRenk", gradientUnits: "userSpaceOnUse" }, yolSvg.querySelector("defs") || el("defs", {}, yolSvg));
  var yorS = [0, 0.35, 1].map(function (o, i) { return el("stop", { offset: o, "stop-opacity": i ? 1 : 0 }, yolOnceRenk); });
  var yolOnce = el("path", { "class": "yol-once", stroke: "url(#yolOnceRenk)" }); dunya.insertBefore(yolOnce, yolAna);
  var onceB = [0, 0], onceU = [1, 0];
  function yolOnceCiz(L, renk) {
    var x0 = onceB[0] - onceU[0] * L, y0 = onceB[1] - onceU[1] * L;
    var d = L > 0.05 ? "M" + x0.toFixed(2) + " " + y0.toFixed(2) + "L" + onceB[0].toFixed(2) + " " + onceB[1].toFixed(2) : "";
    yolOnce.setAttribute("d", d || "M0 0");
    yolOnce.style.visibility = d ? "visible" : "hidden";
    yolOnceRenk.setAttribute("x1", x0); yolOnceRenk.setAttribute("y1", y0); yolOnceRenk.setAttribute("x2", onceB[0]); yolOnceRenk.setAttribute("y2", onceB[1]);
    yorS.forEach(function (st) { st.setAttribute("stop-color", renk); });
    yolSerit.setAttribute("d", d + " " + hat.d);
  }

  var hat = HATLAR[0], LA = 1, gecisT0 = -1;
  HATLAR.forEach(function (h) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.dataset.hat = h.k; b.setAttribute("aria-pressed", "false");
    b.innerHTML = "<span>" + h.ad + "</span><em>" + h.bolge + "</em>";
    b.addEventListener("click", function () { hatSec(h.k, true); });
    li.appendChild(b); hatListe.appendChild(li);
  });
  function hatSec(k, kullanici) {
    hat = HATLAR.filter(function (h) { return h.k === k; })[0] || HATLAR[0];
    [yolAna, yolSerit, hatIz].forEach(function (p) { p.setAttribute("d", hat.d); });
    LA = yolAna.getTotalLength();
    var o0 = yolAna.getPointAtLength(0), o1 = yolAna.getPointAtLength(3), ou = Math.hypot(o1.x - o0.x, o1.y - o0.y) || 1;
    onceB = [o0.x, o0.y]; onceU = [(o1.x - o0.x) / ou, (o1.y - o0.y) / ou];
    Array.prototype.forEach.call(hatListe.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.dataset.hat === hat.k); });
    sehirEl.forEach(function (s) { s.g.classList.toggle("hedef", s.ad === hat.nereye); s.g.classList.toggle("bas", s.ad === "Konya"); });
    hatBag.href = OZK.biletAdresi({ nereden: "Konya", nereye: hat.nereye });
    hatBag.firstChild.textContent = hat.ad + " sefer ara ";
    if (kullanici && !OZK.azHareket) { gecisT0 = performance.now(); requestAnimationFrame(gecisDongu); }
    yolSahne();
  }
  function gecisDongu() { yolSahne(); if (gecisT0 >= 0) requestAnimationFrame(gecisDongu); }

  // ekran yerleşimi (yeniden boyutlanınca)
  var D = {};
  function yolOlcu() {
    yolSvg.setAttribute("viewBox", "0 0 " + vw + " " + vh);
    D.Z0 = Math.max(vw, vh) / 30;
    D.Zin = D.Z0 * 0.55;
    D.yolPx = clamp(Math.min(vw, vh) * 0.2, 80, 200);
    D.otoPx = D.yolPx * 1.8;
    D.isaretPx = mobil ? 24 : 44; // telefonda tüm ülke küçük ölçekte: işaret şehirleri örtmesin
    D.panelPx = mobil ? Math.min(vh * 0.3, 260) : Math.min(vh * 0.42, 380);
    D.hedefAci = 0;
    D.Syakin = mobil ? [vw * 0.5, vh * 0.36] : [vw * 0.5, vh * 0.42];
    // ölçüler yapışkan kabına göre (bölüm sayfanın neresinde olursa olsun)
    // offset* ölçüleri: yazıların giriş kaydırması (translateY ±24px) ölçüyü bozmasın
    var uAlt = hatUst.offsetTop + hatUst.offsetHeight, uSag = hatUst.offsetLeft + hatUst.offsetWidth;
    var aUst = hatAlt.offsetTop, aSag = hatAlt.offsetLeft + hatAlt.offsetWidth, x0, x1, y0, y1, k0, k1;
    function sigdir(a0, a1, b0, b1) { return Math.min((a1 - a0) / (k1[0] - k0[0]), (b1 - b0) / (k1[1] - k0[1])); }
    // telefon: Türkiye'nin tamamı (Edirne–Van/Hakkari) genişliğe sığar; dikeyde başlık ile hat listesi arasına ortalanır (tur 3 H10)
    if (mobil) { x0 = 8; x1 = vw - 8; y0 = uAlt + 8; y1 = aUst - 6; k0 = P(42.2, 25.55); k1 = P(35.75, 44.85); }
    else {
      // masaüstü: Türkiye'nin tamamı (25,66–44,81 D, 35,82–42,10 K) + pay. İki yerleşimden büyük olanı:
      // (a) yazıların sağı, tam yükseklik (1440/1920) ya da (b) başlık ile hat listesi arası, tam genişlik (768 gibi dik ekran).
      k0 = P(42.25, 25.45); k1 = P(35.7, 44.95);
      var ax0 = Math.max(uSag, aSag) + vw * 0.03, za = sigdir(ax0, vw - 16, 80, vh - 24);
      var zb = sigdir(16, vw - 16, uAlt + 12, aUst - 12);
      if (za >= zb) { x0 = ax0; x1 = vw - 16; y0 = 80; y1 = vh - 24; }
      else { x0 = 16; x1 = vw - 16; y0 = uAlt + 12; y1 = aUst - 12; }
    }
    D.Zf = Math.max(1e-3, sigdir(x0, x1, y0, y1));
    D.C = [(k0[0] + k1[0]) / 2, (k0[1] + k1[1]) / 2];
    D.S = [(x0 + x1) / 2, (y0 + y1) / 2];
    D.Spanel = [vw / 2, vh / 2];
    etiketYerlestir();
  }

  /* Etiket yerleşimi: harita son kadrajındayken (açı 0, ölçek Zf) her şehir etiketi için sırayla aday konumlar denenir;
     kıyı/sınır çizgisine, hat çizgilerine, şehir noktalarına (seçili halka dahil), ekran kenarına ve önceki etiketlere
     değmeyen ilk konum seçilir. Böylece İSTANBUL, ANKARA vb. çizgiyle çakışmaz (tur 2 H7). */
  var cizgiNokta = null;
  function cizgiNoktalari() {
    var n = [];
    Array.prototype.forEach.call(harKara.querySelectorAll("path"), function (p) {
      var bas = null, son = null;
      var parca = p.getAttribute("d").split(/(?=[MZ])/);
      parca.forEach(function (pp) {
        var v = (pp.match(/-?\d+(\.\d+)?/g) || []).map(Number); if (!v.length) { if (bas && son) ekle(son, bas); return; }
        bas = [v[0], v[1]]; son = bas;
        for (var i = 2; i < v.length; i += 2) { var q = [v[i], v[i + 1]]; ekle(son, q); son = q; }
        if (/Z/.test(pp)) ekle(son, bas);
      });
    });
    function ekle(a, b) { var L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / 0.6)); for (var i = 0; i < k; i++) n.push(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k); }
    HATLAR.forEach(function (h) {
      var p = el("path", { d: h.d }), g = el("g", { visibility: "hidden" }, yolSvg); g.appendChild(p);
      var L = p.getTotalLength(); for (var i = 0; i <= 160; i++) { var q = p.getPointAtLength(L * i / 160); n.push(q.x, q.y); }
      yolSvg.removeChild(g);
    });
    return n;
  }
  var ADAY = { r: [1, 0.25, "start"], l: [-1, 0.25, "end"], t: [0, -1, "middle"], b: [0, 1.5, "middle"],
    tr: [0.55, -0.75, "start"], tl: [-0.55, -0.75, "end"], br: [0.55, 1.3, "start"], bl: [-0.55, 1.3, "end"] };
  function etiketYerlestir() {
    if (!cizgiNokta) cizgiNokta = cizgiNoktalari();
    var Z = D.Zf;
    function ek(w) { return [D.S[0] + (w[0] - D.C[0]) * Z, D.S[1] + (w[1] - D.C[1]) * Z]; }
    var ekranN = new Float32Array(cizgiNokta.length);
    for (var i = 0; i < cizgiNokta.length; i += 2) { var e = ek([cizgiNokta[i], cizgiNokta[i + 1]]); ekranN[i] = e[0]; ekranN[i + 1] = e[1]; }
    var engel = sehirEl.map(function (s) { var e = ek(s.w), r = s.s === 1 ? 13 : 4; return [e[0] - r, e[1] - r, e[0] + r, e[1] + r, s]; });
    function cakisir(k, sahip, gevsek) {
      if (k[0] < 4 || k[2] > vw - 4 || k[1] < 4 || k[3] > vh - 4) return true;
      for (var j = 0; j < engel.length; j++) { var o = engel[j]; if (o[4] === sahip) { if (sahip.s === 1) { var cx = (o[0] + o[2]) / 2, cy = (o[1] + o[3]) / 2, dx = Math.max(k[0] - cx, 0, cx - k[2]), dy = Math.max(k[1] - cy, 0, cy - k[3]); if (dx * dx + dy * dy < 144) return true; } continue; } if (!(k[2] <= o[0] || o[2] <= k[0] || k[3] <= o[1] || o[3] <= k[1])) return true; }
      if (gevsek) return false;
      for (var i = 0; i < ekranN.length; i += 2) { var x = ekranN[i], y = ekranN[i + 1]; if (x > k[0] && x < k[2] && y > k[1] && y < k[3]) return true; }
      return false;
    }
    // birincil şehirler önce
    sehirEl.slice().sort(function (a, b) { return a.s - b.s; }).forEach(function (s) {
      var e = ek(s.w), w = s.t.getComputedTextLength(), h = s.s === 1 ? 8 : 7, sira = [s.yon].concat(Object.keys(ADAY).filter(function (k) { return k !== s.yon; }));
      sira = sira.concat(sira.map(function (k) { return k + "+"; })); // sığmazsa aynı yönler 1,8 kat uzakta
      var sec = null, ilk = null, gevsek = false;
      function dene(ad) {
        var uz = /\+$/.test(ad) ? 1.8 : 1; ad = ad.replace("+", "");
        if (sec || !ADAY[ad]) return;
        // y: metnin taban çizgisi. Yanlarda ortalı, üstte noktanın üstünde, altta noktanın altında
        var a = ADAY[ad], ar = s.ara * uz, x = a[0] * ar, y = (ad === "r" || ad === "l") ? h / 2 : a[1] < 0 ? a[1] * ar : ar + h;
        var x0 = a[2] === "start" ? x : a[2] === "end" ? x - w : x - w / 2;
        var k = [e[0] + x0 - 3, e[1] + y - h - 4, e[0] + x0 + w + 3, e[1] + y + 4]; // İ noktası ve 3-4 px boşluk dahil
        var aday = { x: x, y: y, an: a[2], k: k };
        if (!ilk) ilk = aday;
        if (!cakisir(k, s, gevsek)) sec = aday;
      }
      sira.forEach(dene);
      // telefonda küçük haritada kıyı çizgisine değmeyen yer kalmayabilir: çizgiye değmesine izin ver, etiket/noktaya asla
      if (!sec && mobil) { gevsek = true; sira.forEach(dene); }
      // telefonda ikincil şehir için hiç yer yoksa etiketi gizlenir (nokta kalır); hat uçları ve Konya her zaman yazılır
      s.gizli = mobil && !sec && s.s === 2;
      s.t.style.visibility = s.gizli ? "hidden" : "";
      sec = sec || ilk;
      s.t.setAttribute("x", sec.x.toFixed(1)); s.t.setAttribute("y", sec.y.toFixed(1)); s.t.setAttribute("text-anchor", sec.an);
      if (!s.gizli && !(s.dar && (mobil || D.Zf < 0.5))) engel.push(sec.k);
    });
  }
  function aciFark(a) { return ((a + 180) % 360 + 360) % 360 - 180; }
  function karisim(a, b, t) { // iki renk (#rrggbb) arası
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    return "rgb(" + Math.round(lerp(x >> 16, y >> 16, t)) + "," + Math.round(lerp(x >> 8 & 255, y >> 8 & 255, t)) + "," + Math.round(lerp(x & 255, y & 255, t)) + ")";
  }
  function yolSahne() {
    var p = ilerleme(yol);
    // otobüsün hat üstündeki konumu (dünya birimi)
    var d = p < 0.31 ? lerp(0, 9, seg(p, 0, 0.31)) : lerp(9, LA, ease(seg(p, 0.31, 0.56)));
    if (gecisT0 >= 0) {
      var g = (performance.now() - gecisT0) / 1600;
      if (g >= 1) gecisT0 = -1; else d = Math.min(d, lerp(0, LA, easeOut(g)));
    }
    d = clamp(d, 0, LA);
    var a0 = Math.min(d, LA - 0.6), qa = yolAna.getPointAtLength(a0), qb = yolAna.getPointAtLength(a0 + 0.6), q = yolAna.getPointAtLength(d);
    var yon = Math.atan2(qb.y - qa.y, qb.x - qa.x) * 180 / Math.PI;
    var bus = [q.x, q.y];

    var lnZ0 = Math.log(D.Z0), lnZf = Math.log(D.Zf), lnZin = Math.log(D.Zin);
    var Z, kz, teta, C, S, otoPx, f, cikis = p >= 0.57;
    if (!cikis) {
      Z = Math.exp(lerp(lnZ0, lnZf, ease(seg(p, 0.10, 0.31))));
      // kayan nokta: exp(log Zf) Zf'den çok az küçük çıkabilir → kz = -1e-16 → Math.pow(kz, 1.2) = NaN (360/1920 hatası). Sıkıştır.
      kz = clamp((Math.log(Z) - lnZf) / (lnZ0 - lnZf), 0, 1);
      f = (1 / Z - 1 / D.Z0) / (1 / D.Zf - 1 / D.Z0);
      C = [lerp(bus[0], D.C[0], f), lerp(bus[1], D.C[1], f)];
      S = [lerp(D.Syakin[0], D.S[0], f), lerp(D.Syakin[1], D.S[1], f)];
      teta = (1 - ease(seg(p, 0.12, 0.28))) * aciFark(D.hedefAci - yon);
      otoPx = lerp(D.isaretPx, D.otoPx, Math.pow(kz, 1.2));
    } else {
      var t2 = ease(seg(p, 0.57, 0.67));
      Z = Math.exp(lerp(lnZf, lnZin, t2));
      kz = 0;
      f = (1 / Z - 1 / D.Zin) / (1 / D.Zf - 1 / D.Zin);
      C = [lerp(bus[0], D.C[0], f), lerp(bus[1], D.C[1], f)];
      S = [lerp(D.Spanel[0], D.S[0], f), lerp(D.Spanel[1], D.S[1], f)];
      teta = t2 * aciFark(90 - yon);
      otoPx = lerp(D.isaretPx, D.panelPx, t2);
    }
    dunya.setAttribute("transform", "translate(" + S[0].toFixed(2) + " " + S[1].toFixed(2) + ") rotate(" + teta.toFixed(3) + ") scale(" + Z.toFixed(5) + ") translate(" + (-C[0]).toFixed(3) + " " + (-C[1]).toFixed(3) + ")");
    // yol: yakında koyu asfalt, uzakta lacivert hat çizgisi
    var yolPx = lerp(2.4, D.yolPx, Math.pow(kz, 2.2));
    yolAna.style.strokeWidth = yolPx / Z;
    yolAna.style.stroke = karisim("#0c0f16", "#20386c", 1 - kz);
    yolOnce.style.strokeWidth = yolPx / Z;
    yolOnceCiz(40 * ease(seg(kz, 0.45, 0.9)), yolAna.style.stroke);
    yolSerit.style.strokeWidth = 4 / Z;
    yolSerit.style.strokeDasharray = (34 / Z) + " " + (42 / Z);
    yolSerit.style.opacity = 0.35 * seg(kz, 0.55, 0.85);
    hatIz.style.strokeWidth = 4.5 / Z;
    hatIz.style.strokeDasharray = d + " " + (LA + 10);
    hatIz.style.opacity = 1 - seg(kz, 0.04, 0.3);
    var haritaG = 1 - seg(kz, 0.15, 0.7);
    harAg.style.opacity = haritaG; harHatlar.style.opacity = haritaG;
    // şehir etiketleri ekran boyutunda sabit kalır
    var ct = Math.cos(teta * Math.PI / 180), st = Math.sin(teta * Math.PI / 180);
    function ekran(w) { var x = (w[0] - C[0]) * Z, y = (w[1] - C[1]) * Z; return [S[0] + x * ct - y * st, S[1] + x * st + y * ct]; }
    sehirEl.forEach(function (s) {
      var e = ekran(s.w);
      var gor = s.ad === "Konya" ? 1 - seg(kz, 0.55, 0.85) : s.s === 1 ? haritaG : haritaG * (mobil ? 0.55 : 0.85);
      if (s.dar && (mobil || D.Zf < 0.5)) gor = 0; // küçük haritada Manavgat/Mersin etiketi Alanya etiketine biniyor
      s.g.setAttribute("transform", "translate(" + e[0].toFixed(1) + " " + e[1].toFixed(1) + ")");
      s.g.style.opacity = gor;
      if (s.ad === hat.nereye) halka.setAttribute("transform", "translate(" + e[0].toFixed(1) + " " + e[1].toFixed(1) + ")");
    });
    halka.style.opacity = cikis ? 0 : haritaG;
    harSehir.style.opacity = 1 - seg(p, 0.58, 0.64);
    // karartma ve otobüs
    var karanlik = ease(seg(p, 0.585, 0.635));
    yolKaranlik.setAttribute("opacity", karanlik);
    dunya.style.visibility = karanlik >= 1 ? "hidden" : "visible";
    var ox, oy, oa = yon + teta;
    if (p < 0.67) {
      // sağ şerit: yakında otobüs yolun sağ yarısında, uzaklaştıkça hat çizgisinin üstüne oturur
      var serit = cikis ? 0 : 0.23 * yolPx / Z, nr = (yon + 90) * Math.PI / 180;
      var e2 = ekran([bus[0] + Math.cos(nr) * serit, bus[1] + Math.sin(nr) * serit]); ox = e2[0]; oy = e2[1];
    }
    else { ox = vw / 2; oy = lerp(vh / 2, vh * 1.45, ease(seg(p, 0.69, 0.9))); oa = 90; otoPx = D.panelPx; }
    yolOto.setAttribute("transform", "translate(" + ox.toFixed(1) + " " + oy.toFixed(1) + ") rotate(" + oa.toFixed(2) + ") scale(" + (otoPx / 1210).toFixed(4) + ")");
    // yazılar ve hat seçici
    yolBaslik.style.opacity = 1 - seg(p, 0.07, 0.15);
    yolBaslik.style.transform = "translateY(" + (seg(p, 0.07, 0.15) * 40) + "px)";
    var kmh = Math.round(36 + 6 * Math.sin(p * 9) + seg(p, 0, 0.3) * 6);
    hiz2.firstChild.textContent = kmh; hiz3.textContent = kmh;
    hiz2.style.opacity = 1 - seg(p, 0.07, 0.13);
    var hg = seg(p, 0.22, 0.29) * (1 - seg(p, 0.56, 0.6));
    [hatUst, hatAlt].forEach(function (k, i) {
      k.style.opacity = hg; k.style.visibility = hg > 0.02 ? "visible" : "hidden";
      k.style.transform = "translateY(" + ((1 - hg) * (i ? 24 : -24)) + "px)";
    });
    var e = easeOut(seg(p, 0.64, 0.72));
    panelSol.style.transform = "translateX(" + (-(1 - e) * 112) + "%)";
    panelSag.style.transform = "translateX(" + ((1 - e) * 112) + "%)";
    // dar/dik ekranda (768) panel başlığı panelden taşıp ekran dışındayken görünüyordu: içeri girmeden gizle
    panelSol.style.visibility = panelSag.style.visibility = e > 0 ? "visible" : "hidden";
    // kaydırdıkça koltuk değişir (planda seçili koltuk ve bakış yönü)
    var ki = Math.min(koltuklar.length - 1, Math.floor(seg(p, 0.72, 0.98) * koltuklar.length));
    if (p > 0.7 && ki !== sonKaydirmaK) { sonKaydirmaK = ki; koltukSec(koltuklar[ki].n, koltuklar[ki]); }
  }
  yolOlcu();
  hatSec("ankara", false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { yolOlcu(); yolSahne(); }); // etiket genişliği yazı tipiyle

  /* ---------- 7 GECE OTOBAN ---------- */
  var gece = $("#gece"), tuval = $("#geceTuval"), ctx = tuval.getContext("2d"), sis = $("#sis"), geceYazi = $("#geceYazi");
  var kesit = new Image(); kesit.src = "img/otobus-ust.svg"; // kuş bakışı dış görünüm (yol sahnesiyle aynı otobüs)
  var dpr = Math.min(devicePixelRatio || 1, 2);
  var arabalar = [];
  (function () {
    var s = 7;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < 26; i++) {
      var karsi = i % 2 === 1;
      arabalar.push({ serit: karsi ? 1 + Math.floor(rnd() * 3) : Math.floor(rnd() * 3) - 1, karsi: karsi, y: rnd() * 40 - 20, hiz: 0.6 + rnd() * 0.8, renk: rnd() });
    }
  })();
  var geceP = 0, geceGorunur = false;
  function tuvalBoyut() { tuval.width = Math.round(vw * dpr); tuval.height = Math.round(vh * dpr); }
  tuvalBoyut();
  function yuvarlakDik(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function geceCiz(zaman) {
    var p = geceP;
    var W = tuval.width, Hh = tuval.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    var z = p < 0.3 ? lerp(1.9, 1.0, ease(seg(p, 0, 0.3))) : lerp(1.0, 0.22, ease(seg(p, 0.55, 1)));
    var Lb = Hh * 0.62 * z;
    var u = Lb / 5;
    var cx = W / 2, cy = Hh / 2;
    var ak = (p * 26 + zaman * 0.00045);
    ctx.fillStyle = "#050a16"; ctx.fillRect(0, 0, W, Hh);
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, Hh) * 0.7);
    g.addColorStop(0, "rgba(45,65,145,.38)"); g.addColorStop(1, "rgba(5,10,22,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
    ctx.fillStyle = "rgba(87,116,175,.10)";
    for (var t = 0; t < 70; t++) {
      var kol = (t * 0.618) % 1;
      var yan = t % 2 ? 1 : -1;
      var x = cx + yan * (u * (5.5 + (t * 7919 % 97) / 97 * 14));
      var y = (((t * 211) % 1000) / 1000 * 3 - ak * 0.5) % 3; if (y < 0) y += 3;
      y = (y - 1.5) * Lb * 1.4 + cy;
      ctx.beginPath(); ctx.arc(x, y, u * (0.3 + kol * 0.5), 0, 6.283); ctx.fill();
    }
    var s = u * 1.45;
    var solKenar = cx - s * 1.5, refuj0 = cx + s * 1.5, refuj1 = refuj0 + s * 0.7, sagKenar = refuj1 + s * 3;
    ctx.fillStyle = "#0e1320"; ctx.fillRect(solKenar - s * 0.35, 0, (refuj0 - solKenar) + s * 0.35, Hh);
    ctx.fillRect(refuj1, 0, (sagKenar - refuj1) + s * 0.35, Hh);
    ctx.fillStyle = "#0a0f1a"; ctx.fillRect(refuj0, 0, refuj1 - refuj0, Hh);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    [solKenar, refuj0 - u * 0.05, refuj1, sagKenar].forEach(function (x) { ctx.fillRect(x, 0, Math.max(1, u * 0.05), Hh); });
    var adim = Lb * 0.55, boy = Lb * 0.22;
    var kay = (ak * Lb) % adim;
    ctx.fillStyle = "rgba(255,255,255,.55)";
    [cx - s * 0.5, cx + s * 0.5, refuj1 + s, refuj1 + s * 2].forEach(function (x, i) {
      var k2 = i >= 2 ? ((ak * Lb * 1.8) % adim) : kay;
      for (var y = -adim + (adim - k2); y < Hh + adim; y += adim) ctx.fillRect(x - u * 0.03, y, Math.max(1, u * 0.06), boy);
    });
    var lamAdim = Lb * 1.6, lk = (ak * Lb) % lamAdim;
    for (var ly = -lamAdim + (lamAdim - lk); ly < Hh + lamAdim; ly += lamAdim) {
      var lx = (refuj0 + refuj1) / 2;
      var lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, s * 2.2);
      lg.addColorStop(0, "rgba(255,196,130,.30)"); lg.addColorStop(1, "rgba(255,196,130,0)");
      ctx.fillStyle = lg; ctx.fillRect(lx - s * 2.2, ly - s * 2.2, s * 4.4, s * 4.4);
      ctx.fillStyle = "rgba(255,226,180,.9)"; ctx.beginPath(); ctx.arc(lx, ly, u * 0.08, 0, 6.283); ctx.fill();
    }
    arabalar.forEach(function (a) {
      var ax = a.karsi ? refuj1 + s * (a.serit - 0.5) : cx + s * a.serit;
      var goreli = a.karsi ? (a.y + ak * (1 + a.hiz)) : (a.y + ak * (1 - a.hiz * 0.6));
      var aralik = 40;
      var yy = ((goreli % aralik) + aralik) % aralik - aralik / 2;
      if (!a.karsi && a.serit === 0 && Math.abs(yy) < 1.2) yy += yy < 0 ? -1.4 : 1.4;
      var ay = cy - yy * Lb * 0.5;
      var al = Lb * 0.37, aw = u * 0.72;
      if (ay < -al * 3 || ay > Hh + al * 3) return;
      var on = a.karsi ? -1 : 1;
      var fy = ay + on * al * 0.5;
      var fg = ctx.createLinearGradient(0, fy, 0, fy + on * al * 1.6);
      fg.addColorStop(0, "rgba(255,246,220,.34)"); fg.addColorStop(1, "rgba(255,246,220,0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(ax - aw * 0.4, fy); ctx.lineTo(ax + aw * 0.4, fy);
      ctx.lineTo(ax + aw * 1.1, fy + on * al * 1.6); ctx.lineTo(ax - aw * 1.1, fy + on * al * 1.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = a.renk > 0.6 ? "#c9ccd4" : a.renk > 0.3 ? "#2a3142" : "#5b1416";
      yuvarlakDik(ax - aw / 2, ay - al / 2, aw, al, aw * 0.3); ctx.fill();
      ctx.fillStyle = "rgba(10,14,22,.75)";
      yuvarlakDik(ax - aw * 0.38, ay - al * 0.18, aw * 0.76, al * 0.36, aw * 0.12); ctx.fill();
      ctx.fillStyle = "rgba(255,40,36,.95)";
      ctx.fillRect(ax - aw * 0.42, ay - on * al * 0.5 - (on > 0 ? 0 : u * 0.06), aw * 0.22, u * 0.06);
      ctx.fillRect(ax + aw * 0.2, ay - on * al * 0.5 - (on > 0 ? 0 : u * 0.06), aw * 0.22, u * 0.06);
    });
    var fy2 = cy + Lb / 2;
    var bg = ctx.createLinearGradient(0, fy2, 0, fy2 + Lb * 0.9);
    bg.addColorStop(0, "rgba(255,246,220,.38)"); bg.addColorStop(1, "rgba(255,246,220,0)");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(cx - u * 0.45, fy2); ctx.lineTo(cx + u * 0.45, fy2); ctx.lineTo(cx + u * 1.5, fy2 + Lb * 0.9); ctx.lineTo(cx - u * 1.5, fy2 + Lb * 0.9); ctx.closePath(); ctx.fill();
    if (kesit.complete && kesit.naturalWidth) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 2);
      var os = Lb / 1210; // görsel: viewBox -40 -24 1290 303, gövde 0..1210 x 0..255
      ctx.filter = "brightness(.36) saturate(.8)"; // gece: beyaz çatı yazının arkasında parlamasın
      ctx.drawImage(kesit, -645 * os, -151.5 * os, 1290 * os, 303 * os);
      ctx.filter = "none";
      ctx.restore();
    }
    var son = seg(p, 0.9, 1);
    if (son > 0) { ctx.fillStyle = "rgba(242,242,242," + son + ")"; ctx.fillRect(0, 0, W, Hh); }
  }
  function geceSahne() {
    geceP = ilerleme(gece);
    var p = geceP;
    var yaz = seg(p, 0.14, 0.26) * (1 - seg(p, 0.66, 0.78));
    geceYazi.style.opacity = yaz;
    geceYazi.style.transform = "translateY(" + ((1 - seg(p, 0.14, 0.26)) * 30 - seg(p, 0.66, 0.78) * 30) + "px)";
    var sp = seg(p, 0.66, 0.97);
    sis.style.opacity = Math.min(1, sp * 1.6);
    sis.style.transform = "scale(" + lerp(2.2, 0.9, easeOut(sp)) + ")";
  }
  function geceDongu(t) {
    if (geceGorunur) geceCiz(t || 0);
    requestAnimationFrame(geceDongu);
  }

  /* ---------- 8 DERGİ: içeride gez (koltuk sırtlığı, dokunulmamış gerçek kare) ---------- */
  var binis = $("#binis"), binisA = $("#binisA"), binisCubuk = $("#binisCubuk");
  function binisSahne() { // tek, keskin gerçek kare (montaj/bulanıklık yok): kaydırdıkça koltuğa yaklaşır
    var r = binis.getBoundingClientRect();
    var f = clamp((vh * 0.85 - r.top) / (vh * 0.85 + r.height * 0.2), 0, 1);
    binisA.style.transform = "scale(" + lerp(1, 1.22, ease(f)) + ")";
    binisCubuk.style.width = (f * 100) + "%";
  }

  var seferler = [
    ["İstanbul", "Konya", 1800], ["Konya", "İzmir", 1300], ["Konya", "Ankara", 650], ["Konya", "Afyon", 750],
    ["Konya", "Alanya", 850], ["Konya", "Adana", 950], ["Konya", "Mersin", 1000], ["Konya", "Kütahya", 950]
  ];
  var liste = $("#seferListe");
  seferler.forEach(function (s) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button";
    b.innerHTML = "<span>" + s[0] + " › " + s[1] + "</span><em>" + OZK.tl(s[2]) + "</em>";
    b.addEventListener("click", function () {
      nereden.value = s[0]; nereye.value = s[1]; notYaz("Form dolduruldu; «Sefer Ara» ile devam edin.");
      scrollTo({ top: 0, behavior: OZK.azHareket ? "auto" : "smooth" });
    });
    li.appendChild(b); liste.appendChild(li);
  });

  var oteller = [
    ["select", "Select Resort", "Avsallar, Alanya"], ["incekum", "İncekum", "Avsallar, Alanya"], ["falez", "Falez", "Antalya merkez"],
    ["otem", "Otem", "Kemer, Antalya"], ["marina", "Marina", "Kemer, Antalya"], ["park", "Park", "Selçuklu, Konya"], ["konya", "Konya Hotel", "Selçuklu, Konya"]
  ];
  var serit = $("#otelSerit"), otelBuyuk = $("#otelBuyuk"), otelKim = $("#otelKim"), otelBag = $("#otelBag");
  oteller.forEach(function (o, i) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-pressed", i === 0);
    b.innerHTML = '<img src="img/otel/' + o[0] + '.jpg" alt="Özkaymak ' + o[1] + '" loading="lazy" width="1100" height="619"><span>' + o[1] + "</span>";
    b.addEventListener("click", function () {
      otelBuyuk.src = "img/otel/" + o[0] + ".jpg"; otelBuyuk.alt = "Özkaymak " + o[1];
      otelKim.textContent = o[1] + " · " + o[2];
      otelBag.href = "oteller.html#" + o[0];
      Array.prototype.forEach.call(serit.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b); });
    });
    li.appendChild(b); serit.appendChild(li);
  });

  /* ---------- DÖNGÜ ---------- */
  var bekliyor = false;
  function guncelle() {
    bekliyor = false;
    hero(); yolSahne(); geceSahne(); binisSahne();
    var r = gece.getBoundingClientRect();
    geceGorunur = r.top < vh && r.bottom > 0;
  }
  addEventListener("scroll", function () { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }, { passive: true });
  addEventListener("resize", function () { vw = innerWidth; vh = innerHeight; mobil = vw <= 760; tuvalBoyut(); yolOlcu(); guncelle(); });

  // ekran görüntüsü için: ?y=piksel ya da ?vh=ekran-boyu
  if (ekranModu) {
    history.scrollRestoration = "manual";
    var hedefY = parametre.has("y") ? +parametre.get("y") : +parametre.get("vh") * vh;
    scrollTo(0, hedefY);
    dispatchEvent(new Event("scroll"));
  }
  guncelle();
  requestAnimationFrame(geceDongu);
  kesit.onload = function () { if (geceGorunur) geceCiz(0); };
})();
