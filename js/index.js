/* Ana sayfa — v4 kaydırma sahneleri. Açılış: başlık + arama + Konya kalkış panosu (otobüs görseli yok). Yol sahnesinde kamera sabit, otobüs hareket eder. Menü, demo form, belirme: js/ortak.js. */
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

  /* ---------- SEFER ARAMA → satis/seferler.html ---------- */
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

  /* ---------- SAYAÇ (panonun altında küçük satır: 50+ yıl · 1960'lardan beri) ---------- */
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

  /* AG-VERI-BASI: icerik/guzergahlar.json'dan üretildi (scratchpad ag_uret.py). ozkaymak.com.tr api/seferler.php taraması, 02.12.2026; İstanbul/Konya/Antalya/Karaman/Mersin durakları şehir adıyla birleştirildi. t: [ad, enlem, boylam, şehir mi], h: [nereden, nereye, o günkü sefer, en düşük fiyat, güzergâh noktaları] */
  var AG = {"t":[["Adana",37.0,35.321,1],["Afyon",38.751,30.557,1],["Aksaray",38.369,34.037,1],["Akşehir",38.357,31.417,1],["Alanya",36.544,31.995,1],["Anamur",36.075,32.837,1],["Ankara",39.933,32.86,1],["Antalya",36.89,30.71,1],["Avanos",38.716,34.846,1],["Aydın",37.844,27.846,1],["Aydıncık",36.145,33.322,1],["Beyşehir",37.678,31.726,1],["Bozyazı",36.101,32.974,1],["Bozüyük",39.908,30.04,1],["Bucak",37.459,30.596,1],["Burdur",37.72,30.291,1],["Bursa",40.188,29.061,1],["Ceyhan",37.025,35.812,1],["Denizli",37.776,29.086,1],["Devrek",41.22,31.95,1],["Erdemli",36.605,34.31,1],["Ereğli",37.513,34.047,1],["Eğirdir",37.874,30.851,1],["Gaziantep",37.066,37.383,1],["Gazipaşa",36.269,32.318,1],["Gebze",40.803,29.431,1],["Göreme",38.643,34.829,1],["Isparta",37.765,30.557,1],["Kahramanmaraş",37.586,36.937,1],["Karabekir",37.176,33.228,1],["Karaman",37.176,33.229,1],["Karapınar",37.714,33.55,1],["Kayseri",38.731,35.479,1],["Kemer",36.598,30.56,1],["Konya",37.87,32.48,1],["Kula",38.547,28.65,1],["Kulu",39.09,33.079,1],["Kütahya",39.417,29.983,1],["Kırşehir",39.142,34.171,1],["Kızkalesi",36.465,34.15,1],["Mahmutlar",36.495,32.09,1],["Manavgat",36.786,31.443,1],["Mengen",40.93,32.1,1],["Mersin",36.8,34.633,1],["Mut",36.643,33.433,1],["Nazilli",37.912,28.323,1],["Nevşehir",38.624,34.724,1],["Osmaniye",37.075,36.248,1],["Salihli",38.483,28.15,1],["Serik",36.917,31.1,1],["Seydişehir",37.419,31.846,1],["Silifke",36.378,33.934,1],["Sorgun",39.81,35.19,1],["Susanoğlu",36.44,34.09,1],["Tarsus",36.918,34.892,1],["Turgutlu",38.498,27.7,1],["Uşak",38.682,29.408,1],["Yerköy",39.636,34.469,1],["Yozgat",39.818,34.815,1],["Zonguldak",41.456,31.799,1],["Çay",38.589,31.027,1],["İ.Karaağaç",38.28,31.917,1],["İnegöl",40.078,29.513,1],["İstanbul",41.04,28.9,1],["İzmir",38.424,27.143,1],["İstanbul (Dudullu)",41.016,29.184,0],["İstanbul (Alibeyköy)",41.078,28.944,0],["İstanbul (Esenler)",41.043,28.894,0],["Konya Tren İstasyonu",37.889,32.512,0],["Antalya (Çalkaya)",36.886,30.706,0]],"h":[[0,1,6,1150,[0,54,43,20,39,53,51,44,30,29,34,3,60,1]],[0,3,6,1000,[0,54,43,20,39,53,51,44,30,29,34,3]],[0,7,1,1400,[0,43,20,39,53,51,44,30,29,34,11,22,27,15,14,7]],[0,11,1,1000,[0,43,20,39,53,51,44,30,29,34,11]],[0,13,1,1500,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,37,13]],[0,14,1,1450,[0,43,20,39,53,51,44,30,29,34,11,22,27,15,14]],[0,15,1,1450,[0,43,20,39,53,51,44,30,29,34,11,22,27,15]],[0,16,1,1600,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,37,13,62,16]],[0,20,6,420,[0,54,43,20]],[0,21,2,650,[0,21]],[0,22,1,1300,[0,43,20,39,53,51,44,30,29,34,11,22]],[0,23,2,650,[0,47,23]],[0,25,1,2000,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,37,13,62,16,25]],[0,27,1,1300,[0,43,20,39,53,51,44,30,29,34,11,22,27]],[0,28,1,700,[0,17,47,28]],[0,29,6,1100,[0,54,43,20,39,53,51,44,30,29]],[0,30,6,1100,[0,54,43,20,39,53,51,44,30]],[0,31,2,850,[0,21,31]],[0,34,8,1100,[0,54,43,20,39,53,51,44,30,29,34]],[0,35,5,1200,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,56,35]],[0,37,1,1450,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,37]],[0,39,6,450,[0,54,43,20,39]],[0,43,7,350,[0,54,43]],[0,44,6,850,[0,54,43,20,39,53,51,44]],[0,47,3,400,[0,47]],[0,48,5,1400,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,56,35,48]],[0,51,6,490,[0,54,43,20,39,53,51]],[0,53,6,500,[0,54,43,20,39,53]],[0,55,5,1400,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,56,35,48,55]],[0,56,5,1200,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,56]],[0,60,6,1300,[0,54,43,20,39,53,51,44,30,29,34,3,60]],[0,61,1,1300,[0,61]],[0,62,1,1600,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,37,13,62]],[0,63,1,2000,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,37,13,62,16,25,65,66,63]],[0,64,5,1400,[0,54,43,20,39,53,51,44,30,29,34,3,60,1,56,35,48,55,64]],[1,0,6,1150,[1,3,34,29,30,44,51,53,39,20,43,54,0]],[1,3,7,550,[1,3]],[1,13,1,600,[1,37,13]],[1,16,1,750,[1,37,13,62,16]],[1,20,5,1300,[1,3,34,29,30,44,51,53,39,20]],[1,21,1,850,[1,60,3,34,31,21]],[1,23,2,1900,[1,60,3,34,29,30,44,51,53,39,20,43,54,0,47,23]],[1,25,1,1100,[1,37,13,62,16,25]],[1,29,6,1200,[1,3,34,29]],[1,30,6,1200,[1,3,34,29,30]],[1,31,1,700,[1,60,3,34,31]],[1,34,7,850,[1,3,34]],[1,35,6,500,[1,56,35]],[1,37,1,350,[1,37]],[1,39,5,1300,[1,3,34,29,30,44,51,53,39]],[1,43,5,1150,[1,3,34,29,30,44,51,53,39,20,43]],[1,44,5,1300,[1,3,34,29,30,44]],[1,47,2,1300,[1,60,3,34,29,30,44,51,53,39,20,43,54,0,47]],[1,48,6,600,[1,56,35,48]],[1,51,5,1500,[1,3,34,29,30,44,51]],[1,53,5,1300,[1,3,34,29,30,44,51,53]],[1,54,5,1150,[1,3,34,29,30,44,51,53,39,20,43,54]],[1,55,6,600,[1,56,35,48,55]],[1,56,6,400,[1,56]],[1,62,1,700,[1,37,13,62]],[1,63,1,1150,[1,37,13,62,16,25,65,66,63]],[1,64,6,700,[1,56,35,48,55,64]],[2,4,1,1200,[2,34,68,50,41,4]],[2,7,5,1200,[2,34,11,49,69,7]],[2,8,2,400,[2,46,26,8]],[2,11,5,900,[2,34,11]],[2,24,1,1200,[2,34,68,50,41,4,40,24]],[2,26,2,400,[2,46,26]],[2,32,2,600,[2,46,26,8,32]],[2,34,6,490,[2,34]],[2,38,4,700,[2,38]],[2,40,1,1200,[2,34,68,50,41,4,40]],[2,41,1,1200,[2,34,68,50,41]],[2,46,2,400,[2,46]],[2,49,5,1200,[2,34,11,49]],[2,50,1,910,[2,34,68,50]],[2,52,4,1000,[2,38,57,58,52]],[2,57,1,800,[2,38,57]],[2,58,4,1000,[2,38,57,58]],[4,2,1,1200,[4,41,50,68,34,2]],[4,6,7,1400,[4,41,50,68,34,36,6]],[4,34,8,1000,[4,41,50,68,34]],[4,36,7,1200,[4,41,50,68,34,36]],[4,38,1,1750,[4,41,50,68,34,2,38]],[4,50,8,850,[4,41,50]],[4,52,1,1850,[4,41,50,68,34,2,38,57,58,52]],[4,57,1,1750,[4,41,50,68,34,2,38,57]],[4,58,1,1750,[4,41,50,68,34,2,38,57,58]],[6,4,7,1400,[6,34,50,41,4]],[6,5,4,1700,[6,36,34,29,30,44,51,10,12,5]],[6,7,6,900,[6,36,34,11,49,69,7]],[6,10,4,1700,[6,36,34,29,30,44,51,10]],[6,11,6,1000,[6,36,34,11]],[6,12,4,1700,[6,36,34,29,30,44,51,10,12]],[6,19,1,750,[6,42,19]],[6,24,2,1500,[6,36,34,68,50,41,4,40,24]],[6,29,4,1100,[6,36,34,29]],[6,30,4,1100,[6,36,34,29,30]],[6,33,2,1100,[6,36,34,11,49,69,7,33]],[6,34,17,800,[6,36,34]],[6,36,14,500,[6,36]],[6,40,7,1400,[6,34,50,41,4,40]],[6,41,7,1400,[6,34,50,41]],[6,42,1,650,[6,42]],[6,44,4,1300,[6,36,34,29,30,44]],[6,49,6,900,[6,36,34,11,49]],[6,50,7,1000,[6,34,50]],[6,51,4,1500,[6,36,34,29,30,44,51]],[6,59,1,750,[6,42,19,59]],[7,2,5,1200,[7,69,49,11,34,2]],[7,6,6,900,[7,69,49,41,50,68,34,36,6]],[7,8,3,1200,[7,69,49,11,34,2,46,26,8]],[7,11,11,850,[7,69,49,11]],[7,15,1,350,[7,14,15]],[7,19,1,1900,[7,69,49,11,34,36,6,42,19]],[7,26,3,1200,[7,69,49,11,34,2,46,26]],[7,27,1,350,[7,14,15,27]],[7,29,2,1500,[7,69,49,41,50,68,34,29]],[7,30,2,1500,[7,69,49,41,50,68,34,29,30]],[7,32,3,1700,[7,69,49,11,34,2,46,26,8,32]],[7,34,14,950,[7,69,49,41,50,68,34]],[7,36,6,1200,[7,69,49,41,50,68,34,36]],[7,38,2,1750,[7,69,49,11,34,2,38]],[7,42,1,1800,[7,69,49,11,34,36,6,42]],[7,44,1,1700,[7,14,15,27,22,11,34,29,30,44]],[7,46,3,1200,[7,69,49,11,34,2,46]],[7,50,4,850,[7,69,49,41,50]],[7,52,2,1850,[7,69,49,11,34,2,38,57,58,52]],[7,57,2,1750,[7,69,49,11,34,2,38,57]],[7,58,2,1750,[7,69,49,11,34,2,38,57,58]],[7,59,1,1900,[7,69,49,11,34,36,6,42,19,59]],[16,0,1,1600,[16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43,54,0]],[16,1,1,750,[16,62,13,37,1]],[16,3,1,1100,[16,62,13,37,1,60,3]],[16,13,1,350,[16,62,13]],[16,20,1,1550,[16,62,13,37,1,60,3,34,29,30,44,51,53,39,20]],[16,23,1,2300,[16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43,54,0,47,23]],[16,25,1,500,[16,25]],[16,29,1,1500,[16,62,13,37,1,60,3,34,29]],[16,30,1,1500,[16,62,13,37,1,60,3,34,29,30]],[16,34,1,1500,[16,62,13,37,1,60,3,34]],[16,37,1,490,[16,62,13,37]],[16,39,1,1550,[16,62,13,37,1,60,3,34,29,30,44,51,53,39]],[16,43,1,1500,[16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43]],[16,44,1,1500,[16,62,13,37,1,60,3,34,29,30,44]],[16,47,1,1400,[16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43,54,0,47]],[16,51,1,1800,[16,62,13,37,1,60,3,34,29,30,44,51]],[16,53,1,1800,[16,62,13,37,1,60,3,34,29,30,44,51,53]],[16,54,1,1600,[16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43,54]],[16,60,1,900,[16,62,13,37,1,60]],[16,63,1,500,[16,25,65,66,63]],[27,0,1,1300,[27,22,11,34,29,30,44,51,53,39,20,43,54,0]],[27,7,1,350,[27,15,14,7]],[27,9,2,600,[27,18,45,9]],[27,11,2,500,[27,22,11]],[27,14,1,350,[27,15,14]],[27,18,2,450,[27,18]],[27,20,1,1100,[27,22,11,34,29,30,44,51,53,39,20]],[27,29,1,1100,[27,22,11,34,29]],[27,30,1,1100,[27,22,11,34,29,30]],[27,34,2,850,[27,22,11,34]],[27,39,1,1100,[27,22,11,34,29,30,44,51,53,39]],[27,43,1,1300,[27,22,11,34,29,30,44,51,53,39,20,43]],[27,44,1,1200,[27,22,11,34,29,30,44]],[27,45,2,500,[27,18,45]],[27,50,1,750,[27,22,11,50]],[27,51,1,1100,[27,22,11,34,29,30,44,51]],[27,53,1,1100,[27,22,11,34,29,30,44,51,53]],[27,54,1,1200,[27,22,11,34,29,30,44,51,53,39,20,43,54]],[27,61,2,455,[27,61]],[27,64,2,840,[27,18,45,9,64]],[30,0,6,1100,[30,44,51,53,39,20,43,54,0]],[30,1,4,1200,[30,29,34,3,60,1]],[30,3,4,800,[30,29,34,3]],[30,5,5,1000,[30,44,51,10,12,5]],[30,6,4,1100,[30,29,34,36,6]],[30,7,2,1500,[30,29,34,68,50,41,49,69,7]],[30,10,5,1000,[30,44,51,10]],[30,11,1,850,[30,29,34,11]],[30,12,5,1000,[30,44,51,10,12]],[30,13,1,1500,[30,29,34,3,60,1,37,13]],[30,14,1,1500,[30,29,34,11,22,27,15,14]],[30,15,1,1500,[30,29,34,11,22,27,15]],[30,16,1,1500,[30,29,34,3,60,1,37,13,62,16]],[30,20,6,1000,[30,44,51,53,39,20]],[30,22,1,1100,[30,29,34,11,22]],[30,23,1,1500,[30,44,51,53,39,20,43,54,0,47,23]],[30,25,1,2200,[30,29,34,3,60,1,37,13,62,16,25]],[30,27,1,1100,[30,29,34,11,22,27]],[30,34,11,500,[30,29,34]],[30,35,3,1400,[30,29,34,3,60,1,56,35]],[30,36,4,900,[30,29,34,36]],[30,37,1,1400,[30,29,34,3,60,1,37]],[30,39,6,900,[30,44,51,53,39]],[30,41,2,1500,[30,29,34,68,50,41]],[30,43,6,1000,[30,44,51,53,39,20,43]],[30,44,11,350,[30,44]],[30,47,1,1300,[30,44,51,53,39,20,43,54,0,47]],[30,48,3,1700,[30,29,34,3,60,1,56,35,48]],[30,49,2,1500,[30,29,34,68,50,41,49]],[30,50,2,850,[30,29,34,68,50]],[30,51,11,900,[30,44,51]],[30,53,6,900,[30,44,51,53]],[30,54,6,1100,[30,44,51,53,39,20,43,54]],[30,55,3,1700,[30,29,34,3,60,1,56,35,48,55]],[30,56,3,1400,[30,29,34,3,60,1,56]],[30,60,4,950,[30,29,34,3,60]],[30,61,1,1000,[30,61]],[30,62,1,1700,[30,29,34,3,60,1,37,13,62]],[30,63,1,2200,[30,29,34,3,60,1,37,13,62,16,25,65,66,63]],[30,64,3,1700,[30,29,34,3,60,1,56,35,48,55,64]],[32,2,2,600,[32,8,26,46,2]],[32,7,2,1700,[32,8,26,46,2,34,11,49,69,7]],[32,8,2,350,[32,8]],[32,11,2,1250,[32,8,26,46,2,34,11]],[32,26,2,350,[32,8,26]],[32,34,2,1050,[32,8,26,46,2,34]],[32,46,2,350,[32,8,26,46]],[32,49,2,1700,[32,8,26,46,2,34,11,49]],[34,0,8,1100,[34,29,30,44,51,53,39,20,43,54,0]],[34,1,6,850,[34,3,60,1]],[34,2,6,490,[34,2]],[34,3,6,450,[34,3]],[34,4,9,1000,[34,50,41,4]],[34,5,5,1100,[34,29,30,44,51,10,12,5]],[34,6,18,800,[34,36,6]],[34,7,14,950,[34,50,41,49,69,7]],[34,8,2,800,[34,2,46,26,8]],[34,9,1,1400,[34,50,11,22,27,18,45,9]],[34,10,5,1100,[34,29,30,44,51,10]],[34,12,5,1100,[34,29,30,44,51,10,12]],[34,13,1,1200,[34,3,60,1,37,13]],[34,14,1,950,[34,11,22,27,15,14]],[34,15,1,950,[34,11,22,27,15]],[34,16,1,1500,[34,3,60,1,37,13,62,16]],[34,17,1,1200,[34,31,21,43,0,17]],[34,18,1,1200,[34,50,11,22,27,18]],[34,19,1,1500,[34,36,6,42,19]],[34,20,6,1100,[34,29,30,44,51,53,39,20]],[34,21,2,500,[34,31,21]],[34,22,2,750,[34,11,22]],[34,23,2,1600,[34,31,21,0,47,23]],[34,24,4,1100,[34,50,41,4,40,24]],[34,25,1,2000,[34,3,60,1,37,13,62,16,25]],[34,26,2,800,[34,2,46,26]],[34,27,2,850,[34,11,22,27]],[34,28,1,1600,[34,31,21,43,0,17,47,28]],[34,29,13,500,[34,29]],[34,30,13,500,[34,29,30]],[34,31,2,350,[34,31]],[34,32,2,1050,[34,2,46,26,8,32]],[34,33,1,1100,[34,11,49,69,7,33]],[34,35,5,1200,[34,3,60,1,56,35]],[34,36,18,500,[34,36]],[34,37,1,1050,[34,3,60,1,37]],[34,38,4,1050,[34,2,38]],[34,39,6,1100,[34,29,30,44,51,53,39]],[34,40,9,1000,[34,50,41,4,40]],[34,41,12,1000,[34,50,41]],[34,42,1,1400,[34,36,6,42]],[34,43,7,1100,[34,29,30,44,51,53,39,20,43]],[34,44,11,850,[34,29,30,44]],[34,45,1,1300,[34,50,11,22,27,18,45]],[34,46,2,800,[34,2,46]],[34,47,3,1300,[34,31,21,0,47]],[34,48,5,1400,[34,3,60,1,56,35,48]],[34,49,14,1000,[34,50,41,49]],[34,50,13,500,[34,50]],[34,51,11,1000,[34,29,30,44,51]],[34,52,4,1250,[34,2,38,57,58,52]],[34,53,6,1000,[34,29,30,44,51,53]],[34,54,6,1100,[34,29,30,44,51,53,39,20,43,54]],[34,55,5,1400,[34,3,60,1,56,35,48,55]],[34,56,5,1200,[34,3,60,1,56]],[34,57,4,1050,[34,2,38,57]],[34,58,4,1150,[34,2,38,57,58]],[34,59,1,1500,[34,36,6,42,19,59]],[34,60,6,650,[34,3,60]],[34,61,2,700,[34,61]],[34,62,1,1500,[34,3,60,1,37,13,62]],[34,63,1,2000,[34,3,60,1,37,13,62,16,25,65,66,63]],[34,64,6,1400,[34,3,60,1,56,35,48,55,64]],[37,0,2,1450,[37,1,60,3,34,29,30,44,51,53,39,20,43,54,0]],[37,1,2,350,[37,1]],[37,3,2,750,[37,1,60,3]],[37,13,1,300,[37,13]],[37,16,1,490,[37,13,62,16]],[37,20,2,1600,[37,1,60,3,34,29,30,44,51,53,39,20]],[37,23,2,2200,[37,1,60,3,34,29,30,44,51,53,39,20,43,54,0,47,23]],[37,25,1,800,[37,13,62,16,25]],[37,29,2,1400,[37,1,60,3,34,29]],[37,30,2,1400,[37,1,60,3,34,29,30]],[37,34,2,1050,[37,1,60,3,34]],[37,39,2,1500,[37,1,60,3,34,29,30,44,51,53,39]],[37,43,2,1400,[37,1,60,3,34,29,30,44,51,53,39,20,43]],[37,44,2,1300,[37,1,60,3,34,29,30,44]],[37,47,2,1400,[37,1,60,3,34,29,30,44,51,53,39,20,43,54,0,47]],[37,51,2,1500,[37,1,60,3,34,29,30,44,51]],[37,53,2,1600,[37,1,60,3,34,29,30,44,51,53]],[37,54,2,1450,[37,1,60,3,34,29,30,44,51,53,39,20,43,54]],[37,60,2,700,[37,1,60]],[37,62,1,490,[37,13,62]],[37,63,1,800,[37,13,62,16,25,65,66,63]],[43,0,8,350,[43,54,0]],[43,1,5,1150,[43,20,39,53,51,44,30,29,34,3,60,1]],[43,3,5,1000,[43,20,39,53,51,44,30,29,34,3]],[43,7,1,1400,[43,20,39,53,51,44,30,29,34,11,22,27,15,14,7]],[43,11,1,1000,[43,20,39,53,51,44,30,29,34,11]],[43,13,1,1700,[43,20,39,53,51,44,30,29,34,3,60,1,37,13]],[43,14,1,1450,[43,20,39,53,51,44,30,29,34,11,22,27,15,14]],[43,15,1,1450,[43,20,39,53,51,44,30,29,34,11,22,27,15]],[43,16,1,1500,[43,20,39,53,51,44,30,29,34,3,60,1,37,13,62,16]],[43,17,1,460,[43,0,17]],[43,21,1,650,[43,21]],[43,22,1,1300,[43,20,39,53,51,44,30,29,34,11,22]],[43,23,1,750,[43,54,0,47,23]],[43,25,1,2000,[43,20,39,53,51,44,30,29,34,3,60,1,37,13,62,16,25]],[43,27,1,1300,[43,20,39,53,51,44,30,29,34,11,22,27]],[43,28,1,800,[43,0,17,47,28]],[43,29,6,1000,[43,20,39,53,51,44,30,29]],[43,30,6,1000,[43,20,39,53,51,44,30]],[43,31,1,800,[43,21,31]],[43,34,7,1100,[43,20,39,53,51,44,30,29,34]],[43,35,4,1200,[43,20,39,53,51,44,30,29,34,3,60,1,56,35]],[43,37,1,1400,[43,20,39,53,51,44,30,29,34,3,60,1,37]],[43,47,2,500,[43,54,0,47]],[43,48,4,1600,[43,20,39,53,51,44,30,29,34,3,60,1,56,35,48]],[43,55,4,1600,[43,20,39,53,51,44,30,29,34,3,60,1,56,35,48,55]],[43,56,4,1400,[43,20,39,53,51,44,30,29,34,3,60,1,56]],[43,60,5,1100,[43,20,39,53,51,44,30,29,34,3,60]],[43,61,1,1300,[43,61]],[43,62,1,1800,[43,20,39,53,51,44,30,29,34,3,60,1,37,13,62]],[43,63,1,2000,[43,20,39,53,51,44,30,29,34,3,60,1,37,13,62,16,25,65,66,63]],[43,64,4,1600,[43,20,39,53,51,44,30,29,34,3,60,1,56,35,48,55,64]],[63,0,1,2000,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43,54,0]],[63,1,1,980,[63,66,65,25,16,62,13,37,1]],[63,3,1,1700,[63,66,65,25,16,62,13,37,1,60,3]],[63,13,1,700,[63,66,65,25,16,62,13]],[63,16,1,499,[63,66,65,25,16]],[63,20,1,2000,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51,53,39,20]],[63,23,1,2400,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43,54,0,47,23]],[63,29,1,2200,[63,66,65,25,16,62,13,37,1,60,3,34,29]],[63,30,1,2200,[63,66,65,25,16,62,13,37,1,60,3,34,29,30]],[63,34,1,2000,[63,66,65,25,16,62,13,37,1,60,3,34]],[63,37,1,770,[63,66,65,25,16,62,13,37]],[63,39,1,2000,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51,53,39]],[63,43,1,2000,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43]],[63,44,1,2200,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44]],[63,47,1,2000,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43,54,0,47]],[63,51,1,2200,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51]],[63,53,1,2200,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51,53]],[63,54,1,2000,[63,66,65,25,16,62,13,37,1,60,3,34,29,30,44,51,53,39,20,43,54]],[63,60,1,1500,[63,66,65,25,16,62,13,37,1,60]],[64,0,4,1400,[64,55,48,35,56,1,60,3,34,29,30,44,51,53,39,20,43,54,0]],[64,1,6,700,[64,55,48,35,56,1]],[64,3,6,1100,[64,55,48,35,56,1,60,3]],[64,9,1,250,[64,9]],[64,11,1,1300,[64,9,45,18,27,22,11]],[64,18,1,500,[64,9,45,18]],[64,20,3,1500,[64,55,48,35,56,1,60,3,34,29,30,44,51,53,39,20]],[64,21,1,1200,[64,55,48,35,56,1,60,3,34,31,21]],[64,22,1,900,[64,9,45,18,27,22]],[64,23,1,2300,[64,55,48,35,56,1,60,3,34,31,21,0,47,23]],[64,27,1,840,[64,9,45,18,27]],[64,29,5,1700,[64,55,48,35,56,1,60,3,34,29]],[64,30,5,1700,[64,55,48,35,56,1,60,3,34,29,30]],[64,31,1,1200,[64,55,48,35,56,1,60,3,34,31]],[64,34,7,1400,[64,55,48,35,56,1,60,3,34]],[64,39,3,1500,[64,55,48,35,56,1,60,3,34,29,30,44,51,53,39]],[64,43,3,1600,[64,55,48,35,56,1,60,3,34,29,30,44,51,53,39,20,43]],[64,44,3,1600,[64,55,48,35,56,1,60,3,34,29,30,44]],[64,45,1,400,[64,9,45]],[64,47,1,1470,[64,55,48,35,56,1,60,3,34,31,21,0,47]],[64,50,1,1400,[64,9,45,18,27,22,11,50]],[64,51,3,1500,[64,55,48,35,56,1,60,3,34,29,30,44,51]],[64,53,3,1500,[64,55,48,35,56,1,60,3,34,29,30,44,51,53]],[64,54,3,1400,[64,55,48,35,56,1,60,3,34,29,30,44,51,53,39,20,43,54]],[64,56,6,500,[64,55,48,35,56]],[64,60,5,900,[64,55,48,35,56,1,60]],[64,61,1,1150,[64,61]]]};
  /* AG-VERI-SONU */
  var trBuyuk = function (s) { return s.toLocaleUpperCase("tr-TR"); };
  // önce bilinen şehirler (hat listesi, pano), sonra sefer sayısı
  var ONCELIK = ["Ankara", "İstanbul", "İzmir", "Antalya", "Alanya", "Adana", "Mersin", "Kayseri", "Bursa", "Konya", "Gaziantep", "Afyon",
    "Kütahya", "Isparta", "Karaman", "Aksaray", "Nevşehir", "Manavgat", "Denizli", "Samsun", "Göreme", "Hatay", "Uşak", "Burdur"];
  function oncelik(ad) { var i = ONCELIK.indexOf(ad); return i < 0 ? 99 : i; }
  var konyaNo = AG.t.findIndex(function (t) { return t[0] === "Konya"; });

  /* ---------- KALKIŞ PANOSU (Konya Terminali; saat, peron ve boş koltuk ÖRNEK) ----------
     Varışlar guzergahlar.json'daki gerçek Konya hatlarından. Satırlar havalimanı panosu gibi harf harf döner. */
  var pano = $("#pano"), panoSatirlar = $("#panoSatirlar"), panoSaat = $("#panoSaat"), panoKap = $("#panoKap");
  var poKutu = $("#panoOnizleme"), poBaslik = $("#poBaslik"), poPlan = $("#poPlan"), poGit = $("#poGit"), poGitYazi = $("#poGitYazi"), poKapat = $("#poKapat");
  var HARF = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ0123456789";
  var GEN = [5, 11, 2, 2]; // saat, varış, peron, boş koltuk: hücre sayısı
  var panoVaris = AG.h.filter(function (h) { return h[0] === konyaNo; }).map(function (h) { return AG.t[h[1]][0]; })
    .filter(function (ad) { return oncelik(ad) < 99 && trBuyuk(ad).length <= GEN[1]; })
    .sort(function (a, b) { return oncelik(a) - oncelik(b); });
  if (!panoVaris.length) panoVaris = ["Ankara"];
  var panoSira = 0, panoDakika = 0;
  function sozde(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function iki(n) { return (n < 10 ? "0" : "") + n; }
  function saatYaz(dk) { dk = ((dk % 1440) + 1440) % 1440; return iki(Math.floor(dk / 60)) + ":" + iki(dk % 60); }
  (function () { var s = new Date(); panoDakika = Math.ceil((s.getHours() * 60 + s.getMinutes() + 10) / 5) * 5; })();
  function yeniSefer() {
    var n = panoSira++;
    if (n) panoDakika += [15, 20, 25, 15, 30, 20][n % 6];
    return { no: n, saat: saatYaz(panoDakika), varis: panoVaris[n % panoVaris.length], peron: n % 3 === 1 ? "24" : "23", bos: 2 + Math.floor(sozde(n) * 15) };
  }
  var SATIR_SAYI = innerWidth <= 760 ? 5 : 7;
  var panoVeri = [], panoSatir = [];
  function hucreler(kap, n) { var a = []; for (var i = 0; i < n; i++) { var c = document.createElement("i"); c.textContent = " "; kap.appendChild(c); a.push(c); } return a; }
  for (var pi = 0; pi < SATIR_SAYI; pi++) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.className = "pano-satir";
    var alanlar = ["saat", "varis", "peron", "bos"].map(function (ad, j) {
      var sp = document.createElement("span"); sp.className = "pa pa-" + ad; b.appendChild(sp); return hucreler(sp, GEN[j]);
    });
    (function (k) { b.addEventListener("click", function () { onizlemeAc(k); }); })(pi);
    li.appendChild(b); panoSatirlar.appendChild(li);
    panoSatir.push({ b: b, h: alanlar });
    panoVeri.push(yeniSefer());
  }
  var donZaman = [];
  function hucreYaz(c, hedefHarf, gecikme, anlik) {
    if (c.textContent === hedefHarf && !c._don) return;
    if (anlik) { c.textContent = hedefHarf; return; }
    var adim = 2 + Math.floor(Math.random() * 4), k = 0;
    c._don = true;
    var tick = function () {
      c.classList.remove("don"); void c.offsetWidth; c.classList.add("don");
      if (k++ < adim) { c.textContent = HARF.charAt(Math.floor(Math.random() * HARF.length)); donZaman.push(setTimeout(tick, 70)); }
      else { c.textContent = hedefHarf; c._don = false; }
    };
    donZaman.push(setTimeout(tick, gecikme));
  }
  function satirYaz(i, anlik) {
    var v = panoVeri[i], s = panoSatir[i];
    var metin = [v.saat, trBuyuk(v.varis), v.peron, String(v.bos)];
    metin.forEach(function (m, j) {
      var n = GEN[j], dolgu = j === 3 ? (new Array(n - m.length + 1).join(" ") + m) : (m + new Array(n - m.length + 1).join(" "));
      s.h[j].forEach(function (c, x) { hucreYaz(c, dolgu.charAt(x) === " " ? " " : dolgu.charAt(x), i * 90 + (j * 3 + x) * 28, anlik); });
    });
    s.b.setAttribute("aria-label", v.saat + ", " + v.varis + ", peron " + v.peron + ", " + v.bos + " boş koltuk (örnek sefer). Koltuk planını aç");
  }
  function panoyuYaz(anlik) { for (var i = 0; i < panoVeri.length; i++) satirYaz(i, anlik); }
  function saatGuncelle() { var s = new Date(); panoSaat.textContent = iki(s.getHours()) + ":" + iki(s.getMinutes()); }
  saatGuncelle(); setInterval(saatGuncelle, 15000);
  var heroGorunur = true, panoUzerinde = false, acikSefer = null, acikSatir = -1;
  pano.addEventListener("pointerenter", function () { panoUzerinde = true; });
  pano.addEventListener("pointerleave", function () { panoUzerinde = false; });
  var donerPano = !(OZK.azHareket || ekranModu);
  panoyuYaz(!donerPano);
  if (donerPano) setInterval(function () {
    if (!heroGorunur || panoUzerinde || acikSefer || document.hidden || pano.contains(document.activeElement)) return;
    panoVeri.shift(); panoVeri.push(yeniSefer()); panoyuYaz(false);
  }, 5200);

  // koltuk planı önizlemesi: 2+1, 12 sıra, 36 koltuk (bilet akışıyla aynı numaralama: sıra r → tekli 3r-2, ikili koridor 3r-1, ikili cam 3r)
  var SVGNS = "http://www.w3.org/2000/svg";
  function sv(ad, o, eb) { var e = document.createElementNS(SVGNS, ad); for (var k in o) e.setAttribute(k, o[k]); if (eb) eb.appendChild(e); return e; }
  function doluluk(v) { // örnek: boş koltuk sayısı panodaki sayı kadar, her seferde sabit
    var no = []; for (var i = 1; i <= 36; i++) no.push(i);
    no.sort(function (a, b) { return sozde(v.no * 41 + a) - sozde(v.no * 41 + b); });
    var bos = no.slice(0, v.bos), bayan = no.slice(v.bos).filter(function (n) { return sozde(v.no * 7 + n * 3) < 0.34; });
    var oneri = bos.filter(function (n) { return n % 3 === 0; }).sort(function (a, b) { return a - b; })[0] || bos.slice().sort(function (a, b) { return a - b; })[0];
    return { bos: bos, bayan: bayan, oneri: oneri };
  }
  function biletKus(n) { return "satis/koltuk.html?koltuk=" + n; }
  function onizlemeAc(i) {
    var v = panoVeri[i], d = doluluk(v);
    acikSefer = v; acikSatir = i;
    poBaslik.innerHTML = v.saat + " · " + trBuyuk(v.varis) + " · Peron " + v.peron + "<small>" + v.bos + " boş koltuk · örnek sefer · Mercedes-Benz Tourismo 2+1</small>";
    poPlan.textContent = "";
    var s = sv("svg", { viewBox: "0 0 400 124", role: "group", "aria-label": "Kuş bakışı koltuk planı, örnek doluluk" });
    sv("rect", { "class": "govde", x: 3, y: 3, width: 394, height: 118, rx: 16 }, s);
    sv("line", { "class": "on", x1: 5, y1: 26, x2: 5, y2: 98 }, s);
    sv("line", { "class": "koridor", x1: 52, y1: 76, x2: 390, y2: 76 }, s);
    sv("circle", { "class": "sofor", cx: 26, cy: 98, r: 9 }, s);
    for (var r = 1; r <= 12; r++) {
      var x = 64 + (r - 1) * 27.4;
      [[3 * r - 2, 101], [3 * r - 1, 49], [3 * r, 23]].forEach(function (k) {
        var n = k[0], bosMu = d.bos.indexOf(n) > -1;
        var sinif = "k " + (bosMu ? "bos" : "dolu") + (d.bayan.indexOf(n) > -1 ? " bayan" : "") + (n === d.oneri ? " oneri" : "");
        var g = bosMu ? sv("a", { href: biletKus(n), "class": sinif, "aria-label": "Koltuk " + n + ", boş. Kuş bakışı seç" }, s)
                      : sv("g", { "class": sinif, "aria-label": "Koltuk " + n + ", dolu" + (d.bayan.indexOf(n) > -1 ? ", bayan yolcu" : "") + " (örnek)" }, s);
        sv("rect", { x: x - 10, y: k[1] - 10, width: 20, height: 20, rx: 4 }, g);
        var t = sv("text", { x: x, y: k[1] + 0.5 }, g); t.textContent = n;
      });
    }
    poPlan.appendChild(s);
    poGit.href = biletKus(d.oneri);
    poGitYazi.textContent = "Koltuk " + d.oneri + " · kuş bakışı seç";
    pano.classList.add("onizlemede"); poKutu.hidden = false;
    poGit.focus({ preventScroll: true });
  }
  function onizlemeKapat() {
    if (!acikSefer) return;
    acikSefer = null; poKutu.hidden = true; pano.classList.remove("onizlemede");
    var b = panoSatir[acikSatir] && panoSatir[acikSatir].b; if (b) b.focus({ preventScroll: true });
  }
  poKapat.addEventListener("click", onizlemeKapat);
  pano.addEventListener("keydown", function (e) { if (e.key === "Escape") onizlemeKapat(); });

  /* ---------- 1-2 HERO: başlık + pano yukarı kayar, lacivert yükselir (yalnız geniş ekranda; dar ekranda düz akış) ---------- */
  var sahne = $("#sahne"), heroYazi = $("#heroYazi"), yukselen = $("#yukselen"), marki = $("#marki1");
  function hero() {
    if (vw <= 1000) {
      [heroYazi, panoKap].forEach(function (k) { k.style.transform = ""; k.style.opacity = ""; k.style.pointerEvents = ""; });
      var rr = sahne.getBoundingClientRect(); heroGorunur = rr.bottom > 0 && rr.top < vh;
      return;
    }
    var p = ilerleme(sahne);
    var yk = seg(p, 0.04, 0.42), op = 1 - seg(p, 0.14, 0.38);
    [heroYazi, panoKap].forEach(function (k, i) {
      k.style.transform = "translateY(" + (-yk * vh * (i ? 0.42 : 0.5)) + "px)";
      k.style.opacity = op;
      k.style.pointerEvents = p > 0.3 ? "none" : "";
    });
    heroGorunur = p < 0.3;
    var r = ease(seg(p, 0.34, 0.86));
    yukselen.style.transform = "translateY(" + (lerp(vh, vh * 0.42, r) - vh) + "px)";
    marki.style.opacity = 0.1 * seg(p, 0.42, 0.6);
    marki.style.transform = "translateX(" + (vw * 0.06 - (p - 0.4) * vw * 1.3) + "px)";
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
  // Hat ağı: guzergahlar.json (ozkaymak.com.tr sefer araması, 02.12.2026) → AG. Tüm kalkış şehirleri, tüm varışlar.
  // Konya'dan bilinen 5 hatta yol, ana karayolu koridoru boyunca elle çizilmiş temsilî çizgi (yakın planda asfalt olarak görünür);
  // diğer hatlarda çizgi, sitenin verdiği ara duraklardan geçer. Enlem, boylam çiftleri.
  var KORIDOR = {
    "Konya>Ankara": [37.87,32.48, 38.25,32.55, 38.65,32.83, 39.09,33.08, 39.45,32.98, 39.79,32.81, 39.93,32.86],
    "Konya>İstanbul": [37.87,32.48, 38.28,31.91, 38.36,31.42, 38.76,30.54, 39.30,30.45, 39.78,30.52, 39.91,30.04, 40.14,29.98, 40.50,30.25, 40.78,30.40, 40.77,29.92, 40.80,29.43, 40.99,29.05, 41.04,28.90],
    "Konya>Alanya": [37.87,32.48, 37.62,32.10, 37.42,31.85, 37.05,31.79, 36.79,31.44, 36.62,31.75, 36.54,32.00],
    "Konya>Antalya": [37.87,32.48, 37.62,32.10, 37.42,31.85, 37.05,31.79, 36.79,31.44, 36.92,31.10, 36.89,30.71],
    "Konya>İzmir": [37.87,32.48, 38.28,31.91, 38.36,31.42, 38.76,30.54, 38.75,30.00, 38.68,29.41, 38.50,28.70, 38.48,28.14, 38.50,27.70, 38.42,27.14]
  };
  // etiket için ilk denenecek yön (r/l/t/b/bl); verilmeyen şehirde "r"
  var YON = { "İstanbul": "t", "Antalya": "l", "İzmir": "l", "Bursa": "l", "Afyon": "l", "Kütahya": "l", "Seydişehir": "l", "Manavgat": "b",
    "Mersin": "b", "Samsun": "b", "Isparta": "l", "Denizli": "l", "Uşak": "l", "Burdur": "l", "Alanya": "r", "Gazipaşa": "b", "Silifke": "b" };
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
  var NOKTA = AG.t.map(function (t, i) { return { i: i, ad: t[0], la: t[1], lo: t[2], sehir: t[3] === 1, w: P(t[1], t[2]) }; });
  var KALKIS = {};
  var HATLAR = AG.h.map(function (h) {
    var o = NOKTA[h[0]], v = NOKTA[h[1]], k = o.ad + ">" + v.ad;
    var y = KORIDOR[k] || [].concat.apply([], h[4].map(function (n) { return [NOKTA[n].la, NOKTA[n].lo]; }));
    var hat = { k: k, o: h[0], v: h[1], nereden: o.ad, nereye: v.ad, ad: o.ad + " › " + v.ad, sefer: h[2], y: y, d: egri(y) };
    (KALKIS[h[0]] = KALKIS[h[0]] || []).push(hat);
    return hat;
  });
  function varisSirasi(a, b) { return oncelik(a.nereye) - oncelik(b.nereye) || b.sefer - a.sefer || a.nereye.localeCompare(b.nereye, "tr"); }
  Object.keys(KALKIS).forEach(function (o) { KALKIS[o].sort(varisSirasi); });
  var kalkislar = Object.keys(KALKIS).map(Number).sort(function (a, b) { return (a === konyaNo ? -1 : 0) - (b === konyaNo ? -1 : 0) || oncelik(NOKTA[a].ad) - oncelik(NOKTA[b].ad) || KALKIS[b].length - KALKIS[a].length; });

  var yol = $("#yol"), yolSvg = $("#yolSvg"), dunya = $("#dunya"), yolAna = $("#yolAna"), yolSerit = $("#yolSerit"), hatIz = $("#hatIz"), yolOto = $("#yolOtobus");
  var harAg = $("#harAg"), harKara = $("#harKara"), harGol = $("#harGol"), harHatlar = $("#harHatlar"), harSehir = $("#harSehir");
  var yolKaranlik = $("#yolKaranlik"), yolBaslik = $("#yolBaslik"), panelSol = $("#panelSol"), panelSag = $("#panelSag"), hiz2 = $("#hiz2"), hiz3 = $("#hiz3");
  var hatUst = $("#hatUst"), hatAlt = $("#hatAlt"), hatListe = $("#hatListe"), hatBag = $("#hatBag"), hatNereden = $("#hatNereden"), hatNereye = $("#hatNereye");
  $("#hatEtiket").textContent = "Özkaymak hat ağı · " + kalkislar.length + " şehirden " + HATLAR.length + " hat";
  for (var lo = 10; lo <= 60; lo += 2) { var a1 = P(56, lo), a2 = P(24, lo); el("line", { x1: a1[0], y1: a1[1], x2: a2[0], y2: a2[1] }, harAg); }
  for (var la = 24; la <= 56; la += 1) { var b1 = P(la, 8), b2 = P(la, 62); el("line", { x1: b1[0], y1: b1[1], x2: b2[0], y2: b2[1] }, harAg); }
  // tüm ağ: her şehir çifti bir kez, çok ince; seçili kalkışın hatları biraz daha belirgin
  var agG = el("g", { "class": "ag-tum" }, harHatlar), kalkisG = el("g", { "class": "ag-kalkis" }, harHatlar), cift = {};
  HATLAR.forEach(function (h) {
    var a = Math.min(h.o, h.v) + "-" + Math.max(h.o, h.v); if (cift[a]) return; cift[a] = 1;
    el("path", { d: h.d }, agG);
  });
  var halka = el("circle", { "class": "halka", r: 11 }, harSehir);
  var sehirEl = [];
  function sehirleriKur() { // seçili kalkış/varışa göre: kalkış ve varış birincil, kalkışın diğer varışları ikincil, ağın geri kalanı yalnız nokta
    sehirEl.forEach(function (s) { harSehir.removeChild(s.g); });
    var varislar = {}; KALKIS[hat.o].forEach(function (h, i) { varislar[h.v] = i; });
    sehirEl = NOKTA.filter(function (n) { return n.sehir; }).map(function (n) {
      var rol = n.i === hat.o ? "bas" : n.i === hat.v ? "hedef" : varislar[n.i] !== undefined ? "varis" : "ag";
      var s = rol === "bas" || rol === "hedef" ? 1 : rol === "varis" ? 2 : 3;
      var g = el("g", { "class": (s === 1 ? "birincil " : s === 2 ? "ikincil " : "ucuncul ") + rol }, null);
      harSehir.insertBefore(g, halka);
      el("circle", { r: s === 1 ? 4.5 : s === 2 ? 2.2 : 1.6 }, g);
      var t = el("text", {}, g); t.textContent = trBuyuk(n.ad); // büyük harf JS'te: getComputedTextLength CSS text-transform'u saymayabiliyor
      if (s === 3) t.style.display = "none";
      var secim = rol === "varis" ? function () { hatSec(hat.o + ">" + n.i, true); }
        : (rol === "ag" && KALKIS[n.i]) ? function () { kalkisSec(n.i, true); } : null;
      if (secim) { g.classList.add("secilebilir"); g.addEventListener("click", secim); }
      return { g: g, t: t, yon: YON[n.ad] || "r", w: n.w, ad: n.ad, s: s, rol: rol, ara: s === 1 ? 16 : 8, sira: rol === "varis" ? varislar[n.i] : -1 };
    });
  }
  function kalkisSec(o, kullanici) {
    var ilk = KALKIS[o][0];
    hatNereden.value = o;
    hatSec(ilk.o + ">" + ilk.v, kullanici);
  }
  KALKIS[konyaNo] || (konyaNo = kalkislar[0]);
  kalkislar.forEach(function (o) { hatNereden.add(new Option(NOKTA[o].ad + " · " + KALKIS[o].length + " varış", o)); });
  hatNereden.addEventListener("change", function () { kalkisSec(+hatNereden.value, true); });
  hatNereye.addEventListener("change", function () { hatSec(hat.o + ">" + hatNereye.value, true); });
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

  var hat = KALKIS[konyaNo][0], LA = 1, gecisT0 = -1, sonKalkis = -1, hatNokta = [];
  function listeKur() { // kalkış değişince: ilk 5 bilinen varış düğme, hepsi «Tüm varışlar» seçicisinde
    sonKalkis = hat.o;
    hatListe.textContent = "";
    KALKIS[hat.o].slice(0, 5).forEach(function (h) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.dataset.hat = h.k; b.setAttribute("aria-pressed", "false");
      b.innerHTML = "<span>" + h.ad + "</span><em>" + h.sefer + " sefer/gün</em>";
      b.addEventListener("click", function () { hatSec(h.o + ">" + h.v, true); });
      li.appendChild(b); hatListe.appendChild(li);
    });
    hatNereye.textContent = "";
    KALKIS[hat.o].slice().sort(function (a, b) { return a.nereye.localeCompare(b.nereye, "tr"); })
      .forEach(function (h) { hatNereye.add(new Option(h.nereye, h.v)); });
    kalkisG.textContent = "";
    KALKIS[hat.o].forEach(function (h) { el("path", { d: h.d }, kalkisG); });
  }
  function hatSec(k, kullanici) {
    var p = String(k).split(">"), o = +p[0], v = +p[1];
    hat = (KALKIS[o] || []).filter(function (h) { return h.v === v; })[0] || KALKIS[konyaNo][0];
    [yolAna, yolSerit, hatIz].forEach(function (q) { q.setAttribute("d", hat.d); });
    LA = yolAna.getTotalLength();
    var o0 = yolAna.getPointAtLength(0), o1 = yolAna.getPointAtLength(3), ou = Math.hypot(o1.x - o0.x, o1.y - o0.y) || 1;
    onceB = [o0.x, o0.y]; onceU = [(o1.x - o0.x) / ou, (o1.y - o0.y) / ou];
    hatNokta = []; for (var i = 0; i <= 160; i++) { var q = yolAna.getPointAtLength(LA * i / 160); hatNokta.push(q.x, q.y); }
    if (sonKalkis !== hat.o) listeKur();
    hatNereden.value = hat.o; hatNereye.value = hat.v;
    Array.prototype.forEach.call(hatListe.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b.dataset.hat === hat.k); });
    sehirleriKur();
    if (D.Zf) etiketYerlestir();
    hatBag.href = OZK.biletAdresi({ nereden: hat.nereden, nereye: hat.nereye });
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
    // yazı blokları (başlık, hat listesi): etiket bunların üstüne binmesin
    D.kutu = [[hatUst.offsetLeft, hatUst.offsetTop, uSag, uAlt], [hatAlt.offsetLeft, aUst, aSag, aUst + hatAlt.offsetHeight]];
    D.Zf = Math.max(1e-3, sigdir(x0, x1, y0, y1));
    D.C = [(k0[0] + k1[0]) / 2, (k0[1] + k1[1]) / 2];
    D.S = [(x0 + x1) / 2, (y0 + y1) / 2];
    D.Spanel = [vw / 2, vh / 2];
    etiketYerlestir();
  }

  /* Etiket yerleşimi: harita son kadrajındayken (açı 0, ölçek Zf) her şehir etiketi için sırayla aday konumlar denenir;
     kıyı/sınır çizgisine, seçili hat çizgisine, şehir noktalarına (seçili halka dahil), ekran kenarına ve önceki etiketlere
     değmeyen ilk konum seçilir. Kalkış ve seçili varış her zaman yazılır; diğer varışlardan yer bulamayanın etiketi gizlenir
     (nokta kalır, dokununca seçilir). Çizgi noktaları ızgaraya bölünür (çok etikette hızlı kalsın). */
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
    return n;
  }
  var ADAY = { r: [1, 0.25, "start"], l: [-1, 0.25, "end"], t: [0, -1, "middle"], b: [0, 1.5, "middle"],
    tr: [0.55, -0.75, "start"], tl: [-0.55, -0.75, "end"], br: [0.55, 1.3, "start"], bl: [-0.55, 1.3, "end"] };
  var IZ = 24;
  function etiketYerlestir() {
    if (!cizgiNokta) cizgiNokta = cizgiNoktalari();
    var Z = D.Zf;
    function ek(w) { return [D.S[0] + (w[0] - D.C[0]) * Z, D.S[1] + (w[1] - D.C[1]) * Z]; }
    var izgara = {};
    function koy(x, y) { if (x < -40 || y < -40 || x > vw + 40 || y > vh + 40) return; var a = Math.floor(x / IZ) + ":" + Math.floor(y / IZ); (izgara[a] = izgara[a] || []).push(x, y); }
    for (var i = 0; i < cizgiNokta.length; i += 2) { var e0 = ek([cizgiNokta[i], cizgiNokta[i + 1]]); koy(e0[0], e0[1]); }
    for (var j = 0; j < hatNokta.length; j += 2) { var e1 = ek([hatNokta[j], hatNokta[j + 1]]); koy(e1[0], e1[1]); }
    var engel = sehirEl.filter(function (s) { return !(mobil && s.s === 3); }) // telefonda ağın geri kalanı gizli: engel değil
      .map(function (s) { var e = ek(s.w), r = s.s === 1 ? 13 : s.s === 2 ? 4 : 3; return [e[0] - r, e[1] - r, e[0] + r, e[1] + r, s]; });
    function cakisir(k, sahip, gevsek, ezilen) {
      if (k[0] < 4 || k[2] > vw - 4 || k[1] < 4 || k[3] > vh - 4) return true;
      for (var u = 0; u < D.kutu.length; u++) { var q = D.kutu[u]; if (k[0] < q[2] + 4 && k[2] > q[0] - 4 && k[1] < q[3] + 4 && k[3] > q[1] - 4) return true; }
      for (var j = 0; j < engel.length; j++) { var o = engel[j]; if (o[4] === sahip) { if (sahip.s === 1) { var cx = (o[0] + o[2]) / 2, cy = (o[1] + o[3]) / 2, dx = Math.max(k[0] - cx, 0, cx - k[2]), dy = Math.max(k[1] - cy, 0, cy - k[3]); if (dx * dx + dy * dy < 121) return true; } continue; } if (k[0] < o[2] && k[2] > o[0] && k[1] < o[3] && k[3] > o[1]) { if (ezilen && o[4] && o[4].s > 1 && !o[4].yerlesti) { ezilen.push(o[4]); continue; } return true; } }
      if (gevsek) return false;
      for (var gx = Math.floor(k[0] / IZ); gx <= Math.floor(k[2] / IZ); gx++) for (var gy = Math.floor(k[1] / IZ); gy <= Math.floor(k[3] / IZ); gy++) {
        var h = izgara[gx + ":" + gy]; if (!h) continue;
        for (var i = 0; i < h.length; i += 2) { var x = h[i], y = h[i + 1]; if (x > k[0] && x < k[2] && y > k[1] && y < k[3]) return true; }
      }
      return false;
    }
    sehirEl.forEach(function (s) { s.ortulu = false; s.yerlesti = false; });
    // birincil şehirler önce, sonra varışlar bilinirlik sırasıyla
    sehirEl.filter(function (s) { return s.s < 3; }).sort(function (a, b) { return a.s - b.s || a.sira - b.sira; }).forEach(function (s) {
      if (s.ortulu) { s.gizli = true; s.t.style.visibility = "hidden"; return; }
      var e = ek(s.w), w = s.t.getComputedTextLength(), h = s.s === 1 ? 8 : 7, sira = [s.yon].concat(Object.keys(ADAY).filter(function (k) { return k !== s.yon; }));
      sira = sira.concat(sira.map(function (k) { return k + "+"; }), s.s === 1 ? sira.map(function (k) { return k + "++"; }) : []); // sığmazsa aynı yönler 1,8 (kalkış/varışta 2,6) kat uzakta
      var sec = null, ilk = null, gevsek = false;
      function dene(ad) {
        var uz = /\+\+$/.test(ad) ? 2.6 : /\+$/.test(ad) ? 1.8 : 1; ad = ad.replace(/\+/g, "");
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
      // kalkış ve seçili varış: kıyı çizgisine değmeyen yer yoksa çizgiye değmesine izin ver, etiket/noktaya asla
      if (!sec && s.s === 1) { gevsek = true; sira.forEach(dene); }
      // hâlâ yer yoksa (sık durak kümesi): kalkış/varış etiketi en az küçük durağı örten yere konur, örtülen durak bu kadrajda gizlenir
      if (!sec && s.s === 1) {
        var enIyi = null;
        sira.forEach(function (ad) {
          var uz = /\+\+$/.test(ad) ? 2.6 : /\+$/.test(ad) ? 1.8 : 1, a = ADAY[ad.replace(/\+/g, "")]; if (!a) return;
          var ar = s.ara * uz, x = a[0] * ar, yy = (a === ADAY.r || a === ADAY.l) ? h / 2 : a[1] < 0 ? a[1] * ar : ar + h;
          var x0 = a[2] === "start" ? x : a[2] === "end" ? x - w : x - w / 2;
          var k = [e[0] + x0 - 3, e[1] + yy - h - 4, e[0] + x0 + w + 3, e[1] + yy + 4], ez = [];
          if (!cakisir(k, s, true, ez) && (!enIyi || ez.length < enIyi.ez.length)) enIyi = { x: x, y: yy, an: a[2], k: k, ez: ez };
        });
        if (enIyi) { sec = enIyi; enIyi.ez.forEach(function (o) { o.ortulu = true; }); }
      }
      s.yerlesti = true;
      // diğer varışta yer yoksa etiket gizlenir (nokta kalır)
      s.gizli = (!sec && s.s === 2) || !!s.ortulu;
      s.t.style.visibility = s.gizli ? "hidden" : "";
      sec = sec || ilk;
      s.t.setAttribute("x", sec.x.toFixed(1)); s.t.setAttribute("y", sec.y.toFixed(1)); s.t.setAttribute("text-anchor", sec.an);
      if (!s.gizli) engel.push(sec.k);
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
      var gor = s.rol === "bas" ? 1 - seg(kz, 0.55, 0.85) : s.s === 1 ? haritaG : haritaG * (s.s === 2 ? (mobil ? 0.7 : 0.85) : mobil ? 0 : 0.55);
      s.g.setAttribute("transform", "translate(" + e[0].toFixed(1) + " " + e[1].toFixed(1) + ")");
      s.g.style.opacity = s.ortulu ? 0 : gor;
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
  hatSec(konyaNo + ">" + KALKIS[konyaNo][0].v, false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { yolOlcu(); yolSahne(); if (!donerPano) panoyuYaz(true); }); // etiket genişliği yazı tipiyle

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

  /* ---------- 8 DERGİ: içeride gez (koridor → cam kenarı geçişi) ---------- */
  var binis = $("#binis"), binisA = $("#binisA"), binisB = $("#binisB"), binisCubuk = $("#binisCubuk"), binisYer = $("#binisYer");
  function binisSahne() { // kaydırdıkça: koridordan ilerle (A yaklaşır), sonra cam kenarına otur (B belirir)
    var r = binis.getBoundingClientRect();
    var f = clamp((vh * 0.85 - r.top) / (vh * 0.85 + r.height * 0.2), 0, 1);
    var g = clamp((f - 0.45) / 0.3, 0, 1); g = g * g * (3 - 2 * g);
    binisA.style.transform = "scale(" + lerp(1, 1.18, ease(f)) + ")";
    binisB.style.opacity = g.toFixed(3);
    binisB.style.transform = "scale(" + lerp(1.1, 1, g) + ")";
    binisCubuk.style.width = (f * 100) + "%";
    var yer = g > 0.5 ? "Cam kenarı" : "Koridor";
    if (binisYer.textContent !== yer) binisYer.textContent = yer;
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
