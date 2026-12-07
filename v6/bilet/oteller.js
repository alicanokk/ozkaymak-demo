/* Özkaymak otelleri: yolcunun gittiği durağın yakınındaki Özkaymak otellerini bulur ve öneri kartı üretir.
   2026-12-07 Alican: «Ankara'dan Alanya'ya gidecek; Alanya'ya gidiyorsunuz, konaklayacak yeriniz var mı? Bizim otellerimizi çıkartsın.
   Tüm otellerimizin nerede olduğunu bul, hiçbirini atlama; insanlar nereye gidiyorsa orada otellerimizi çıkart. Otel satışlarımızı da yapalım.»
   Hem bilet sayfaları (düz betik) hem ana sayfa modülleri (window.OzkOtel) kullanır. Ağ isteği yok, veri bu dosyada.
   Mesafe kuş uçuşudur (durak koordinatı şehir merkezi kabulüyle); kartta «yaklaşık» yazılır. */
(function () {
  'use strict';
  var betik = document.currentScript && document.currentScript.src;
  var IMG = betik ? new URL('../img/', betik).href : '../img/';
  var WA = '905496200642';   /* Özkaymak WhatsApp hattı (sitedeki iletişim ile aynı) */
  var ESIK = 45;            /* km: durağa bundan yakın oteller önerilir */

  /* Kaynak: her otelin resmi sitesi (ozkaymakhotels.com.tr alt alan adları, /iletisim sayfasındaki harita pini ve /rezervasyon),
     bağımsız web taramasıyla çapraz doğrulandı (07.12.2026). Grubun 7 oteli; Park ve Konya Hotel'de online rezervasyon yok, telefonla. */
  var OTELLER = [
    {"k": "select", "ad": "Select Resort", "tamAd": "Özkaymak Select Resort Hotel", "yer": "Avsallar, Alanya", "lat": 36.6246925, "lon": 31.7633471, "web": "https://select.ozkaymakhotels.com.tr/", "rezervasyon": "https://select.ozkaymakhotels.com.tr/rezervasyon", "tel": "0242 745 04 54", "foto": "07-select.webp", "ozet": "Avsallar'da tatil oteli. Açık ve kapalı havuz, su kaydırağı, spa ve tenis kortu.", "telBag": "tel:+902427450454"},
    {"k": "incekum", "ad": "İncekum", "tamAd": "Özkaymak İncekum Hotel", "yer": "Avsallar, Alanya", "lat": 36.6255199, "lon": 31.7621252, "web": "https://incekum.ozkaymakhotels.com.tr/", "rezervasyon": "https://incekum.ozkaymakhotels.com.tr/rezervasyon", "tel": "0242 725 60 03", "foto": "07-incekum.webp", "ozet": "Avsallar'da, doğa içinde aile oteli. Restoran, bar ve spa.", "telBag": "tel:+902427256003"},
    {"k": "falez", "ad": "Falez", "tamAd": "Özkaymak Falez Hotel", "yer": "Muratpaşa, Antalya", "lat": 36.8864485, "lon": 30.6761795, "web": "https://falez.ozkaymakhotels.com.tr/", "rezervasyon": "https://falez.ozkaymakhotels.com.tr/rezervasyon", "tel": "0242 352 19 93", "foto": "07-falez.webp", "ozet": "Antalya şehir merkezinde. Açık ve kapalı havuz, spa, tenis kortu ve toplantı salonu.", "telBag": "tel:+902423521993"},
    {"k": "otem", "ad": "Otem", "tamAd": "Özkaymak Otem Hotel", "yer": "Kemer, Antalya", "lat": 36.5987769, "lon": 30.5708205, "web": "https://otem.ozkaymakhotels.com.tr/", "rezervasyon": "https://otem.ozkaymakhotels.com.tr/rezervasyon", "tel": "0242 340 24 19", "foto": "07-otem.webp", "ozet": "Kemer merkezde sahil oteli. Restoran ve bar.", "telBag": "tel:+902423402419"},
    {"k": "marina", "ad": "Marina", "tamAd": "Özkaymak Marina Hotel", "yer": "Kemer, Antalya", "lat": 36.5983688, "lon": 30.5725044, "web": "https://marina.ozkaymakhotels.com.tr/", "rezervasyon": "https://marina.ozkaymakhotels.com.tr/rezervasyon", "tel": "0242 745 04 53", "foto": "07-marina.webp", "ozet": "Kemer merkezde. Deniz manzaralı ve aile odaları, restoran ve bar.", "telBag": "tel:+902427450453"},
    {"k": "park", "ad": "Park", "tamAd": "Özkaymak Park Hotel", "yer": "Selçuklu, Konya", "lat": 37.8876966, "lon": 32.4930962, "web": "https://park.ozkaymakhotels.com.tr/", "rezervasyon": "", "tel": "0332 233 37 70", "foto": "07-park.webp", "ozet": "1974'ten beri Konya'da. Şehir oteli, restoran ve bar.", "telBag": "tel:+903322333770"},
    {"k": "konya", "ad": "Konya", "tamAd": "Özkaymak Konya Hotel", "yer": "Selçuklu, Konya", "lat": 37.8880546, "lon": 32.4945398, "web": "https://konya.ozkaymakhotels.com.tr/", "rezervasyon": "", "tel": "0332 237 87 20", "foto": "07-konya.webp", "ozet": "Konya'da iş ve turizm oteli. Fitness, hamam, sauna, restoran ve bar.", "telBag": "tel:+903322378720"}
  ];

  /* Durak koordinatları: bilet/ortak.js VERI.s ile aynı (şehir merkezi). Haritadaki özel adlar aşağıda eşlenir. */
  var DURAK = {"Adana":[37.0,35.321],"Afyon":[38.751,30.557],"Aksaray":[38.369,34.037],"Akşehir":[38.357,31.417],"Alanya":[36.544,31.995],"Anamur":[36.075,32.837],"Ankara":[39.933,32.86],"Antalya":[36.89,30.71],"Avanos":[38.716,34.846],"Aydın":[37.844,27.846],"Aydıncık":[36.145,33.322],"Beyşehir":[37.678,31.726],"Bozyazı":[36.101,32.974],"Bozüyük":[39.908,30.04],"Bucak":[37.459,30.596],"Burdur":[37.72,30.291],"Bursa":[40.188,29.061],"Ceyhan":[37.025,35.812],"Denizli":[37.776,29.086],"Devrek":[41.22,31.95],"Erdemli":[36.605,34.31],"Ereğli":[37.513,34.047],"Eğirdir":[37.874,30.851],"Gaziantep":[37.066,37.383],"Gazipaşa":[36.269,32.318],"Gebze":[40.803,29.431],"Göreme":[38.643,34.829],"Isparta":[37.765,30.557],"Kahramanmaraş":[37.586,36.937],"Karabekir":[37.176,33.228],"Karaman":[37.176,33.229],"Karapınar":[37.714,33.55],"Kayseri":[38.731,35.479],"Kemer":[36.598,30.56],"Konya":[37.87,32.48],"Kula":[38.547,28.65],"Kulu":[39.09,33.079],"Kütahya":[39.417,29.983],"Kırşehir":[39.142,34.171],"Kızkalesi":[36.465,34.15],"Mahmutlar":[36.495,32.09],"Manavgat":[36.786,31.443],"Mengen":[40.93,32.1],"Mersin":[36.8,34.633],"Mut":[36.643,33.433],"Nazilli":[37.912,28.323],"Nevşehir":[38.624,34.724],"Osmaniye":[37.075,36.248],"Salihli":[38.483,28.15],"Serik":[36.917,31.1],"Seydişehir":[37.419,31.846],"Silifke":[36.378,33.934],"Sorgun":[39.81,35.19],"Susanoğlu":[36.44,34.09],"Tarsus":[36.918,34.892],"Turgutlu":[38.498,27.7],"Uşak":[38.682,29.408],"Yerköy":[39.636,34.469],"Yozgat":[39.818,34.815],"Zonguldak":[41.456,31.799],"Çay":[38.589,31.027],"İ.Karaağaç":[38.28,31.917],"İnegöl":[40.078,29.513],"İstanbul":[41.04,28.9],"İzmir":[38.424,27.143],"Samsun":[41.287,36.331]};
  var TAKMA = { 'Antalya-Çalkaya': 'Antalya', 'Konya Tren İstasyonu': 'Konya', 'K.Karabekir': 'Karabekir', };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function durakAdi(ad) {
    var s = String(ad || '').trim();
    if (/^İst\(|^İstanbul\s*\(/.test(s)) return 'İstanbul';
    s = s.replace(/\s*\(.*\)\s*$/, '');
    return TAKMA[s] || s;
  }
  function km(a, b) {
    var R = 6371, r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  /* yakin('Alanya') -> [{ o: otel, km: 21 }] en yakından uzağa */
  function yakin(ad) {
    var p = DURAK[durakAdi(ad)];
    if (!p) return [];
    return OTELLER.map(function (o) { return { o: o, km: Math.round(km(p, [o.lat, o.lon])) }; })
      .filter(function (x) { return x.km <= ESIK; })
      .sort(function (a, b) { return a.km - b.km; });
  }
  /* Türkçe yönelme eki: Alanya'ya, Kemer'e, Manavgat'a */
  function sonUnlu(s) { var m = s.toLocaleLowerCase('tr').match(/[aeıioöuü](?=[^aeıioöuü]*$)/); return m ? m[0] : 'a'; }
  function datif(s) {
    var l = s.toLocaleLowerCase('tr'), kalin = 'aıou'.indexOf(sonUnlu(s)) >= 0;
    return s + "'" + (/[aeıioöuü]$/.test(l) ? 'y' : '') + (kalin ? 'a' : 'e');
  }
  function bulunma(s) {
    var l = s.toLocaleLowerCase('tr'), kalin = 'aıou'.indexOf(sonUnlu(s)) >= 0, sert = /[çfhkpsşt]$/.test(l);
    return s + "'" + (sert ? 't' : 'd') + (kalin ? 'a' : 'e');
  }
  /* «Konya'da» (oteller durak merkezindeyse) ya da «Manavgat yakınında» (oteller başka ilçede) */
  function yerIfade(durak, l) {
    return l.every(function (x) { return x.km <= 6; }) ? bulunma(durak) : durak + ' yakınında';
  }
  function fotoAdres(o) { return IMG + o.foto; }
  function uzaklikYaz(x, durak) {
    return x.km <= 6 ? durak + ' merkezinde' : durak + ' merkezine yaklaşık ' + x.km + ' km';
  }
  /* WhatsApp'tan oda sorma: hazır metin; kişisel bilgi yok */
  function waAdres(o, durak, tarihYazi) {
    var m = 'Merhaba, ' + (tarihYazi ? tarihYazi + ' tarihinde ' : '') + datif(durak) + ' Özkaymak otobüsüyle geliyorum. ' + o.tamAd + ' için oda sormak istiyorum.';
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(m);
  }
  function rezervasyonAdres(o) { return o.rezervasyon || o.web; }

  /* Bilet sayfaları için tam öneri bölümü. ops: { tarihYazi, baslikSeviye } */
  function bolumHtml(ad, ops) {
    ops = ops || {};
    var durak = durakAdi(ad), l = yakin(durak);
    if (!l.length) return '';
    var h = ops.baslikSeviye || 'h2';
    var kartlar = l.map(function (x) {
      var o = x.o;
      return '<li class="ot-kart">' +
        '<div class="ot-foto"><img src="' + esc(fotoAdres(o)) + '" alt="' + esc(o.tamAd) + '" width="768" height="576" loading="lazy" decoding="async"></div>' +
        '<div class="ot-ic"><span class="ot-yer">' + esc(o.yer) + ' · ' + esc(uzaklikYaz(x, durak)) + '</span>' +
        '<h3>' + esc(o.tamAd) + '</h3><p>' + esc(o.ozet) + '</p>' +
        '<div class="ot-eylem">' +
          (o.rezervasyon
            ? '<a class="btn btn-birincil btn-kucuk" href="' + esc(o.rezervasyon) + '" target="_blank" rel="noopener">Oda ayır <span aria-hidden="true">↗</span></a>'
            : '<a class="btn btn-birincil btn-kucuk" href="' + esc(o.telBag) + '">Ara: ' + esc(o.tel) + '</a>') +
          '<a class="btn btn-ikincil btn-kucuk" href="' + esc(waAdres(o, durak, ops.tarihYazi)) + '" target="_blank" rel="noopener">WhatsApp\'tan sor</a>' +
        '</div></div></li>';
    }).join('');
    return '<section class="ot-oner" aria-labelledby="ot-baslik">' +
      '<div class="ot-bas"><div><span class="ot-etiket">Özkaymak Otelleri</span>' +
      '<' + h + ' id="ot-baslik">' + esc(datif(durak)) + ' gidiyorsun. Konaklayacak yerin var mı?</' + h + '>' +
      '<p>' + esc(yerIfade(durak, l)) + ' ' + (l.length === 1 ? 'bir' : l.length) + ' Özkaymak oteli var.</p></div></div>' +
      '<ul class="ot-liste">' + kartlar + '</ul>' +
      '<p class="ot-not">Oda ve fiyat bilgisi otelin kendi rezervasyon sayfasından ya da WhatsApp hattımızdan alınır. Bu tanıtım demosunda ödeme alınmaz.</p>' +
      '</section>';
  }
  /* Sefer listesinin üstündeki kısa şerit */
  function seritHtml(ad, hedefId) {
    var durak = durakAdi(ad), l = yakin(durak);
    if (!l.length) return '';
    return '<div class="ot-serit"><span>' + esc(yerIfade(durak, l)) + ' ' + l.length + ' Özkaymak oteli var.</span><a href="#' + esc(hedefId) + '">Konaklama seçeneklerini gör ↓</a></div>';
  }

  window.OzkOtel = {
    OTELLER: OTELLER, ESIK: ESIK, yakin: yakin, durakAdi: durakAdi, datif: datif, bulunma: bulunma, yerIfade: yerIfade,
    fotoAdres: fotoAdres, waAdres: waAdres, rezervasyonAdres: rezervasyonAdres, uzaklikYaz: uzaklikYaz,
    bolumHtml: bolumHtml, seritHtml: seritHtml, esc: esc
  };
})();
