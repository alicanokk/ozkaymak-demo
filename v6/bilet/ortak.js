/* Özkaymak bilet akışı (tasarım demosu) - ortak durum, veri, çizim yardımcıları.
   Global: window.Ozk. Hiçbir veri bir yere gönderilmez (akış durumu sessionStorage'da; tamamlanan biletlerin arşivi bu cihazın localStorage'ında).
   Uçak demosundaki Turna nesnesiyle AYNI üye adları vardır; otobüse uygun yeni adlar da eklidir
   (SEHIRLER, sehir, seferler, seferSec). Eski adlar takma addır. window.Turna da aynı nesneyi gösterir. */
(function () {
  'use strict';

  var ANAHTAR = 'ozkaymak';
  var bellek = null;            // sessionStorage yoksa yedek
  var demoYuklendi = false;     // ?demo=1 sayfa yüklemesi başına bir kez uygulanır

  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var AYLAR_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  var GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  var GUNLER_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

  /* ---------- Şehirler: icerik/guzergahlar.json özeti (ozkaymak.com.tr sefer taraması, 02.12.2026) ----------
     s: [ad, enlem, boylam], h: [nereden, nereye, o günkü sefer sayısı] (s dizisindeki sıra numaraları).
     Yalnız şehir durakları; terminal/otogar adı temsilîdir. */
  var VERI = {"s":[["Adana",37.0,35.321],["Afyon",38.751,30.557],["Aksaray",38.369,34.037],["Akşehir",38.357,31.417],["Alanya",36.544,31.995],["Anamur",36.075,32.837],["Ankara",39.933,32.86],["Antalya",36.89,30.71],["Avanos",38.716,34.846],["Aydın",37.844,27.846],["Aydıncık",36.145,33.322],["Beyşehir",37.678,31.726],["Bozyazı",36.101,32.974],["Bozüyük",39.908,30.04],["Bucak",37.459,30.596],["Burdur",37.72,30.291],["Bursa",40.188,29.061],["Ceyhan",37.025,35.812],["Denizli",37.776,29.086],["Devrek",41.22,31.95],["Erdemli",36.605,34.31],["Ereğli",37.513,34.047],["Eğirdir",37.874,30.851],["Gaziantep",37.066,37.383],["Gazipaşa",36.269,32.318],["Gebze",40.803,29.431],["Göreme",38.643,34.829],["Isparta",37.765,30.557],["Kahramanmaraş",37.586,36.937],["Karabekir",37.176,33.228],["Karaman",37.176,33.229],["Karapınar",37.714,33.55],["Kayseri",38.731,35.479],["Kemer",36.598,30.56],["Konya",37.87,32.48],["Kula",38.547,28.65],["Kulu",39.09,33.079],["Kütahya",39.417,29.983],["Kırşehir",39.142,34.171],["Kızkalesi",36.465,34.15],["Mahmutlar",36.495,32.09],["Manavgat",36.786,31.443],["Mengen",40.93,32.1],["Mersin",36.8,34.633],["Mut",36.643,33.433],["Nazilli",37.912,28.323],["Nevşehir",38.624,34.724],["Osmaniye",37.075,36.248],["Salihli",38.483,28.15],["Serik",36.917,31.1],["Seydişehir",37.419,31.846],["Silifke",36.378,33.934],["Sorgun",39.81,35.19],["Susanoğlu",36.44,34.09],["Tarsus",36.918,34.892],["Turgutlu",38.498,27.7],["Uşak",38.682,29.408],["Yerköy",39.636,34.469],["Yozgat",39.818,34.815],["Zonguldak",41.456,31.799],["Çay",38.589,31.027],["İ.Karaağaç",38.28,31.917],["İnegöl",40.078,29.513],["İstanbul",41.04,28.9],["İzmir",38.424,27.143]],"h":[[0,1,6],[0,3,6],[0,7,1],[0,11,1],[0,13,1],[0,14,1],[0,15,1],[0,16,1],[0,20,6],[0,21,2],[0,22,1],[0,23,2],[0,25,1],[0,27,1],[0,28,1],[0,29,6],[0,30,6],[0,31,2],[0,34,8],[0,35,5],[0,37,1],[0,39,6],[0,43,7],[0,44,6],[0,47,3],[0,48,5],[0,51,6],[0,53,6],[0,55,5],[0,56,5],[0,60,6],[0,61,1],[0,62,1],[0,63,1],[0,64,5],[1,0,6],[1,3,7],[1,13,1],[1,16,1],[1,20,5],[1,21,1],[1,23,2],[1,25,1],[1,29,6],[1,30,6],[1,31,1],[1,34,7],[1,35,6],[1,37,1],[1,39,5],[1,43,5],[1,44,5],[1,47,2],[1,48,6],[1,51,5],[1,53,5],[1,54,5],[1,55,6],[1,56,6],[1,62,1],[1,63,1],[1,64,6],[2,4,1],[2,7,5],[2,8,2],[2,11,5],[2,24,1],[2,26,2],[2,32,2],[2,34,6],[2,38,4],[2,40,1],[2,41,1],[2,46,2],[2,49,5],[2,50,1],[2,52,4],[2,57,1],[2,58,4],[4,2,1],[4,6,7],[4,34,8],[4,36,7],[4,38,1],[4,50,8],[4,52,1],[4,57,1],[4,58,1],[6,4,7],[6,5,4],[6,7,6],[6,10,4],[6,11,6],[6,12,4],[6,19,1],[6,24,2],[6,29,4],[6,30,4],[6,33,2],[6,34,17],[6,36,14],[6,40,7],[6,41,7],[6,42,1],[6,44,4],[6,49,6],[6,50,7],[6,51,4],[6,59,1],[7,2,5],[7,6,6],[7,8,3],[7,11,11],[7,15,1],[7,19,1],[7,26,3],[7,27,1],[7,29,2],[7,30,2],[7,32,3],[7,34,14],[7,36,6],[7,38,2],[7,42,1],[7,44,1],[7,46,3],[7,50,4],[7,52,2],[7,57,2],[7,58,2],[7,59,1],[16,0,1],[16,1,1],[16,3,1],[16,13,1],[16,20,1],[16,23,1],[16,25,1],[16,29,1],[16,30,1],[16,34,1],[16,37,1],[16,39,1],[16,43,1],[16,44,1],[16,47,1],[16,51,1],[16,53,1],[16,54,1],[16,60,1],[16,63,1],[27,0,1],[27,7,1],[27,9,2],[27,11,2],[27,14,1],[27,18,2],[27,20,1],[27,29,1],[27,30,1],[27,34,2],[27,39,1],[27,43,1],[27,44,1],[27,45,2],[27,50,1],[27,51,1],[27,53,1],[27,54,1],[27,61,2],[27,64,2],[30,0,6],[30,1,4],[30,3,4],[30,5,5],[30,6,4],[30,7,2],[30,10,5],[30,11,1],[30,12,5],[30,13,1],[30,14,1],[30,15,1],[30,16,1],[30,20,6],[30,22,1],[30,23,1],[30,25,1],[30,27,1],[30,34,11],[30,35,3],[30,36,4],[30,37,1],[30,39,6],[30,41,2],[30,43,6],[30,44,11],[30,47,1],[30,48,3],[30,49,2],[30,50,2],[30,51,11],[30,53,6],[30,54,6],[30,55,3],[30,56,3],[30,60,4],[30,61,1],[30,62,1],[30,63,1],[30,64,3],[32,2,2],[32,7,2],[32,8,2],[32,11,2],[32,26,2],[32,34,2],[32,46,2],[32,49,2],[34,0,8],[34,1,6],[34,2,6],[34,3,6],[34,4,9],[34,5,5],[34,6,18],[34,7,14],[34,8,2],[34,9,1],[34,10,5],[34,12,5],[34,13,1],[34,14,1],[34,15,1],[34,16,1],[34,17,1],[34,18,1],[34,19,1],[34,20,6],[34,21,2],[34,22,2],[34,23,2],[34,24,4],[34,25,1],[34,26,2],[34,27,2],[34,28,1],[34,29,13],[34,30,13],[34,31,2],[34,32,2],[34,33,1],[34,35,5],[34,36,18],[34,37,1],[34,38,4],[34,39,6],[34,40,9],[34,41,12],[34,42,1],[34,43,7],[34,44,11],[34,45,1],[34,46,2],[34,47,3],[34,48,5],[34,49,14],[34,50,13],[34,51,11],[34,52,4],[34,53,6],[34,54,6],[34,55,5],[34,56,5],[34,57,4],[34,58,4],[34,59,1],[34,60,6],[34,61,2],[34,62,1],[34,63,1],[34,64,6],[37,0,2],[37,1,2],[37,3,2],[37,13,1],[37,16,1],[37,20,2],[37,23,2],[37,25,1],[37,29,2],[37,30,2],[37,34,2],[37,39,2],[37,43,2],[37,44,2],[37,47,2],[37,51,2],[37,53,2],[37,54,2],[37,60,2],[37,62,1],[37,63,1],[43,0,8],[43,1,5],[43,3,5],[43,7,1],[43,11,1],[43,13,1],[43,14,1],[43,15,1],[43,16,1],[43,17,1],[43,21,1],[43,22,1],[43,23,1],[43,25,1],[43,27,1],[43,28,1],[43,29,6],[43,30,6],[43,31,1],[43,34,7],[43,35,4],[43,37,1],[43,47,2],[43,48,4],[43,55,4],[43,56,4],[43,60,5],[43,61,1],[43,62,1],[43,63,1],[43,64,4],[63,0,1],[63,1,1],[63,3,1],[63,13,1],[63,16,1],[63,20,1],[63,23,1],[63,29,1],[63,30,1],[63,34,1],[63,37,1],[63,39,1],[63,43,1],[63,44,1],[63,47,1],[63,51,1],[63,53,1],[63,54,1],[63,60,1],[64,0,4],[64,1,6],[64,3,6],[64,9,1],[64,11,1],[64,18,1],[64,20,3],[64,21,1],[64,22,1],[64,23,1],[64,27,1],[64,29,5],[64,30,5],[64,31,1],[64,34,7],[64,39,3],[64,43,3],[64,44,3],[64,45,1],[64,47,1],[64,50,1],[64,51,3],[64,53,3],[64,54,3],[64,56,6],[64,60,5],[64,61,1]]};
  var EK_SEHIRLER = [['Samsun', 41.287, 36.331]];   // ana sayfa arama listesinde var, hat taramasında yok

  var SEHIRLER = [];
  (function () {
    var liste = VERI.s.concat(EK_SEHIRLER);
    liste.sort(function (a, b) { return a[0].localeCompare(b[0], 'tr'); });
    liste.forEach(function (x) {
      SEHIRLER.push({ kod: x[0], sehir: x[0], ad: x[0] + ' Otogarı', ic: true, lat: x[1], lon: x[2], tz: 3 });
    });
  })();
  var HAT_SAYI = {};
  VERI.h.forEach(function (h) {
    var a = VERI.s[h[0]][0], b = VERI.s[h[1]][0];
    HAT_SAYI[a + '|' + b] = h[2];
  });

  var FIYAT = 650;               // tek fiyat (Alican 2026-12-01); paket ve koltuk ek ücreti yok
  var OTOBUS = 'Mercedes-Benz Tourismo';

  /* Uçaktaki paket listesinin yerine tek giriş (eski çağrılar bozulmasın diye) */
  var PAKETLER = [
    { id: 'standart', ad: 'Standart', sinif: 'ekonomi', kabinKg: 0, bagajKg: 0, koltuk: 'Koltuk seçimi ücretsiz', degisiklik: '', iade: '',
      ozellikler: ['Koltuğunu 3D otobüste seç', 'Tek fiyat'] }
  ];

  /* Menü içeriği ve bagaj hakları kaynaksız: kalem adı ya da kg uydurulmaz, yalnız «istiyorum/istemiyorum» seçimi */
  var YEMEKLER = [{ id: 'menu', ad: 'Yol menüsü' }];
  var BAGAJ_SECENEKLERI = [0, 1];
  /* Fiyat uydurulmaz: ekstra tutarları firmadan alınacak (null). Toplama 0 TL eklenir. */
  var YEMEK_FIYAT = null;
  var SIGORTA_FIYAT = null;
  var KOLTUK_UCRET = { tekli: 0, 'ikili-koridor': 0, 'ikili-cam': 0 };

  /* ---------- küçük yardımcılar ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tl(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0;
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + s + ' TL';
  }
  function iso3(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3], t: new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) };
  }
  function tarihYaz(iso, kisa) {
    var p = iso3(iso);
    if (!p) return '';
    var g = p.t.getUTCDay();
    if (kisa) return GUNLER_KISA[g] + ', ' + p.d + ' ' + AYLAR_KISA[p.m - 1];
    return p.d + ' ' + AYLAR[p.m - 1] + ' ' + p.y + ', ' + GUNLER[g];
  }
  function sureYaz(dk) {
    dk = Math.round(Number(dk) || 0);
    var h = Math.floor(dk / 60), m = dk % 60;
    if (!h) return m + ' dk';
    return m ? h + ' sa ' + m + ' dk' : h + ' sa';
  }
  function tarihEkle(iso, gun) {
    var p = iso3(iso);
    if (!p) return iso;
    var t = new Date(p.t.getTime() + gun * 86400000);
    return t.getUTCFullYear() + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0');
  }
  function bugunIso(ekle) {
    var t = new Date(Date.now() + (ekle || 0) * 86400000);
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  }
  function sorgu(ad) {
    var m = new RegExp('[?&]' + ad + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  }
  function hhmm(dk) {
    dk = ((dk % 1440) + 1440) % 1440;
    return String(Math.floor(dk / 60)).padStart(2, '0') + ':' + String(dk % 60).padStart(2, '0');
  }
  function dkOku(s) { var p = String(s || '00:00').split(':'); return (+p[0]) * 60 + (+p[1]); }
  function slug(s) {
    var m = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'Ç': 'C', 'Ğ': 'G', 'İ': 'I', 'Ö': 'O', 'Ş': 'S', 'Ü': 'U' };
    return String(s).replace(/[çğıöşüÇĞİÖŞÜ]/g, function (c) { return m[c]; }).replace(/[^A-Za-z0-9]+/g, '').toUpperCase();
  }

  /* tohumlu rastgele */
  function tohum(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function rng(str) {
    var a = tohum(str);
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sehir(ad) {
    for (var i = 0; i < SEHIRLER.length; i++) if (SEHIRLER[i].kod === ad) return SEHIRLER[i];
    return null;
  }
  function mesafe(a, b) {
    var A = typeof a === 'string' ? sehir(a) : a, B = typeof b === 'string' ? sehir(b) : b;
    if (!A || !B) return 0;
    var R = 6371, rad = Math.PI / 180;
    var dLat = (B.lat - A.lat) * rad, dLon = (B.lon - A.lon) * rad;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(A.lat * rad) * Math.cos(B.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(x)));
  }
  function paketBul() { return PAKETLER[0]; }

  /* ---------- Koltuk düzeni: veri duzen/duzen-*.json (duzenler.js ile window.OzkDuzenler) ----------
     Varsayılan 'eski' (12 sıra, 36 koltuk, bilet/model/kabin.glb). ?duzen=tourismo bayrağı yeni düzeni seçer ve
     sekme boyunca (sessionStorage 'ozk-duzen') kalır; ?duzen=eski bayrağı siler. Yeni düzen eksikse (numara, ölçü,
     model) sessizce eski düzene DÖNÜLMEZ: kabin.hazir = false, eksikler kabin.eksik ve konsolda. */
  var DUZEN_ANAHTAR = 'ozk-duzen';
  var DUZEN_VARSAYILAN = 'tourismo';   /* ANAHTAR: eski düzene geri dönmek için 'tourismo' yerine 'eski' yaz (tek satır); ?duzen=eski ile de eskiye dönülür. ?v= sürümünü de artır. */
  /* Yedek: duzenler.js yüklenemezse (ağ, önbellek, eksik dağıtım) bayraksız sitenin eski düzeni yine çalışsın. Aşağıdaki JSON
     duzen-eski.json'dan araclar/duzen_derle.py ile ÜRETİLİR (elle değiştirme; python araclar/duzen_derle.py --denetle eşitliği doğrular). */
  var YEDEK_ESKI = /*YEDEK_BASLA*/{"_not":"Şimdiki (origin/main 563c040) 36 koltukluk düzenin birebir dökümü: ortak.js kabin döngüsü ve koltuk.html sabitleri. Varsayılan düzen budur; değiştirirsen bayraksız site değişir. Kaynak dosya: bu JSON; duzenler.js araclar/duzen_derle.py ile üretilir.","kimlik":"eski","ad":"Mercedes-Benz Tourismo, 2+1, 12 sıra, 36 koltuk","duzen_metni":"2+1","model":"kabin.glb","model_yolu":"../../bilet/model/kabin.glb","kesit_gorseli":"../../img/kesit.jpg","boy_m":12.3,"genislik_m":2.4,"adim_m":0.84,"eksen":{"tur":"site","_not":"konum doğrudan site/glb ekseninde: ön cam z=0, arkaya +z; x<0 tekli (sol); zemin y=0"},"kapilar":[{"ad":"on-kapi","taraf":"sag"}],"rehber":null,"tercih":[15,14,17,16,18,13,20,19],"tur":[[2,3,1,5],[13,16,10,19],[24,21,27,18],[32,29,35,26]],"sahne":{"_not":"koltuk.html ölçü sabitleri (metre, site ekseni). origin/main koltuk.html satırları: olcu 322-327, kesit 520, pencere/kapı 588-598, bolumler 839-846, raf 877/893/904, etiketler 1566-1567, dis_bakis 1232-1233.","olcu":{"zoff":-5.9,"yer":-1.25,"bw":1.28,"yb":-0.93,"yt":2.27,"ycut":1.95,"zf":-0.16,"zr":12.52,"aks":[1.55,7.75],"teker_r":0.52,"ax":-0.24},"kesit":{"yan_x":-1.0,"z0":1.9,"z1":12.6,"arka_z":12.15},"pencere_bandi":{"ax_min":1.05,"y0":0.62,"y1":1.62,"yc":1.12,"yh":0.5,"r":0.05},"pencereler":[{"z":1.675,"yari":0.875},{"z":3.77,"yari":1.13},{"z":5.9,"yari":0.9},{"z":7.75,"yari":0.85},{"z":9.35,"yari":0.65},{"z":11.05,"yari":0.95}],"sofor_penceresi":{"taraf":"sol","z":0.39,"yari":0.33},"kapi_bosluklari":[{"ad":"on-kapi","taraf":"sag","z":0.39,"yari":0.33,"yc":0.585,"yh":1.03,"r":0.04}],"etiketler":[{"yazi":"Şoför","x":-0.62,"z":0.7},{"yazi":"Kapı","x":0.82,"z":0.42}],"bolumler":{"tekli":{"x0":-1.17,"x1":-0.5,"xc":-0.85,"isabet":[-1.6,-0.5]},"ikili":{"x0":0.04,"x1":1.17,"xc":0.645,"isabet":[-0.2,1.6]}},"raf":{"bant_x":0.636,"bant_y":1.715,"bantlar":[{"z":3.6,"yazi":"fiyat"},{"z":7.2,"yazi":"marka"},{"z":10.4,"yazi":"fiyat"}],"led_x":0.645,"led_y":1.652,"led_z0":1.95,"led_z1":12.2},"dis_bakis":{"x":1.12,"y0":0.45,"y1":1.85,"z0":0.9,"z1":12.1,"donus_z":11},"govde_ek":{"logo_z":3.55,"logo_y":0.1,"logo_en":2.35,"on_logo_y":1.95,"klima_z":2.9,"klima_boy":6.2,"far_x":0.86,"_kaynak":"origin/main koltuk.html sabitleri (logo 698-700, klima kutusu 661-664, far 685); değiştirirsen bayraksız site değişir"},"koltuk_yerel":{"mentese":{"y":0.44,"z":0.27},"maske":{"y0":0.42,"y1":0.5,"z0":0.1,"z1":0.24},"rec_max":0.2,"goz":{"y":1.2,"z":0.21,"tekli_x":-0.02},"tik":{"w":0.5,"h":1.2,"d":0.62,"y":0.62,"z":0.17,"tekli_x":-0.03},"ao":{"w":0.62,"d":0.95,"z":0.15,"tekli_x":-0.03},"diz":{"y":0.6,"z":-0.25,"tekli_x":-0.03},"lamba":{"y":1.64,"z":-0.2,"koridor_x":0.12},"merkez":{"y":0.74,"z":0.16},"ife":{"w":0.298,"h":0.166,"y":1.06,"z":0.598,"rx":0.1405,"x":{"tekli":0,"ikili-koridor":0,"ikili-cam":0}},"_kaynak":"origin/main koltuk.html koltuk sabitleri: yatırma 720/728, ekran 787, AO 812-814, tıklama kutusu 821-825, göz 1233-1236, merkez 1251, diz 1999, lamba 942; değiştirirsen bayraksız site değişir"}},"koltuklar":[{"id":"e01","no":1,"sira":1,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":2.3},"satilabilir":true,"glb_dugum":"koltuk_01"},{"id":"e02","no":2,"sira":1,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":2.3},"satilabilir":true,"glb_dugum":"koltuk_02"},{"id":"e03","no":3,"sira":1,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":2.3},"satilabilir":true,"glb_dugum":"koltuk_03"},{"id":"e04","no":4,"sira":2,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":3.14},"satilabilir":true,"glb_dugum":"koltuk_04"},{"id":"e05","no":5,"sira":2,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":3.14},"satilabilir":true,"glb_dugum":"koltuk_05"},{"id":"e06","no":6,"sira":2,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":3.14},"satilabilir":true,"glb_dugum":"koltuk_06"},{"id":"e07","no":7,"sira":3,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":3.98},"satilabilir":true,"glb_dugum":"koltuk_07"},{"id":"e08","no":8,"sira":3,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":3.98},"satilabilir":true,"glb_dugum":"koltuk_08"},{"id":"e09","no":9,"sira":3,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":3.98},"satilabilir":true,"glb_dugum":"koltuk_09"},{"id":"e10","no":10,"sira":4,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":4.82},"satilabilir":true,"glb_dugum":"koltuk_10"},{"id":"e11","no":11,"sira":4,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":4.82},"satilabilir":true,"glb_dugum":"koltuk_11"},{"id":"e12","no":12,"sira":4,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":4.82},"satilabilir":true,"glb_dugum":"koltuk_12"},{"id":"e13","no":13,"sira":5,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":5.66},"satilabilir":true,"glb_dugum":"koltuk_13"},{"id":"e14","no":14,"sira":5,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":5.66},"satilabilir":true,"glb_dugum":"koltuk_14"},{"id":"e15","no":15,"sira":5,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":5.66},"satilabilir":true,"glb_dugum":"koltuk_15"},{"id":"e16","no":16,"sira":6,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":6.5},"satilabilir":true,"glb_dugum":"koltuk_16"},{"id":"e17","no":17,"sira":6,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":6.5},"satilabilir":true,"glb_dugum":"koltuk_17"},{"id":"e18","no":18,"sira":6,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":6.5},"satilabilir":true,"glb_dugum":"koltuk_18"},{"id":"e19","no":19,"sira":7,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":7.34},"satilabilir":true,"glb_dugum":"koltuk_19"},{"id":"e20","no":20,"sira":7,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":7.34},"satilabilir":true,"glb_dugum":"koltuk_20"},{"id":"e21","no":21,"sira":7,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":7.34},"satilabilir":true,"glb_dugum":"koltuk_21"},{"id":"e22","no":22,"sira":8,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":8.18},"satilabilir":true,"glb_dugum":"koltuk_22"},{"id":"e23","no":23,"sira":8,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":8.18},"satilabilir":true,"glb_dugum":"koltuk_23"},{"id":"e24","no":24,"sira":8,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":8.18},"satilabilir":true,"glb_dugum":"koltuk_24"},{"id":"e25","no":25,"sira":9,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":9.02},"satilabilir":true,"glb_dugum":"koltuk_25"},{"id":"e26","no":26,"sira":9,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":9.02},"satilabilir":true,"glb_dugum":"koltuk_26"},{"id":"e27","no":27,"sira":9,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":9.02},"satilabilir":true,"glb_dugum":"koltuk_27"},{"id":"e28","no":28,"sira":10,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":9.86},"satilabilir":true,"glb_dugum":"koltuk_28"},{"id":"e29","no":29,"sira":10,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":9.86},"satilabilir":true,"glb_dugum":"koltuk_29"},{"id":"e30","no":30,"sira":10,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":9.86},"satilabilir":true,"glb_dugum":"koltuk_30"},{"id":"e31","no":31,"sira":11,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":10.7},"satilabilir":true,"glb_dugum":"koltuk_31"},{"id":"e32","no":32,"sira":11,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":10.7},"satilabilir":true,"glb_dugum":"koltuk_32"},{"id":"e33","no":33,"sira":11,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":10.7},"satilabilir":true,"glb_dugum":"koltuk_33"},{"id":"e34","no":34,"sira":12,"yan":"tekli","konum":{"x":-0.85,"y":0,"z":11.54},"satilabilir":true,"glb_dugum":"koltuk_34"},{"id":"e35","no":35,"sira":12,"yan":"ikili-koridor","konum":{"x":0.37,"y":0,"z":11.54},"satilabilir":true,"glb_dugum":"koltuk_35"},{"id":"e36","no":36,"sira":12,"yan":"ikili-cam","konum":{"x":0.92,"y":0,"z":11.54},"satilabilir":true,"glb_dugum":"koltuk_36"}]}/*YEDEK_BITIS*/;
  var DUZENLER = window.OzkDuzenler || null, DUZEN_DOSYA_YOK = !DUZENLER;
  if (DUZEN_DOSYA_YOK) { DUZENLER = { eski: YEDEK_ESKI }; window.OzkDuzenler = DUZENLER; }   /* yedek hep eski düzendir (varsayılan çevrilse de) */
  /* yalnız kendi anahtarları: 'constructor', '__proto__', 'toString' gibi prototip adları tanınmış sayılmaz */
  function duzenVar(ad) { return typeof ad === 'string' && !DUZEN_DOSYA_YOK && Object.prototype.hasOwnProperty.call(DUZENLER, ad) && ad !== DUZEN_VARSAYILAN && DUZENLER[ad] !== null && typeof DUZENLER[ad] === 'object'; }
  var duzen = (function () {
    var q = sorgu('duzen'), s = null, kim = DUZEN_DOSYA_YOK ? 'eski' : DUZEN_VARSAYILAN, uyari = [], istenen = false;
    if (DUZEN_DOSYA_YOK) uyari.push('duzen/duzenler.js yüklenemedi: yalnız yerleşik eski düzen kullanılıyor, ?duzen= bayrakları yok sayıldı');
    if (q) {
      if (q === DUZEN_VARSAYILAN) { try { sessionStorage.removeItem(DUZEN_ANAHTAR); } catch (e) { /* geç */ } }
      else if (duzenVar(q)) { try { sessionStorage.setItem(DUZEN_ANAHTAR, q); } catch (e) { s = q; } }
      else if (!DUZEN_DOSYA_YOK) uyari.push('bilinmeyen düzen bayrağı: ?duzen=' + q + ' yok sayıldı, kaydedilmedi (geçerli: ' + Object.keys(DUZENLER).join(', ') + ')');
    }
    if (q && q !== DUZEN_VARSAYILAN) { istenen = true; if (DUZEN_DOSYA_YOK) { try { sessionStorage.setItem(DUZEN_ANAHTAR, q); } catch (e) { /* geç */ } } }
    try {
      var kayit = sessionStorage.getItem(DUZEN_ANAHTAR);
      if (kayit && kayit !== DUZEN_VARSAYILAN && q !== DUZEN_VARSAYILAN) istenen = true;
      if (kayit) {
        if (duzenVar(kayit) || kayit === DUZEN_VARSAYILAN) s = kayit;
        else if (!DUZEN_DOSYA_YOK) { sessionStorage.removeItem(DUZEN_ANAHTAR); uyari.push('bozuk kayıtlı düzen temizlendi: ' + kayit); }
      }
    } catch (e) { /* geç */ }
    if (s && s !== DUZEN_VARSAYILAN && duzenVar(s)) kim = s;
    return { kimlik: kim, varsayilan: kim === DUZEN_VARSAYILAN, bayrak: kim !== DUZEN_VARSAYILAN, uyari: uyari, yuklenemedi: DUZEN_DOSYA_YOK && istenen };
  })();
  /* null alan yolları: '_' ile başlayan notlar ve 'tahmin_' alanları sayılmaz */
  function bosAlanlar(o, yol, out) {
    if (o === null || o === undefined) { out.push(yol); return out; }
    if (Array.isArray(o)) { o.forEach(function (x, i) { bosAlanlar(x, yol + '[' + i + ']', out); }); return out; }
    if (typeof o === 'object') Object.keys(o).forEach(function (k) { if (k.charAt(0) !== '_' && k.indexOf('tahmin_') !== 0) bosAlanlar(o[k], yol ? yol + '.' + k : k, out); });
    return out;
  }
  var kabin = (function () {
    var V = DUZENLER && DUZENLER[duzen.kimlik], eksik = [];
    var koltuklar = [], harita = {}, siraZ = {}, sayac = { tekli: 0, ikili: 0 };
    var HARF = { tekli: 'A', 'ikili-koridor': 'B', 'ikili-cam': 'C' };
    if (!V) { V = { koltuklar: [], eksen: {}, sahne: null, kapilar: [] }; eksik.push('düzen verisi yok: ' + duzen.kimlik); }
    var eks = V.eksen || {}, blender = eks.tur === 'blender';
    if (blender && (eks.zref == null || eks.zemin_z == null)) eksik.push('eksen.zref (ön cam iç yüzü, Blender y) ölçülmedi: koltuk konumu siteye çevrilemiyor');
    var numarasiz = 0;
    V.koltuklar.forEach(function (k0) {
      if (k0.satilabilir === false) return;
      var taraf = k0.yan, r = k0.sira, konum = taraf === 'ikili-koridor' ? 'koridor' : 'cam';
      var no = k0.no == null ? null : k0.no, p = k0.konum || {};
      var z = blender ? (eks.zref == null ? null : Math.round((eks.zref - p.y) * 1000) / 1000) : p.z;
      if (no == null) numarasiz++;
      var k = { no: no, sira: r, harf: HARF[taraf], sinif: 'ekonomi', taraf: taraf, tip: taraf, ucret: 0, konum: konum,
        pencere: konum === 'cam', cam: konum === 'cam', koridor: taraf !== 'ikili-cam',
        kanatGorunur: false, acil: false, x: p.x, z: z,
        aciklama: (taraf === 'tekli' ? 'Tekli, sol cam yanı' : taraf === 'ikili-cam' ? 'İkili, cam yanı' : 'İkili, koridor yanı') + (r === 1 ? ' (ön sıra)' : ''),
        id: k0.id, glb: k0.glb_dugum || null, ekran: k0.ekran !== false };
      koltuklar.push(k);
      if (no != null) harita[no] = k;
      if (siraZ[r] === undefined) siraZ[r] = z;
      sayac[taraf === 'tekli' ? 'tekli' : 'ikili']++;
    });
    if (numarasiz) eksik.push('koltuk numaraları boş: ' + numarasiz + '/' + koltuklar.length + ' (firmadan gelecek)');
    /* e-bilet üstten şeması için satılamayan parçalar site ekseninde (ikram dolabı, rehber koltuğu) */
    function sitez(y) { return blender ? (eks.zref == null ? null : Math.round((eks.zref - y) * 1000) / 1000) : y; }
    var dol = V.ikram_dolabi && V.ikram_dolabi.sinir_blender_m, reh = V.rehber && V.rehber.konum;
    var semaEk = {
      dolap: dol ? { x0: dol.x0, x1: dol.x1, z0: sitez(dol.y1), z1: sitez(dol.y0) } : null,
      rehber: reh ? { x: reh.x, z: blender ? sitez(reh.y) : reh.z } : null
    };
    var bos = V.sahne ? bosAlanlar(V.sahne, 'sahne', []) : ['sahne'];
    if (bos.length) eksik.push('koltuk sayfası ölçüleri boş: ' + bos.length + ' alan (ilki ' + bos[0] + ')');
    var siralar = Object.keys(siraZ).map(Number).sort(function (a, b) { return a - b; });
    return {
      boy: V.boy_m, genislik: V.genislik_m,
      kanat: { ilk: 0, son: 0 }, acil: [],
      ucretler: KOLTUK_UCRET,
      siralar: { ekonomi: siralar },
      harfler: { ekonomi: ['A', 'B', 'C'] },
      gruplar: { ekonomi: [['A'], ['B', 'C']] },
      duzen: { ekonomi: '1+2' },
      bolumler: { tekli: { ad: 'Tekli', adet: sayac.tekli }, ikili: { ad: 'İkili', adet: sayac.ikili } },
      servis: [],
      koltuklar: koltuklar,
      z: function (sira) { return siraZ[sira]; },
      bul: function (n) { return harita[parseInt(n, 10)] || null; },
      liste: function () { return koltuklar.slice(); },
      /* düzen verisi (duzen/duzen-*.json) */
      kimlik: duzen.kimlik, ad: V.ad || '', duzenMetni: V.duzen_metni || '', adim: V.adim_m,
      model: V.model_yolu || null, kesitGorseli: V.kesit_gorseli || null,
      kapilar: V.kapilar || [], rehber: V.rehber || null, sahne: V.sahne || null,
      tercih: V.tercih || [], tur: V.tur || [], semaEk: semaEk,
      /* numara kimliği: kayıtlı seçim/e-bilet hangi numaralamayla yazıldı (numaralama değişince eski numara başka koltuğu gösterir) */
      numaraKimlik: duzen.kimlik + ':' + (V.etkin_numaralama || 'sabit'),
      hazir: !eksik.length, eksik: eksik
    };
  })();
  duzen.hazir = kabin.hazir; duzen.eksik = kabin.eksik;
  /* koltuk sayfası: seçilen düzen sayfada işaretli (poster CSS'i) ve modeli önyüklenir; koltuk.html başındaki betik yalnız açık seçimi bilir */
  try {
    document.documentElement.setAttribute('data-duzen', duzen.kimlik);
    var onYuk = document.querySelector('link[data-ozk-model]');
    if (document.getElementById('cv') && kabin.model && kabin.hazir && (!onYuk || onYuk.getAttribute('data-ozk-model') !== duzen.kimlik)) {
      var l = document.createElement('link'); l.rel = 'preload'; l.href = kabin.model; l.as = 'fetch'; l.type = 'model/gltf-binary'; l.crossOrigin = 'anonymous'; l.setAttribute('data-ozk-model', duzen.kimlik); document.head.appendChild(l);
    }
  } catch (e) { /* önyükleme yalnız hız içindir */ }
  try {
    duzen.uyari.forEach(function (u) { console.warn('[koltuk düzeni] ' + u); });
    if (!kabin.hazir) console.warn('[koltuk düzeni] «' + duzen.kimlik + '» düzeni hazır değil, koltuk seçimi «hazırlanıyor» durumunda: ' + kabin.eksik.join(' | '));
  } catch (e) { /* konsol yok */ }

  /* ---------- Üstten koltuk şeması (SVG, düzen verisinden): e-biletteki «Koltuğunun yeri» ----------
     yon 'dikey': ön yukarıda, tekli solda; 'yatay': ön sağda, tekli üstte. Seçilen koltuklar mercan, kapılar sağ yanda boşluk,
     ikram dolabı ve rehber koltuğu satılamaz parça olarak gri. Ölçek gerçek: koltuk konumları ve kapılar modeldeki yerinde. */
  function kabinSema(secili, yon) {
    var S = kabin.sahne, O = S && S.olcu;
    if (!O || !kabin.koltuklar.length) return '';
    var sec = {}; (secili || []).forEach(function (n) { sec[parseInt(n, 10)] = 1; });
    var dikey = yon !== 'yatay', BW = O.bw, ZF = O.zf, ZR = O.zr, m = 0.55;
    var L = ZR - ZF + 2 * m, G = 2 * BW + 2 * m, s = 40;
    var W = (dikey ? G : L) * s, H = (dikey ? L : G) * s;
    function P(x, z) { return dikey ? [(x + BW + m) * s, (z - ZF + m) * s] : [(ZR - z + m) * s, (x + BW + m) * s]; }
    function kutu(x0, x1, z0, z1, ek) {
      var a = P(x0, z0), b = P(x1, z1), X = Math.min(a[0], b[0]), Y = Math.min(a[1], b[1]);
      return '<rect x="' + X.toFixed(1) + '" y="' + Y.toFixed(1) + '" width="' + Math.abs(a[0] - b[0]).toFixed(1) + '" height="' + Math.abs(a[1] - b[1]).toFixed(1) + '" ' + ek + '/>';
    }
    function yazi(x, z, t, ek) { var p = P(x, z); return '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" ' + ek + '>' + esc(t) + '</text>'; }
    var h = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W.toFixed(0) + ' ' + H.toFixed(0) + '" role="img" aria-label="Otobüsün üstten koltuk şeması' + (secili && secili.length ? ', seçilen koltuk: ' + esc(secili.join(', ')) : '') + '" font-family="Montserrat, Segoe UI, sans-serif" text-anchor="middle" dominant-baseline="central">';
    h += '<rect width="100%" height="100%" fill="#f2f2f2"/>';
    h += kutu(-BW, BW, ZF, ZR, 'rx="' + (0.32 * s) + '" fill="#fff" stroke="#21396a" stroke-width="4"');
    (S.kapi_bosluklari || []).forEach(function (k) {
      var xs = k.taraf === 'sol' ? -BW : BW;
      h += kutu(xs - 0.09, xs + 0.09, k.z - k.yari, k.z + k.yari, 'fill="#db1f1c"');
    });
    (S.etiketler || []).forEach(function (e) {
      if (!/kap/i.test(e.yazi)) return;     /* kapı yazısı gövdenin dışında, kapının hizasında */
      var kx = (e.x < 0 ? -1 : 1) * (BW + 0.27);
      h += yazi(kx, e.z, e.yazi, 'font-size="15" font-weight="700" fill="#b8191a"' + (dikey ? ' transform="rotate(' + (e.x < 0 ? -90 : 90) + ' ' + P(kx, e.z).join(' ') + ')"' : ''));
    });
    var sof = (S.etiketler || []).filter(function (e) { return /şoför/i.test(e.yazi); })[0];
    if (sof) { var sp = P(sof.x, sof.z); h += '<circle cx="' + sp[0].toFixed(1) + '" cy="' + sp[1].toFixed(1) + '" r="' + (0.2 * s) + '" fill="none" stroke="#8d9099" stroke-width="4"/>' + yazi(sof.x, sof.z + 0.42, 'Şoför', 'font-size="13" fill="#5b6070"'); }
    var ek = kabin.semaEk || {};
    if (ek.dolap && ek.dolap.z0 != null) {
      h += kutu(ek.dolap.x0, ek.dolap.x1, ek.dolap.z0, ek.dolap.z1, 'rx="4" fill="#d6dae3" stroke="#8d9099" stroke-width="2"');
      h += yazi((ek.dolap.x0 + ek.dolap.x1) / 2, (ek.dolap.z0 + ek.dolap.z1) / 2, 'İkram', 'font-size="13" font-weight="600" fill="#5b6070"');
    }
    if (ek.rehber && ek.rehber.z != null) {
      h += kutu(ek.rehber.x - 0.31, ek.rehber.x + 0.31, ek.rehber.z - 0.2, ek.rehber.z + 0.2, 'rx="5" fill="#d6dae3" stroke="#8d9099" stroke-width="2"');
      h += yazi(ek.rehber.x, ek.rehber.z, 'Rehber', 'font-size="10" font-weight="600" fill="#5b6070"');
    }
    var KW = 0.31, KD = 0.3;
    kabin.koltuklar.forEach(function (k) {
      if (k.no == null || k.z == null) return;
      var on = !!sec[k.no], cz = k.z + (kabin.kimlik === 'eski' ? 0.18 : 0);
      h += kutu(k.x - KW, k.x + KW, cz - KD, cz + KD, 'rx="7" fill="' + (on ? '#db1f1c' : '#fff') + '" stroke="' + (on ? '#b8191a' : '#21396a') + '" stroke-width="' + (on ? 4 : 2.5) + '"');
      h += yazi(k.x, cz, String(k.no), 'font-size="' + (on ? 17 : 14) + '" font-weight="700" fill="' + (on ? '#fff' : '#21396a') + '"');
    });
    var on = P(0, ZF - 0.28); h += '<text x="' + on[0].toFixed(1) + '" y="' + on[1].toFixed(1) + '" font-size="14" font-weight="700" fill="#5b6070"' + (dikey ? '' : ' transform="rotate(90 ' + on.join(' ') + ')"') + '>ÖN</text>';
    return h + '</svg>';
  }

  /* koltuk ücreti: yok (koltuk nesnesi ya da numara) */
  function koltukUcret() { return 0; }

  /* doluluk: Alican kararı, hepsi boş. Kod yine de küme ile çalışır. */
  var BOS_KUME = new Set();
  function dolu() { return BOS_KUME; }

  /* ---------- Sefer üretici ---------- */
  function seferler(nereden, nereye, tarih) {
    var A = sehir(nereden), B = sehir(nereye);
    if (!A || !B || nereden === nereye || !iso3(tarih)) return [];
    var km = Math.round(mesafe(A, B) * 1.25);               // karayolu için kabaca
    var sureDk = Math.max(45, Math.round((km / 82 * 60 + 15 + km / 220 * 10) / 5) * 5);
    var r = rng('ozk|' + nereden + '|' + nereye + '|' + tarih);
    var hatSayi = HAT_SAYI[nereden + '|' + nereye] || HAT_SAYI[nereye + '|' + nereden] || (3 + Math.floor(r() * 3));
    var sapma = [-1, 0, 0, 1][Math.floor(rng('gun|' + nereden + nereye + tarih)() * 4)];
    var taban = hatSayi >= 12 ? 8 : hatSayi >= 6 ? 6 : hatSayi >= 3 ? 4 : 3;   // hat sıklığına göre gün başı sefer
    var adet = Math.max(3, Math.min(9, taban + sapma));
    var noTaban = 1000 + (tohum(nereden + nereye) % 1800);
    noTaban -= noTaban % 2;
    var liste = [];
    for (var i = 0; i < adet; i++) {
      var slot = 360 + (adet > 1 ? i * (1050 / (adet - 1)) : 0) + (r() - 0.5) * 50;
      var kalkisDk = Math.max(330, Math.min(1410, Math.round(slot / 5) * 5));
      var varisDk = kalkisDk + sureDk;
      var id = 'OZ' + (noTaban + i * 6) + '-' + slug(nereden) + '-' + slug(nereye) + '-' + tarih;
      liste.push({
        id: id, no: 'OZK ' + (noTaban + i * 6), nereden: nereden, nereye: nereye, tarih: tarih, sinif: 'ekonomi',
        kalkis: hhmm(kalkisDk), varis: hhmm(varisDk), ertesiGun: varisDk >= 1440 ? Math.floor(varisDk / 1440) : 0,
        sure: sureDk, otobus: OTOBUS, ucak: OTOBUS, aktarmasiz: true, yurtDisi: false, km: km,
        fiyat: FIYAT, paketler: { standart: FIYAT },
        doluluk: 0, kalanKoltuk: kabin.koltuklar.length - dolu(id).size
      });
    }
    liste.sort(function (a, b) { return dkOku(a.kalkis) - dkOku(b.kalkis); });
    return liste;
  }
  function enUcuz(nereden, nereye, tarih) {
    var l = seferler(nereden, nereye, tarih);
    return l.length ? FIYAT : null;
  }
  /* tarih şeridi için: merkez tarih etrafında n gün; adet = o günkü sefer sayısı */
  function gunler(merkez, adet, nereden, nereye) {
    adet = adet || 7;
    var yari = Math.floor(adet / 2), out = [];
    for (var i = -yari; i < adet - yari; i++) {
      var t = tarihEkle(merkez, i), l = seferler(nereden, nereye, t);
      out.push({ tarih: t, secili: i === 0, fiyat: l.length ? FIYAT : null, adet: l.length });
    }
    return out;
  }

  /* sefer -> durum.sefer nesnesi (paket yok; ikinci parametre yok sayılır) */
  function seferSec(u) {
    return {
      id: u.id, no: u.no, nereden: u.nereden, nereye: u.nereye, kalkis: u.kalkis, varis: u.varis, sure: u.sure,
      otobus: OTOBUS, ucak: OTOBUS, tarih: u.tarih, sinif: 'ekonomi', paket: 'standart', fiyat: FIYAT, paketFiyat: FIYAT,
      ertesiGun: u.ertesiGun || 0
    };
  }

  /* ---------- Durum ---------- */
  var ORNEK_AD = [
    ['Ayşe', 'Yılmaz', 'K', '1991-04-17'], ['Mehmet', 'Yılmaz', 'E', '1988-09-03'],
    ['Elif', 'Yılmaz', 'K', '2016-06-21'], ['Can', 'Yılmaz', 'E', '2024-02-10'],
    ['Zeynep', 'Demir', 'K', '1994-11-30'], ['Kerem', 'Demir', 'E', '1992-01-12']
  ];
  function varsayilanArama() {
    return { nereden: 'Konya', nereye: 'Ankara', gidis: bugunIso(1), donus: null, tip: 'tek', yolcu: { yetiskin: 1, cocuk: 0, bebek: 0 }, sinif: 'ekonomi' };
  }
  function bosDurum() {
    return { arama: varsayilanArama(), sefer: null, koltuklar: [], yolcular: [], ekstralar: { bagaj: [], yemek: [], sigorta: false }, pnr: null, toplam: 0 };
  }
  /* d.ucus: d.sefer için gizli takma ad (JSON'a girmez) */
  function takmaAdEkle(d) {
    try {
      Object.defineProperty(d, 'ucus', {
        configurable: true, enumerable: false,
        get: function () { return this.sefer; },
        set: function (v) { this.sefer = v; }
      });
    } catch (e) { /* geç */ }
    return d;
  }
  function normalizeEt(d) {
    var b = bosDurum();
    d = d && typeof d === 'object' ? d : {};
    if (d.sefer === undefined && Object.prototype.hasOwnProperty.call(d, 'ucus')) d.sefer = d.ucus;
    delete d.ucus;
    d.arama = Object.assign(b.arama, d.arama || {});
    d.arama.yolcu = Object.assign({ yetiskin: 1, cocuk: 0, bebek: 0 }, d.arama.yolcu || {});
    d.ekstralar = Object.assign(b.ekstralar, d.ekstralar || {});
    if (!Array.isArray(d.ekstralar.bagaj)) d.ekstralar.bagaj = [];
    if (!Array.isArray(d.ekstralar.yemek)) d.ekstralar.yemek = [];
    if (!Array.isArray(d.koltuklar)) d.koltuklar = [];
    if (!Array.isArray(d.yolcular)) d.yolcular = [];
    if (d.sefer === undefined) d.sefer = null;
    if (d.pnr === undefined) d.pnr = null;
    return takmaAdEkle(d);
  }
  function yolcuSayisi(arama, bebekDahil) {
    var y = arama.yolcu || {};
    return (+y.yetiskin || 0) + (+y.cocuk || 0) + (bebekDahil ? (+y.bebek || 0) : 0);
  }

  function ornekSefer(arama) {
    var l = seferler(arama.nereden, arama.nereye, arama.gidis);
    if (!l.length) { l = seferler('Konya', 'Ankara', bugunIso(1)); }
    return seferSec(l[Math.min(1, l.length - 1)]);
  }
  function ornekYolcular(arama) {
    var y = arama.yolcu, out = [], i, n = 0;
    function ekle(tur, adet) {
      for (i = 0; i < adet; i++) {
        var o = ORNEK_AD[n % ORNEK_AD.length];
        var dogum = o[3];
        if (tur === 'cocuk' && +dogum.slice(0, 4) < 2010) dogum = '2016-06-21';
        if (tur === 'bebek') dogum = '2025-03-14';
        if (tur === 'yetiskin' && +dogum.slice(0, 4) > 2008) dogum = '1990-05-05';
        out.push({ tur: tur, ad: o[0], soyad: o[1], cinsiyet: o[2], dogum: dogum, eposta: 'ornek' + (n + 1) + '@example.com', tel: '0555 000 00 0' + (n % 10) });
        n++;
      }
    }
    ekle('yetiskin', +y.yetiskin || 0);
    ekle('cocuk', +y.cocuk || 0);
    ekle('bebek', +y.bebek || 0);
    return out;
  }
  function ornekKoltuklar(d) {
    var n = yolcuSayisi(d.arama, false);
    var dolular = d.sefer ? dolu(d.sefer.id) : BOS_KUME;
    var tercih = kabin.tercih;          /* düzen verisi: önerilen koltuk numaraları */
    var out = [], i, k;
    for (i = 0; i < n; i++) {
      var sec = null;
      for (k = 0; k < tercih.length; k++) {
        var t = kabin.bul(tercih[k]);
        if (t && !dolular.has(t.no) && !out.some(function (o) { return o.koltuk === t.no; })) { sec = t; break; }
      }
      if (!sec) {
        for (k = 0; k < kabin.koltuklar.length; k++) {
          var c = kabin.koltuklar[k];
          if (c.no != null && !dolular.has(c.no) && !out.some(function (o) { return o.koltuk === c.no; })) { sec = c; break; }
        }
      }
      if (sec) out.push({ yolcu: i, koltuk: sec.no, tip: sec.tip, ucret: 0 });
    }
    return out;
  }
  /* Gerçek akışta ekstra seçili gelmez: yolcu sayısı kadar bagaj 0, yemek null */
  function bosEkstra(arama) {
    var n = Math.max(1, yolcuSayisi(arama, true)), b = [], y = [], i;
    for (i = 0; i < n; i++) { b.push(0); y.push(null); }
    return { bagaj: b, yemek: y, sigorta: false };
  }
  function ornek() {
    var d = bosDurum();
    d.arama.gidis = bugunIso(1);
    d.sefer = ornekSefer(d.arama);
    d.yolcular = ornekYolcular(d.arama);
    d.koltuklar = ornekKoltuklar(d);
    d.koltukNumara = kabin.numaraKimlik;
    d.ekstralar = { bagaj: [0], yemek: [null], sigorta: false };
    d.pnr = 'OZ7K2Q';
    d.toplam = toplam(d).toplam;
    return takmaAdEkle(d);
  }

  function oku() {
    try {
      var s = sessionStorage.getItem(ANAHTAR);
      if (s) return JSON.parse(s);
    } catch (e) { /* sessionStorage yok ya da bozuk */ }
    return bellek ? JSON.parse(JSON.stringify(bellek)) : null;
  }
  function kaydet(d) {
    if (d && typeof d === 'object') d.koltukNumara = kabin.numaraKimlik;   /* al() eski numaralamadan kalanı düşürdü: kalan seçim bu numaralamaya ait */
    bellek = JSON.parse(JSON.stringify(d));
    try { sessionStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch (e) { /* sessizce geç */ }
  }
  function bildirDegisti(d) {
    ['ozkaymak:degisti', 'turna:degisti'].forEach(function (ad) {
      try { document.dispatchEvent(new CustomEvent(ad, { detail: d })); } catch (e) { /* eski tarayıcı */ }
    });
  }

  /* al(gerek): gerek = ['sefer','koltuklar','yolcular'] gibi ('ucus' de olur); boş olanlar örnekle doldurulur ve kaydedilir.
     Hiçbir şey kayıtlı değilse yalnız varsayılan arama döner. ?demo=1 örnek durumu zorlar. */
  function al(gerek) {
    if (!demoYuklendi && /[?&]demo=1(&|$)/.test(location.search)) {
      demoYuklendi = true;
      kaydet(ornek());
    }
    var d = normalizeEt(oku());
    var degisti = false;
    /* başka numaralamadan kalmış seçim (ör. 17 Aralık öncesi 4…41 ya da ?duzen= değişti): numara aynı olsa da başka koltuğu
       gösterir; numara kimliği uymuyorsa seçim tümüyle düşer (yeniden seçilir ya da örnekle dolar), sayfa çökmez */
    if (d.koltuklar.length && d.koltukNumara !== kabin.numaraKimlik) { d.koltuklar = []; degisti = true; }
    /* başka düzenden kalmış koltuk numarası (ör. bayrak değişti): bu düzende yoksa seçimden düşer */
    if (d.koltuklar.length) {
      var gecerli = d.koltuklar.filter(function (k) { return k && kabin.bul(k.koltuk); });
      if (gecerli.length !== d.koltuklar.length) { d.koltuklar = gecerli; degisti = true; }
    }
    (gerek || []).forEach(function (a) {
      if ((a === 'sefer' || a === 'ucus') && !d.sefer) { d.sefer = ornekSefer(d.arama); degisti = true; }
      if (a === 'yolcular' && !d.yolcular.length) { d.yolcular = ornekYolcular(d.arama); degisti = true; }
      if (a === 'koltuklar' && !d.koltuklar.length) {
        if (!d.sefer) d.sefer = ornekSefer(d.arama);
        d.koltuklar = ornekKoltuklar(d); degisti = true;
      }
      if (a === 'ekstralar' && !d.ekstralar.bagaj.length && !d.ekstralar.yemek.length) { d.ekstralar = bosEkstra(d.arama); degisti = true; }
      if (a === 'pnr' && !d.pnr) { d.pnr = 'OZ7K2Q'; degisti = true; }
    });
    d.toplam = toplam(d).toplam;
    if (degisti) kaydet(d);
    return d;
  }
  /* yaz(obj): üst düzey anahtarları değiştirir (birleştirir), toplamı yeniler, kaydeder, olay yollar.
     {ucus: ...} yazılırsa sefer olarak kaydedilir. */
  function yaz(obj) {
    var d = al();
    Object.keys(obj || {}).forEach(function (k) { d[k === 'ucus' ? 'sefer' : k] = obj[k]; });
    d = normalizeEt(d);
    d.toplam = toplam(d).toplam;
    kaydet(d);
    bildirDegisti(d);
    return d;
  }
  function sifirla() {
    bellek = null;
    try { sessionStorage.removeItem(ANAHTAR); } catch (e) { /* geç */ }
    bildirDegisti(normalizeEt(null));
  }

  /* ---------- E-bilet arşivi ve sorgu (demo) ----------
     Satın alma bitince biletin anlık görüntüsü bu tarayıcının localStorage'ına ('ozk-biletler') yazılır.
     E-bilet sorgula sayfası PNR + telefonla bu arşive bakar. Eşleşirse sessionStorage'a bir işaret ('ozk-sorgu')
     konur ve bilet.html?pnr=KOD açılır: telefon adreste görünmez, yarım kalmış satın alma durumu ezilmez.
     Gerçek sistemde sorgu Özkaymak'ın bilet altyapısına gider; burada yalnız bu cihazdaki kayıtlara ve bir demo kaydına bakılır. */
  var ARSIV = 'ozk-biletler', ISARET = 'ozk-sorgu', ARSIV_EN_FAZLA = 50;
  var DEMO_TEL = '5320000000';
  var arsivBellek = [];

  function pnrTemizle(s) { return String(s == null ? '' : s).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function pnrGecerli(p) { return /^[A-Z0-9]{6}$/.test(p); }
  /* Telefon: +90 / 0090 / 90 / 0 önekleri atılır, en çok 10 hane döner (5xxxxxxxxx). */
  function telTemizle(s) {
    s = String(s == null ? '' : s);
    var d = s.replace(/\D/g, '');
    if (/^\s*\+/.test(s) && d === '9') return '';
    d = d.replace(/^00/, '');
    if (d.indexOf('90') === 0) d = d.slice(2);
    if (d.charAt(0) === '0') d = d.slice(1);
    return d.slice(0, 10);
  }
  function telGecerli(t) { return /^5\d{9}$/.test(t); }
  /* telBicim: yalnız öneksiz ham rakam alır (telTemizle çıktısı); tekrar temizlemez */
  function telBicim(t) {
    t = String(t == null ? '' : t).replace(/\D/g, '').slice(0, 10);
    if (!t) return '';
    return '0' + [t.slice(0, 3), t.slice(3, 6), t.slice(6, 8), t.slice(8, 10)].filter(Boolean).join(' ');
  }

  function arsivOku() {
    var s = null;
    try { s = localStorage.getItem(ARSIV); } catch (e) { /* localStorage yok */ }
    if (s == null) return arsivBellek.slice();
    try {
      var l = JSON.parse(s);
      return Array.isArray(l) ? l.filter(function (k) { return k && typeof k === 'object' && k.pnr && k.durum; }) : [];
    } catch (e) { return []; }
  }
  function arsivYaz(l) {
    arsivBellek = l;
    try { localStorage.setItem(ARSIV, JSON.stringify(l)); } catch (e) { /* sessizce geç */ }
  }
  /* arsivle(d, tel): d.pnr olan bilet durumunu arşive yazar (aynı PNR varsa günceller). tel verilmezse ilk geçerli yolcu telefonu alınır. */
  function arsivle(d, tel) {
    try {
      if (!d || !d.pnr) return false;
      var pnr = pnrTemizle(d.pnr), t = telTemizle(tel);
      if (!telGecerli(t)) {
        t = '';
        (d.yolcular || []).some(function (y) {
          var x = telTemizle(y && y.tel);
          if (telGecerli(x)) { t = x; return true; }
          return false;
        });
      }
      var l = arsivOku().filter(function (k) { return k.pnr !== pnr; });
      l.push({ pnr: pnr, tel: t, zaman: new Date().toISOString(), durum: JSON.parse(JSON.stringify(d)) });
      if (l.length > ARSIV_EN_FAZLA) l = l.slice(-ARSIV_EN_FAZLA);
      arsivYaz(l);
      return true;
    } catch (e) { return false; }
  }
  /* Demo kaydı: ornek() verisinden üretilir, arşive yazılmaz. */
  function demoKayit() {
    var d = ornek();
    return { pnr: d.pnr, tel: DEMO_TEL, zaman: null, demo: true, durum: d };
  }
  function demoBilgi() { var k = demoKayit(); return { pnr: k.pnr, tel: k.tel, telYazi: telBicim(k.tel) }; }
  function kayitPnr(pnr) {
    var l = arsivOku().filter(function (k) { return k.pnr === pnr; });
    if (l.length) return l[l.length - 1];
    var dm = demoKayit();
    return dm.pnr === pnr ? dm : null;
  }
  /* arsivBul(pnr, tel): PNR ve telefon birlikte eşleşirse kayıt, yoksa null (hangisinin yanlış olduğu belli olmaz). */
  function arsivBul(pnr, tel) {
    var p = pnrTemizle(pnr), t = telTemizle(tel);
    if (!pnrGecerli(p) || !telGecerli(t)) return null;
    var l = arsivOku(), i;
    for (i = l.length - 1; i >= 0; i--) if (l[i].pnr === p && l[i].tel === t) return l[i];
    var dm = demoKayit();
    return dm.pnr === p && dm.tel === t ? dm : null;
  }
  function sorguIsaretle(kayit) {
    try { sessionStorage.setItem(ISARET, JSON.stringify({ pnr: kayit.pnr, t: Date.now() })); return true; } catch (e) { return false; }
  }
  function sorguIsaretiTemizle() {
    try { sessionStorage.removeItem(ISARET); } catch (e) { /* geç */ }
  }
  /* sorguBileti(): adreste ?pnr=KOD varsa ve sessionStorage'daki işaret aynı PNR'yi gösteriyorsa arşivdeki bileti
     (kaydedilmeden, sessionStorage'daki akış durumuna dokunmadan) döndürür; yoksa null. */
  function sorguBileti() {
    try {
      var p = pnrTemizle(sorgu('pnr'));
      if (!p) return null;
      var m = JSON.parse(sessionStorage.getItem(ISARET) || 'null');
      if (!m || m.pnr !== p) return null;
      var k = kayitPnr(p);
      if (!k) return null;
      var d = normalizeEt(JSON.parse(JSON.stringify(k.durum)));
      if (!d.sefer) return null;
      d.pnr = d.pnr || k.pnr;
      d.toplam = toplam(d).toplam;
      return d;
    } catch (e) { return null; }
  }

  /* ---------- Fiyat ---------- */
  function bagajFiyat() { return null; }
  function tutarYaz(n) { return n == null ? 'Çağrı merkezinden' : tl(n); }
  function toplam(d) {
    var satirlar = [], t = 0;
    if (!d || !d.sefer) return { satirlar: [], toplam: 0 };
    var a = d.arama, u = d.sefer;
    var pf = +u.fiyat || +u.paketFiyat || FIYAT;
    var yetiskin = +a.yolcu.yetiskin || 0, cocuk = +a.yolcu.cocuk || 0;
    function ekle(ad, tutar) { if (tutar) { satirlar.push({ ad: ad, tutar: tutar }); t += tutar; } }

    ekle('Bilet (' + yetiskin + ' yetişkin)', pf * yetiskin);
    if (cocuk) ekle('Bilet (' + cocuk + ' çocuk)', pf * cocuk);

    var koltukTop = 0;
    (d.koltuklar || []).forEach(function (k) { koltukTop += +k.ucret || 0; });
    ekle('Koltuk seçimi', koltukTop);

    var ek = d.ekstralar || {};
    var bagajN = 0, yemekN = 0;
    (ek.bagaj || []).forEach(function (kg) { if (+kg) bagajN++; });
    (ek.yemek || []).forEach(function (y) { if (y) yemekN++; });
    if (bagajN) satirlar.push({ ad: 'Ek bagaj (' + bagajN + ' yolcu)', tutar: null });
    if (yemekN) satirlar.push({ ad: 'Yol menüsü (' + yemekN + ' porsiyon)', tutar: null });
    if (ek.sigorta) satirlar.push({ ad: 'Seyahat sigortası', tutar: null });

    return { satirlar: satirlar, toplam: t };
  }

  function pnrUret(tohumMetni) {
    var r = rng('pnr|' + (tohumMetni || Date.now()));
    var s = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = 'OZ';
    for (var i = 0; i < 4; i++) out += s.charAt(Math.floor(r() * s.length));
    return out;
  }

  /* ---------- Çizim: logo, üst bar, adım çubuğu, özet, alt not ---------- */
  var LOGO = '<img class="logo-img" src="../../img/ozkaymak_logo.png" alt="Özkaymak" width="270" height="53" decoding="async">';
  var LOGO_SVG = LOGO;

  var MENU = [
    { ad: 'Sefer ara', href: 'seferler.html' },
    { ad: 'Biletim', href: 'sorgula.html' },
    { ad: 'Otobüsüm nerede', href: 'takip.html' },
    { ad: 'Hatlar', href: '../#03-harita' },
    { ad: 'Kurumsal', href: '../kurumsal/' },
    { ad: 'İletişim', href: '../iletisim/' }
  ];

  function hedefBul(el, yedekSec, onEkle) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (el) return el;
    el = document.createElement('div');
    if (onEkle && document.body.firstChild) document.body.insertBefore(el, document.body.firstChild);
    else document.body.appendChild(el);
    return el;
  }

  /* ---------- Tema (açık/koyu): bu sayfalarda varsayılan AÇIK; tercih localStorage 'ozk-tema' ('acik'|'koyu'), ana sayfayla ortak ---------- */
  var TEMA_ANAHTAR = 'ozk-tema';
  var TEMA_GUNES = '<svg class="tema-gunes" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var TEMA_AY = '<svg class="tema-ay" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  function temaOku() { try { return localStorage.getItem(TEMA_ANAHTAR); } catch (e) { return null; } }
  function temaKur(btn) {
    if (!btn) return;
    function uygula(t) {
      var koyu = t === 'koyu', r = document.documentElement;
      if (t === 'acik' || t === 'koyu') r.setAttribute('data-tema', t); else r.removeAttribute('data-tema');
      var y = koyu ? 'Açık temaya geç' : 'Koyu temaya geç';
      btn.setAttribute('aria-label', y); btn.title = y; btn.setAttribute('aria-pressed', String(!koyu));
    }
    uygula(temaOku());
    btn.addEventListener('click', function () {
      var r = document.documentElement, yeni = r.getAttribute('data-tema') === 'koyu' ? 'acik' : 'koyu';
      try { localStorage.setItem(TEMA_ANAHTAR, yeni); } catch (e) { /* kaydedilemese de bu sayfada değişir */ }
      if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        r.classList.add('tema-geciyor'); setTimeout(function () { r.classList.remove('tema-geciyor'); }, 400);
      }
      uygula(yeni);
    });
    window.addEventListener('storage', function (e) { if (e.key === TEMA_ANAHTAR) uygula(e.newValue); });   // başka sekme
    window.addEventListener('pageshow', function (e) { if (e.persisted) uygula(temaOku()); });              // geri tuşu (bfcache)
  }

  // Türk bayrağı (2893 sayılı Kanun ek cetveli oranları); dalgalanma ortak.css'te.
  var BAYRAK = '<span class="bayrak" role="img" aria-label="Türk bayrağı"><svg viewBox="12 6 890 388" aria-hidden="true" focusable="false"><defs><path id="bkm" d="M839.3,96.4 831.6,109 836.3,130 873.2,138.2 870.4,170.1 854.6,172.2 864.5,205.2 865.1,232.6 873,236.1 862,257.1 879.3,272.1 877.9,288.1 888.8,297.3 865.9,316 862.1,299.6 827.8,300.2 792.8,293.3 776,308.1 769.3,295.4 735.5,310.2 700,308.7 656.4,329.9 632.2,334.7 605.6,331.3 583.8,320.3 549.5,336.4 529.5,335.9 513.1,324.9 507.5,344.7 513.4,360.4 500,360.5 489.1,384.7 473,355 491.5,338.1 483.7,319 452.7,341.7 426,325.6 416.1,328.4 376,365.5 335.3,372.4 315.1,363.4 299.4,341.7 267.8,326 237.6,321.1 224.5,359.3 190.9,366.7 166.5,353.3 157,329.4 141.6,325.6 98.6,335 127.8,311.6 79.7,316.8 96,298.3 77.4,293.4 78.6,256 32.3,239 64.6,229.5 54.6,212.5 69.5,199.5 49.6,179.6 64.7,161.8 24.9,167.8 28.5,140 55.4,112.6 81.6,109.4 88.5,117.5 109.3,112.8 166.8,110.8 159.2,98.3 202.7,91.6 176.3,91.3 161.1,78.3 170.5,62.9 200.7,68.4 218.5,64.7 262.8,71.8 270.7,58.4 310.4,34.5 359.3,16.7 422.5,21.1 434.2,12 447,32 461.1,39.6 480.8,33.5 503.6,62.9 511.3,55 530.7,66.4 590.3,82.1 641,70.5 673.1,81.9 731.4,54.7 737.4,46.7 779.7,51.6 797.3,43.2 823.3,66.1ZM114.5,19.5 117.6,38.9 131.5,50.7 164.9,63.3 159,77.1 124.6,72.2 91.8,77.9 75.8,99 53,109.5 28.7,133.3 31.2,117.5 59.7,100.8 25,100.3 38,79.3 36.8,62.1 50.8,54.8 36.8,34.9 46.7,22.2 80.2,12.4 92.8,23.7Z"/><clipPath id="bkc"><use href="#bkm"/></clipPath><linearGradient id="bkd" gradientUnits="userSpaceOnUse" x2="600" spreadMethod="repeat"><stop offset="0" stop-color="rgb(128,128,128)"/><stop offset="0.0625" stop-color="rgb(128,176,128)"/><stop offset="0.125" stop-color="rgb(128,218,128)"/><stop offset="0.1875" stop-color="rgb(128,245,128)"/><stop offset="0.25" stop-color="rgb(128,255,128)"/><stop offset="0.3125" stop-color="rgb(128,245,128)"/><stop offset="0.375" stop-color="rgb(128,218,128)"/><stop offset="0.4375" stop-color="rgb(128,176,128)"/><stop offset="0.5" stop-color="rgb(128,128,128)"/><stop offset="0.5625" stop-color="rgb(128,79,128)"/><stop offset="0.625" stop-color="rgb(128,37,128)"/><stop offset="0.6875" stop-color="rgb(128,10,128)"/><stop offset="0.75" stop-color="rgb(128,0,128)"/><stop offset="0.8125" stop-color="rgb(128,10,128)"/><stop offset="0.875" stop-color="rgb(128,37,128)"/><stop offset="0.9375" stop-color="rgb(128,79,128)"/><stop offset="1" stop-color="rgb(128,127,128)"/></linearGradient><linearGradient id="bks" gradientUnits="userSpaceOnUse" x2="600" spreadMethod="repeat"><stop offset="0" stop-color="#000" stop-opacity="0.510"/><stop offset="0.0625" stop-color="#000" stop-opacity="0.471"/><stop offset="0.125" stop-color="#000" stop-opacity="0.360"/><stop offset="0.1875" stop-color="#000" stop-opacity="0.196"/><stop offset="0.25" stop-color="#000" stop-opacity="0.000"/><stop offset="0.3125" stop-color="#fff" stop-opacity="0.111"/><stop offset="0.375" stop-color="#fff" stop-opacity="0.204"/><stop offset="0.4375" stop-color="#fff" stop-opacity="0.267"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.289"/><stop offset="0.5625" stop-color="#fff" stop-opacity="0.267"/><stop offset="0.625" stop-color="#fff" stop-opacity="0.204"/><stop offset="0.6875" stop-color="#fff" stop-opacity="0.111"/><stop offset="0.75" stop-color="#fff" stop-opacity="0.000"/><stop offset="0.8125" stop-color="#000" stop-opacity="0.196"/><stop offset="0.875" stop-color="#000" stop-opacity="0.360"/><stop offset="0.9375" stop-color="#000" stop-opacity="0.471"/><stop offset="1" stop-color="#000" stop-opacity="0.510"/></linearGradient><linearGradient id="bkp"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="bkb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter><g id="bkh"><g class="bk-k"><rect x="-600" y="-60" width="1800" height="530" fill="url(#bkd)"/></g></g><filter id="bkf" filterUnits="userSpaceOnUse" x="-20" y="-60" width="960" height="520" color-interpolation-filters="sRGB"><feImage href="#bkh" x="-20" y="-60" width="960" height="520" result="h"/><feDisplacementMap in="SourceGraphic" in2="h" scale="66" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g class="bk-g"><use href="#bkm" fill="#E30A17"/><g clip-path="url(#bkc)"><g class="bk-k bk-s"><rect x="-600" y="-60" width="1800" height="530" fill="url(#bks)"/></g><use href="#bkm" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="7" filter="url(#bkb)"/><g class="bk-p"><g transform="skewX(-22)"><rect x="-330" y="-10" width="170" height="420" fill="url(#bkp)"/></g></g></g><use href="#bkm" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.3" stroke-linejoin="round"/><path fill="#fff" d="M432.6,168.4 A62.5,62.5 0 1 0 432.6,235.3 A50.0,50.0 0 1 1 432.6,168.4Z"/><path fill="#fff" d="M428.8,201.9 450.4,194.9 450.4,172.1 463.7,190.5 485.3,183.5 472.0,201.9 485.3,220.2 463.7,213.2 450.4,231.6 450.4,208.9Z"/></g></svg></span>';

  // Bayrak, DEMO rozetinin (rozet yoksa tema düğmesinin) hemen soluna 16 px boşlukla oturur; solundaki öğeyle (menü ya da logo) arasında 16 px kalacak şekilde sığan en büyük boyda (en çok 140×60, en az 60×26).
  // Sığmazsa gizlenir; JS yoksa ortak.css'teki yedek konum geçerli.
  // Dalga filtresi (feDisplacementMap + feImage öğe referansı) yalnız masaüstü Chromium'da açılır; öteki her yerde (Safari, iPhone'daki tüm tarayıcılar, Firefox, userAgentData olmayan) bayrak filtresiz, yalnız CSS ile hafifçe salınır ve ışık-gölge yürür.
  function bayrakFiltre(bk) {
    var u = navigator.userAgentData;
    var krom = !!(u && u.mobile === false && Array.isArray(u.brands) && u.brands.some(function (b) { return b.brand === 'Chromium'; }));
    var g = bk.querySelector('.bk-g');
    if (g && krom) g.setAttribute('filter', 'url(#bkf)');
  }
  // Sekme gizliyken ya da bayrak görünür alanın dışındayken animasyon durur (CSS: .bk-dur).
  function bayrakDurdur(bk) {
    var gorunur = true;
    function guncelle() { bk.classList.toggle('bk-dur', document.hidden || !gorunur); }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { gorunur = l[l.length - 1].isIntersecting; guncelle(); }).observe(bk);
    document.addEventListener('visibilitychange', guncelle);
    guncelle();
  }
  function bayrakYerles(ust) {
    var bk = ust.querySelector('.bayrak'), ic = ust.querySelector('.ust-ic');
    if (!bk || !ic) return;
    bayrakFiltre(bk);
    bayrakDurdur(bk);
    function yerles() {
      ['left', 'right', 'width', 'height', 'marginTop', 'display'].forEach(function (k) { bk.style[k] = ''; });
      var BOS = 16, EN = 230, MIN = 60, ORAN = 2.32;
      var demo = ust.querySelector('.ust-demo'), tema = ust.querySelector('.tema-dugme');
      var dr = demo && demo.getBoundingClientRect();
      var sag = dr && dr.width ? dr.left - BOS : tema.getBoundingClientRect().left - 12;
      var son = ust.querySelectorAll('.menu a'); son = son[son.length - 1];
      var mr = son && son.getBoundingClientRect();
      var sol = (mr && mr.width ? mr.right : ust.querySelector('.logo').getBoundingClientRect().right) + BOS;
      var w = Math.min(EN, Math.floor(sag - sol));
      if (w < MIN) { bk.style.display = 'none'; return; }
      var hMax = Math.max(26, Math.floor(ust.getBoundingClientRect().height - 8)), h = Math.min(Math.round(w / ORAN), hMax); w = Math.round(h * ORAN); var kap = ic.getBoundingClientRect().left;
      bk.style.display = 'block'; bk.style.right = 'auto';
      bk.style.left = (sag - w - kap) + 'px'; bk.style.width = w + 'px'; bk.style.height = h + 'px'; bk.style.marginTop = (-h / 2) + 'px';
    }
    yerles();
    window.addEventListener('resize', yerles);
    window.addEventListener('load', yerles);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(yerles);
  }

  function ustBar(hedefEl) {
    var el = hedefBul(hedefEl, null, true);
    var sayfa = (location.pathname.split('/').pop() || 'seferler.html');
    if (['koltuk.html', 'yolcu.html', 'odeme.html'].indexOf(sayfa) >= 0) sayfa = 'seferler.html';
    if (sayfa === 'bilet.html') sayfa = 'sorgula.html';
    el.classList.add('ust');
    el.innerHTML =
      '<div class="ust-ic">' +
      '<a class="logo" href="../" target="_top" aria-label="Özkaymak ana sayfa">' + LOGO + '</a>' +
      '<nav class="menu" id="ozk-menu" aria-label="Ana menü">' +
      MENU.map(function (m) {
        return '<a href="' + m.href + '"' + (m.href === sayfa ? ' aria-current="page"' : '') + '>' + esc(m.ad) + '</a>';
      }).join('') + '</nav>' +
      '<span class="ust-demo">Demo</span>' +
      BAYRAK +
      '<button class="tema-dugme" type="button" data-tema-dugme aria-label="Koyu temaya geç" aria-pressed="true" title="Koyu temaya geç">' + TEMA_GUNES + TEMA_AY + '</button>' +
      '<button class="menu-dugme" type="button" aria-label="Menüyü aç" aria-expanded="false" aria-controls="ozk-menu"><span></span><span></span><span></span></button>' +
      '</div>';
    var dugme = el.querySelector('.menu-dugme');
    bayrakYerles(el);
    temaKur(el.querySelector('.tema-dugme'));
    dugme.addEventListener('click', function () {
      var ac = !el.classList.contains('menu-acik');
      el.classList.toggle('menu-acik', ac);
      dugme.setAttribute('aria-expanded', ac ? 'true' : 'false');
    });
    return el;
  }

  var ADIMLAR = [
    { ad: 'Sefer', href: 'seferler.html' },
    { ad: 'Koltuk', href: 'koltuk.html' },
    { ad: 'Yolcu', href: 'yolcu.html' },
    { ad: 'Ödeme', href: 'odeme.html' },
    { ad: 'Bilet', href: 'bilet.html' }
  ];
  function adimlar(hedefEl, aktif) {
    var el = hedefBul(hedefEl, null, false);
    aktif = Math.max(1, Math.min(5, +aktif || 1));
    el.classList.add('adimlar');
    el.setAttribute('aria-label', 'Rezervasyon adımları');
    el.innerHTML = '<ol class="adimlar-liste">' + ADIMLAR.map(function (a, i) {
      var n = i + 1;
      var durum = n < aktif ? 'bitti' : n === aktif ? 'aktif' : 'bekler';
      var icerik = '<span class="adim-no">' + (n < aktif ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : n) + '</span><span class="adim-ad">' + a.ad + '</span>';
      var link = (n < aktif && aktif < 5) ? '<a href="' + a.href + '">' + icerik + '</a>' : '<span' + (n === aktif ? ' aria-current="step"' : '') + '>' + icerik + '</span>';
      return '<li class="adim adim-' + durum + '">' + link + '</li>';
    }).join('') + '</ol>';
    return el;
  }

  var TUR_YAZI = { yetiskin: 'Yetişkin', cocuk: 'Çocuk', bebek: 'Bebek' };
  var ozetler = [];
  function ozetHtml(d) {
    var h = '', t = toplam(d);
    var u = d.sefer;
    h += '<button class="ozet-bas" type="button" aria-expanded="false"><span class="ozet-bas-yazi"><small>Toplam</small><strong>' + tl(t.toplam) + '</strong></span>' +
      '<span class="ozet-bas-detay">Özeti gör <i class="ozet-ok" aria-hidden="true"></i></span></button>';
    h += '<div class="ozet-govde"><h3 class="ozet-baslik">Yolculuk özeti</h3>';
    if (u) {
      h += '<section class="ozet-bolum"><div class="ozet-et">Sefer</div>' +
        '<div class="ozet-rota">' + esc(u.nereden) + ' <span class="ok">&rarr;</span> ' + esc(u.nereye) + '</div>' +
        '<div class="ozet-alt">' + esc(u.no) + ' &middot; ' + esc(tarihYaz(u.tarih)) + '<br>' + esc(u.kalkis) + ' &ndash; ' + esc(u.varis) + (u.ertesiGun > 0 ? ' (+1)' : '') + ' &middot; ' + esc(sureYaz(u.sure)) + '</div>' +
        '<span class="rozet">Tek yön</span></section>';
    } else {
      h += '<section class="ozet-bolum"><div class="ozet-et">Sefer</div><div class="ozet-bos">Henüz sefer seçilmedi.</div></section>';
    }
    var ad = function (i) { var y = d.yolcular[i]; return y && (y.ad || y.soyad) ? (y.ad + ' ' + y.soyad).trim() : 'Yolcu ' + (i + 1); };
    h += '<section class="ozet-bolum"><div class="ozet-et">Koltuk</div>';
    if (d.koltuklar.length) {
      h += '<ul class="ozet-liste">' + d.koltuklar.map(function (k) {
        return '<li><span>' + esc(ad(k.yolcu)) + '</span><b>' + esc(k.koltuk) + '</b></li>';
      }).join('') + '</ul>';
    } else h += '<div class="ozet-bos">Koltuk seçilmedi.</div>';
    h += '</section>';
    h += '<section class="ozet-bolum"><div class="ozet-et">Yolcular</div>';
    if (d.yolcular.length) {
      h += '<ul class="ozet-liste">' + d.yolcular.map(function (y, i) {
        return '<li><span>' + esc(ad(i)) + '</span><small>' + esc(TUR_YAZI[y.tur] || y.tur || '') + '</small></li>';
      }).join('') + '</ul>';
    } else h += '<div class="ozet-bos">Bilgiler sonraki adımda.</div>';
    h += '</section>';
    var ek = d.ekstralar || {}, ekSatir = [];
    (ek.bagaj || []).forEach(function (kg, i) { if (kg) ekSatir.push('Ek bagaj (' + esc(ad(i)) + ')'); });
    (ek.yemek || []).forEach(function (y, i) {
      if (y) { var ym = YEMEKLER.filter(function (m) { return m.id === y; })[0]; ekSatir.push(esc(ym ? ym.ad : y) + ' (' + esc(ad(i)) + ')'); }
    });
    if (ek.sigorta) ekSatir.push('Seyahat sigortası');
    if (ekSatir.length) h += '<section class="ozet-bolum"><div class="ozet-et">Ekstralar</div><ul class="ozet-liste ozet-liste-sade">' + ekSatir.map(function (s) { return '<li><span>' + s + '</span></li>'; }).join('') + '</ul></section>';
    if (window.OzkEk) h += window.OzkEk.ozetHtml(d);
    h += '<section class="ozet-bolum ozet-fiyat">';
    t.satirlar.forEach(function (s) { h += '<div class="ozet-satir"><span>' + esc(s.ad) + '</span><span>' + tutarYaz(s.tutar) + '</span></div>'; });
    h += '<div class="ozet-toplam"><span>Toplam</span><strong>' + tl(t.toplam) + '</strong></div></section>';
    h += '</div>';
    return h;
  }
  function ozetCiz(el) {
    el.innerHTML = ozetHtml(al());
    var bas = el.querySelector('.ozet-bas');
    bas.addEventListener('click', function () {
      var ac = !el.classList.contains('acik');
      el.classList.toggle('acik', ac);
      bas.setAttribute('aria-expanded', ac ? 'true' : 'false');
    });
    if (el.classList.contains('acik')) bas.setAttribute('aria-expanded', 'true');
  }
  function ozet(hedefEl) {
    var el = hedefBul(hedefEl, null, false);
    el.classList.add('ozet');
    document.body.classList.add('ozetli');
    if (ozetler.indexOf(el) < 0) ozetler.push(el);
    ozetCiz(el);
    return el;
  }
  function ozetYenile() {
    ozetler = ozetler.filter(function (e) { return document.body.contains(e); });
    ozetler.forEach(ozetCiz);
  }
  document.addEventListener('ozkaymak:degisti', ozetYenile);

  var ALT_NOT = 'Bu bir tasarım demosudur. Seferler, saatler, fiyatlar ve doluluk örnektir; satış yapılmaz.';
  function altNot(hedefEl) {
    var el = hedefBul(hedefEl, null, false);
    el.classList.add('alt-not');
    el.innerHTML = '<div class="alt-not-ic">' + LOGO + '<p>' + esc(ALT_NOT) + '</p></div>';
    return el;
  }

  var toastZamanlayici = null;
  function bildir(mesaj, tur) {
    var t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = mesaj;
    t.className = 'toast goster' + (tur ? ' toast-' + tur : '');
    clearTimeout(toastZamanlayici);
    toastZamanlayici = setTimeout(function () { t.classList.remove('goster'); }, 3200);
  }

  function favicon() {
    try {
      if (document.querySelector('link[rel~="icon"]')) return;
      var l = document.createElement('link');
      l.rel = 'icon'; l.type = 'image/png';
      l.href = '../../img/ozkaymak_favicon.png';
      (document.head || document.documentElement).appendChild(l);
    } catch (e) { /* ikon olmasa da olur */ }
  }
  favicon();

  function baslat() {
    var u = document.querySelector('[data-ozk-ust],[data-turna-ust]');
    if (u) ustBar(u);
    var a = document.querySelector('[data-ozk-adimlar],[data-turna-adimlar]');
    if (a) adimlar(a, +(a.getAttribute('data-ozk-adimlar') || a.getAttribute('data-turna-adimlar')) || 1);
    var o = document.querySelector('[data-ozk-ozet],[data-turna-ozet]');
    if (o) ozet(o);
    /* yeni düzen istenmiş ama duzenler.js yüklenememiş: eski düzen açılır, kullanıcı ekranda bilgilendirilir */
    if (duzen.yuklenemedi) {
      var m = document.querySelector('main'), n = document.createElement('div');
      n.className = 'not-kutu'; n.id = 'duzenYuklenemedi'; n.setAttribute('role', 'status');
      n.textContent = 'Yeni koltuk düzeni yüklenemedi; eski düzen gösteriliyor.';
      if (document.body.classList.contains('koltuk-sayfa')) n.style.cssText = 'position:absolute;left:12px;right:12px;top:124px;z-index:40;color:#1b1b1b';
      if (m) m.insertBefore(n, m.firstChild); else document.body.insertBefore(n, document.body.firstChild);
    }
    if (!document.querySelector('.alt-not')) {
      var f = document.createElement('footer');
      document.body.appendChild(f);
      altNot(f);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();

  window.Ozk = {
    al: al, yaz: yaz, sifirla: sifirla, ornek: ornek,
    /* e-bilet arşivi ve sorgu */
    arsivle: arsivle, arsivBul: arsivBul, sorguIsaretle: sorguIsaretle, sorguIsaretiTemizle: sorguIsaretiTemizle, sorguBileti: sorguBileti,
    pnrTemizle: pnrTemizle, pnrGecerli: pnrGecerli, telTemizle: telTemizle, telGecerli: telGecerli, telBicim: telBicim, demoBilgi: demoBilgi,
    /* şehirler (HAVALIMANLARI / havalimani eski adlar) */
    SEHIRLER: SEHIRLER, sehir: sehir, HAVALIMANLARI: SEHIRLER, havalimani: sehir, mesafe: mesafe,
    /* paket yok: tek giriş */
    PAKETLER: PAKETLER, paket: paketBul, YEMEKLER: YEMEKLER, BAGAJ_SECENEKLERI: BAGAJ_SECENEKLERI, bagajFiyat: bagajFiyat, tutarYaz: tutarYaz,
    YEMEK_FIYAT: YEMEK_FIYAT, SIGORTA_FIYAT: SIGORTA_FIYAT, FIYAT: FIYAT, OTOBUS: OTOBUS,
    /* seferler (ucuslar / ucusSec eski adlar) */
    seferler: seferler, ucuslar: seferler, enUcuz: enUcuz, gunler: gunler, seferSec: seferSec, ucusSec: seferSec, dolu: dolu,
    kabin: kabin, kabinSema: kabinSema, koltukUcret: koltukUcret, duzen: duzen,
    toplam: toplam, tl: tl, tarihYaz: tarihYaz, sureYaz: sureYaz, tarihEkle: tarihEkle, bugunIso: bugunIso, sorgu: sorgu, esc: esc, pnrUret: pnrUret,
    ustBar: ustBar, adimlar: adimlar, ozet: ozet, altNot: altNot, bildir: bildir,
    ALT_NOT: ALT_NOT, LOGO: LOGO, LOGO_SVG: LOGO_SVG, rng: rng
  };
  window.Turna = window.Ozk;
})();
