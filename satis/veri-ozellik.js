/*
 * veri-ozellik.js - Özkaymak koltuk kartı özellik verisi (erişim tarihi: 2026-12-01)
 * KURAL: Kaynaksız değer uydurulmaz. Kaynaksız alan null + etiket '[FİRMADAN ALINACAK]'.
 * Her katalog değerinde teyit: 'firmadan teyit edilecek'. Ayrıntı tablo: OZELLIK-VERISI.md
 * KAYNAKLAR:
 *  [1] https://www.ozkaymak.com.tr/kurumsal_hizmetlerimiz.php  (2+1, 220 V, koltuk arkası TV, sınırsız internet)
 *  [2] Özkaymak Tourismo 2+1 aracında 30.11.2026 çekilen kareler (filo.html: ekran, masa, priz, ayak desteği)
 *  [3] Üçüncü taraf bilet sitesi donanım listesi (ayrıntı: iç not OZELLIK-VERISI.md)
 *  [4] Üçüncü taraf bilet sitesi firma sayfası (ayrıntı: iç not OZELLIK-VERISI.md)
 *  [5] Yolcu yorumu: ikram sefere göre değişiyor (ayrıntı: iç not OZELLIK-VERISI.md)
 *  [6] https://digitallibrary.un.org/record/648016/files/E_ECE_324_Rev.2_Add.106_Rev.2_E_ECE_TRANS_505_Rev.2_Add.106_Rev.2-EN.pdf
 *      UN Regülasyon No. 107, Annex 3 md. 7.7.8.4: koltuk boşluğu H en az 680 mm (sınıf II-III)
 *  [7] https://mercedes-benz-bus.com/en_GB/models/tourismo-rhd/comfort-and-design/comfort.html (ayarlanabilir sırtlık/ayak desteği, USB seçenek)
 *  [8] ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (ara duraklar) -> icerik/guzergahlar.json
 * Güneş: Astronomical Almanac düşük duyarlıklı formül; saat dilimi sabit UTC+3 (Türkiye).
 */
(function (global) {
  'use strict';
  var V = {
 "erisimTarihi": "2026-12-01",
 "koltuk": {
  "yatmaDerece": null,
  "etiket": "[FİRMADAN ALINACAK]",
  "yatmaNot": "Mercedes-Benz Tourismo/Travego koltukları (Travel Star Xtra, Eco, Ambassador) için yatma açısı derece olarak yayımlanmıyor; üretici sayfaları yalnız \"ayarlanabilir sırtlık\" diyor. Rakam uydurulmadı.",
  "yatmaKaynak": "https://mercedes-benz-bus.com/en_GB/models/tourismo-rhd/comfort-and-design/comfort.html ; https://www.mercedes-benz-bus.com/gb/en/models/tourismo-rhd/facts-tourismo-rhd.html",
  "sirtlikAyarlanabilir": true,
  "pitchCm": null,
  "pitchNot": "Özkaymak 2+1 araçlarında koltuk aralığı yayımlanmıyor. 3D modeldeki 84 cm yalnız TAHMİN (bilet/model/yerlesim.json), katalog değeri değil; kartta gösterilmemeli.",
  "karsilastirmaPitchCm": null,
  "karsilastirmaNot": "Sıradan 2+2 otobüs için kaynaklı tipik pitch bulunamadı.",
  "yonetmelikAltSinirCm": 68,
  "yonetmelikAciklama": "Koltuk sırtlığı önü ile öndeki koltuğun sırtlığı arası yatay boşluk (H), sınıf II ve III için en az 680 mm; sınıf I için 650 mm. Bu pitch değil boşluk ölçüsüdür; diz mesafesi karşılaştırmasında alt sınır olarak kullanılabilir.",
  "yonetmelikKaynak": "https://digitallibrary.un.org/record/648016/files/E_ECE_324_Rev.2_Add.106_Rev.2_E_ECE_TRANS_505_Rev.2_Add.106_Rev.2-EN.pdf (UN Regulation No. 107, Annex 3 md. 7.7.8.4, Annex 4 Şekil 12)",
  "yonetmelikGuven": "yüksek (resmi metin); belirli bir araca özgü değil, yalnız asgari sınır",
  "teyit": "firmadan teyit edilecek",
  "yolcuYorumu": "Şikayetvar'da bir yolcu 2+1 otobüste koltuk aralığını \"son derece dar\" bulmuş (27.02.2026, İzmir-Adana, sayı yok). Sunumda kullanılmaz."
 },
 "ikramlar": [
  {
   "ad": "Sıcak içecek",
   "simge": "sicak-icecek",
   "kaynak": "Üçüncü taraf bilet sitesi [4]",
   "guven": "düşük-orta (üçüncü taraf, genel ifade)",
   "sefereGore": "seyahat süresine göre",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "Soğuk içecek",
   "simge": "soguk-icecek",
   "kaynak": "Üçüncü taraf bilet sitesi [4]",
   "guven": "düşük-orta (üçüncü taraf, genel ifade)",
   "sefereGore": "seyahat süresine göre",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "Tatlı atıştırmalık",
   "simge": "tatli",
   "kaynak": "Üçüncü taraf bilet sitesi [4]",
   "guven": "düşük-orta (üçüncü taraf, genel ifade)",
   "sefereGore": "seyahat süresine göre",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "Tuzlu atıştırmalık",
   "simge": "tuzlu",
   "kaynak": "Üçüncü taraf bilet sitesi [4]",
   "guven": "düşük-orta (üçüncü taraf, genel ifade)",
   "sefereGore": "seyahat süresine göre",
   "teyit": "firmadan teyit edilecek"
  }
 ],
 "ikramKalemleri": null,
 "ikramKalemleriEtiket": "[FİRMADAN ALINACAK]",
 "ikramNot": "Özkaymak kendi sitesinde ikram listesi yazmıyor. Üçüncü taraf kaynakta genel ifade: seyahat süresine göre sıcak-soğuk içecek ve tatlı-tuzlu atıştırmalık. İkram sefere göre değişebiliyor. Kalem listesi ve ikram zamanı [FİRMADAN ALINACAK].",
 "ikramSefereGoreKaynak": "Yolcu yorumu [5]",
 "ozellikler": [
  {
   "ad": "220 V priz",
   "anahtar": "priz",
   "var": true,
   "kaynak": "https://www.ozkaymak.com.tr/kurumsal_hizmetlerimiz.php (\"220 VOLT\"); Özkaymak Tourismo (2+1) aracında 30.11.2026 çekilen kareler; depodaki filo.html (koltuk altında priz)",
   "guven": "yüksek",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "Koltuk arkası ekran (TV)",
   "anahtar": "ekran",
   "var": true,
   "kaynak": "https://www.ozkaymak.com.tr/kurumsal_hizmetlerimiz.php (\"KOLTUK ARKASI TV\"); Özkaymak Tourismo (2+1) aracında 30.11.2026 çekilen kareler; depodaki filo.html",
   "guven": "yüksek",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "Sınırsız internet / Wi-Fi",
   "anahtar": "wifi",
   "var": true,
   "kaynak": "https://www.ozkaymak.com.tr/kurumsal_hizmetlerimiz.php (\"SINIRSIZ İNTERNET\"); üçüncü taraf bilet siteleri [3][4]",
   "guven": "yüksek-orta",
   "not": "Donanım araca göre değişebilir; bir yolcu yorumunda Wi-Fi ve ekran yok diye geçiyor.",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "USB girişi",
   "anahtar": "usb",
   "var": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "kaynak": "Üçüncü taraf bilet sitesi donanım listesi [3]; Özkaymak sitesinde yok",
   "guven": "düşük",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "Kulaklık girişi",
   "anahtar": "kulaklik",
   "var": true,
   "kaynak": "Özkaymak Tourismo (2+1) aracında 30.11.2026 çekilen kareler; depodaki filo.html",
   "guven": "orta (çekim notu)",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "Katlanır masa ve bardak yuvası",
   "anahtar": "masa",
   "var": true,
   "kaynak": "Özkaymak Tourismo (2+1) aracında 30.11.2026 çekilen kareler; depodaki filo.html",
   "guven": "orta",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "Ayak desteği",
   "anahtar": "ayakDestegi",
   "var": true,
   "kaynak": "Özkaymak Tourismo (2+1) aracında 30.11.2026 çekilen kareler; depodaki filo.html ; üretici seçeneği: https://mercedes-benz-bus.com/en_GB/models/tourismo-rhd/comfort-and-design/comfort.html",
   "guven": "orta",
   "teyit": "firmadan teyit edilecek"
  },
  {
   "ad": "2+1 düzen: tek kişilik koltuk",
   "anahtar": "tekli",
   "var": true,
   "kaynak": "https://www.ozkaymak.com.tr/kurumsal_hizmetlerimiz.php (\"2+1\")",
   "guven": "yüksek",
   "teyit": "firmadan teyit edilecek"
  }
 ],
 "molalar": {
  "Konya-Ankara": {
   "araDuraklar": [
    "KULU"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-İstanbul": {
   "araDuraklar": [
    "AKŞEHİR",
    "ÇAY",
    "AFYON",
    "KÜTAHYA",
    "BOZHÜYÜK",
    "İNEGÖL",
    "BURSA",
    "GEBZE",
    "İST(DUDULLU)",
    "İST(ALİBEYKÖY)"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-İzmir": {
   "araDuraklar": [
    "AKŞEHİR",
    "ÇAY",
    "AFYON",
    "UŞAK",
    "KULA",
    "SALİHLİ",
    "TURGUTLU"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-Antalya": {
   "araDuraklar": [
    "SEYDİŞEHİR",
    "MANAVGAT",
    "SERİK",
    "ANTALYA-ÇALKAYA"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-Alanya": {
   "araDuraklar": [
    "SEYDİŞEHİR",
    "MANAVGAT",
    "ALANYA",
    "MAHMUTLAR"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-Mersin": {
   "araDuraklar": [
    "K.KARABEKİR",
    "KARAMAN",
    "MUT",
    "SİLİFKE",
    "SUSANOĞLU",
    "KIZKALESİ",
    "ERDEMLİ",
    "MERSİN",
    "TARSUS"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-Afyon": {
   "araDuraklar": [
    "AKŞEHİR",
    "ÇAY",
    "AFYON",
    "UŞAK",
    "KULA",
    "SALİHLİ",
    "TURGUTLU"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-Kayseri": {
   "araDuraklar": [
    "AKSARAY",
    "NEVŞEHİR",
    "GÖREME",
    "AVANOS"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-Adana": {
   "araDuraklar": [
    "K.KARABEKİR",
    "KARAMAN",
    "MUT",
    "SİLİFKE",
    "SUSANOĞLU",
    "KIZKALESİ",
    "ERDEMLİ",
    "MERSİN",
    "TARSUS"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  },
  "Konya-Kütahya": {
   "araDuraklar": [
    "AKŞEHİR",
    "ÇAY",
    "AFYON",
    "KÜTAHYA",
    "BOZHÜYÜK",
    "İNEGÖL",
    "BURSA",
    "GEBZE",
    "İST(DUDULLU)",
    "İST(ALİBEYKÖY)"
   ],
   "duraklarKaynak": "ozkaymak.com.tr/api/seferler.php, 02.12.2026 taraması (en düşük fiyatlı seferin durak dizisi)",
   "molaYeri": null,
   "molaSuresiDk": null,
   "ikramZamani": null,
   "etiket": "[FİRMADAN ALINACAK]",
   "not": "Ara duraklar yolcu alma/indirme duraklarıdır; dinlenme tesisi (mola) değildir. Mola yeri ve süresi API'de yok.",
   "teyit": "firmadan teyit edilecek"
  }
 },
 "sehirler": {
  "Afyon": [
   38.7507,
   30.5567,
   "il"
  ],
  "Burdur": [
   37.7203,
   30.2908,
   "il"
  ],
  "Bursa": [
   40.1885,
   29.061,
   "il"
  ],
  "Ceyhan": [
   37.0247,
   35.8124,
   "ilce"
  ],
  "Çay": [
   38.5892,
   31.0267,
   "ilce"
  ],
  "Bucak": [
   37.459,
   30.5964,
   "ilce"
  ],
  "Aksaray": [
   38.3687,
   34.037,
   "il"
  ],
  "Denizli": [
   37.7765,
   29.0864,
   "il"
  ],
  "Eğirdir": [
   37.8742,
   30.8514,
   "ilce"
  ],
  "Erdemli": [
   36.605,
   34.3099,
   "ilce"
  ],
  "Ereğli": [
   37.5133,
   34.0467,
   "ilce"
  ],
  "Akşehir": [
   38.3574,
   31.417,
   "ilce"
  ],
  "Gaziantep": [
   37.0662,
   37.3833,
   "il"
  ],
  "Gazipaşa": [
   36.2693,
   32.3176,
   "ilce"
  ],
  "Gebze": [
   40.8027,
   29.4307,
   "ilce"
  ],
  "Gölbaşı": [
   39.79,
   32.8,
   "ilce"
  ],
  "Alanya": [
   36.5444,
   31.9954,
   "ilce"
  ],
  "Güneyyurt": [
   37.2833,
   32.7167,
   "yaklasik"
  ],
  "Hatay": [
   36.4018,
   36.3498,
   "il"
  ],
  "Isparta": [
   37.7648,
   30.5566,
   "il"
  ],
  "İnegöl": [
   40.078,
   29.513,
   "ilce"
  ],
  "İskenderun": [
   36.5872,
   36.1735,
   "ilce"
  ],
  "İstanbul (Alibeyköy)": [
   41.078,
   28.944,
   "durak"
  ],
  "İstanbul (Dudullu)": [
   41.016,
   29.184,
   "durak"
  ],
  "İstanbul (Esenler)": [
   41.043,
   28.894,
   "durak"
  ],
  "İzmir": [
   38.4237,
   27.1428,
   "il"
  ],
  "İzmit": [
   40.7654,
   29.9408,
   "il"
  ],
  "Karabekir": [
   37.176,
   33.228,
   "yaklasik"
  ],
  "Kadınhanı": [
   38.2386,
   32.2347,
   "ilce"
  ],
  "Karaman": [
   37.1759,
   33.2287,
   "il"
  ],
  "Karapınar": [
   37.7136,
   33.5497,
   "ilce"
  ],
  "Esenler": [
   41.043,
   28.876,
   "yaklasik"
  ],
  "Kemer": [
   36.5983,
   30.5597,
   "ilce"
  ],
  "Kırıkhan": [
   36.4981,
   36.3586,
   "ilce"
  ],
  "Kızkalesi": [
   36.465,
   34.15,
   "belde"
  ],
  "Konya": [
   37.8746,
   32.4932,
   "il"
  ],
  "Konya Eski Garaj": [
   37.873,
   32.485,
   "yaklasik"
  ],
  "Konya Tren İstasyonu": [
   37.889,
   32.512,
   "yaklasik"
  ],
  "Kulu": [
   39.0897,
   33.0786,
   "ilce"
  ],
  "Kütahya": [
   39.4167,
   29.9833,
   "il"
  ],
  "Mahmutlar": [
   36.495,
   32.09,
   "belde"
  ],
  "Manavgat": [
   36.7865,
   31.4429,
   "ilce"
  ],
  "Mersin": [
   36.8,
   34.6333,
   "il"
  ],
  "Karaman Tren İstasyonu": [
   37.18,
   33.22,
   "yaklasik"
  ],
  "Anamur": [
   36.075,
   32.837,
   "ilce"
  ],
  "Mut": [
   36.643,
   33.433,
   "ilce"
  ],
  "Nazilli": [
   37.9124,
   28.3226,
   "ilce"
  ],
  "Osmaniye": [
   37.0746,
   36.2478,
   "il"
  ],
  "Salihli": [
   38.4833,
   28.15,
   "ilce"
  ],
  "Serik": [
   36.9167,
   31.1,
   "ilce"
  ],
  "Ankara": [
   39.9334,
   32.8597,
   "il"
  ],
  "Sertavul": [
   36.57,
   33.0,
   "yaklasik"
  ],
  "Seydişehir": [
   37.4189,
   31.8458,
   "ilce"
  ],
  "Silifke": [
   36.378,
   33.934,
   "ilce"
  ],
  "Antalya": [
   36.8969,
   30.7133,
   "il"
  ],
  "Antalya (Çalkaya)": [
   36.886,
   30.706,
   "yaklasik"
  ],
  "Susanoğlu": [
   36.44,
   34.09,
   "belde"
  ],
  "İ.Karaağaç": [
   38.28,
   31.9167,
   "yaklasik"
  ],
  "Çiftlikköy (Mersin)": [
   36.78,
   34.56,
   "yaklasik"
  ],
  "Tarsus": [
   36.9177,
   34.892,
   "ilce"
  ],
  "Taşucu": [
   36.3203,
   33.8858,
   "belde"
  ],
  "Tekeli": [
   37.1,
   32.5,
   "yaklasik"
  ],
  "Turgutlu": [
   38.4978,
   27.7003,
   "ilce"
  ],
  "Uşak": [
   38.6823,
   29.4082,
   "il"
  ],
  "Kahramanmaraş": [
   37.5858,
   36.9371,
   "il"
  ],
  "Dörtyol": [
   36.84,
   36.22,
   "ilce"
  ],
  "Avsallar": [
   36.61,
   31.76,
   "belde"
  ],
  "Aydın": [
   37.8444,
   27.8458,
   "il"
  ],
  "Aydıncık": [
   36.145,
   33.322,
   "ilce"
  ],
  "Kepez Belediye Kavşağı": [
   36.92,
   30.7,
   "yaklasik"
  ],
  "Buhanettin Onat Cd. (Antalya)": [
   36.89,
   30.69,
   "yaklasik"
  ],
  "Laura (Antalya)": [
   36.89,
   30.68,
   "yaklasik"
  ],
  "Nevşehir": [
   38.6244,
   34.7236,
   "il"
  ],
  "Kayseri": [
   38.7312,
   35.4787,
   "il"
  ],
  "Avanos": [
   38.7158,
   34.8458,
   "ilce"
  ],
  "Göreme": [
   38.6431,
   34.8289,
   "belde"
  ],
  "Ortaköy": [
   38.74,
   34.04,
   "ilce"
  ],
  "Büyükeceli": [
   36.09,
   33.08,
   "yaklasik"
  ],
  "Kırşehir": [
   39.1425,
   34.1709,
   "il"
  ],
  "Yerköy": [
   39.6361,
   34.4694,
   "ilce"
  ],
  "Yozgat": [
   39.8181,
   34.8147,
   "il"
  ],
  "Durağan": [
   41.41,
   35.05,
   "ilce"
  ],
  "Sorgun": [
   39.81,
   35.19,
   "ilce"
  ],
  "Samsun": [
   41.2867,
   36.33,
   "il"
  ],
  "Kavak": [
   41.08,
   36.04,
   "ilce"
  ],
  "Havza": [
   40.97,
   35.67,
   "ilce"
  ],
  "Merzifon": [
   40.8733,
   35.4633,
   "ilce"
  ],
  "Çorum": [
   40.5489,
   34.9533,
   "il"
  ],
  "Kırıkkale": [
   39.8468,
   33.5153,
   "il"
  ],
  "Bafra": [
   41.5667,
   35.9,
   "ilce"
  ],
  "Adana": [
   37.0,
   35.3213,
   "il"
  ],
  "Beyşehir": [
   37.6781,
   31.7256,
   "ilce"
  ],
  "Adapazarı": [
   40.78,
   30.4,
   "il"
  ],
  "Bozüyük": [
   39.9078,
   30.0397,
   "ilce"
  ],
  "Bozyazı": [
   36.101,
   32.974,
   "ilce"
  ],
  "Niğde": [
   37.9667,
   34.6833,
   "il"
  ],
  "Bor": [
   37.89,
   34.56,
   "ilce"
  ],
  "Kula": [
   38.547,
   28.65,
   "ilce"
  ],
  "Mengen": [
   40.93,
   32.1,
   "ilce"
  ],
  "Devrek": [
   41.22,
   31.95,
   "ilce"
  ],
  "Zonguldak": [
   41.4564,
   31.7987,
   "il"
  ],
  "Çaycuma": [
   41.425,
   32.075,
   "ilce"
  ],
  "İstanbul": [
   41.043,
   28.894,
   "durak"
  ]
 }
};

  var RAD = Math.PI / 180;

  function ad(s) {
    return String(s).toLowerCase().replace(/İ/g, 'i').replace(/ı/g, 'i').replace(/ş/g, 's')
      .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]/g, '');
  }
  var DIZIN = {};
  Object.keys(V.sehirler).forEach(function (k) { DIZIN[ad(k)] = V.sehirler[k]; });

  function nokta(x) {
    if (x && typeof x === 'object' && typeof x.lat === 'number') return [x.lat, x.lon];
    var p = DIZIN[ad(x)];
    return p ? [p[0], p[1]] : null;
  }

  // Güneşin konumu: {az: kuzeyden saat yönünde derece, alt: yükseklik derece}
  function gunesKonumu(utcMs, lat, lon) {
    var n = utcMs / 86400000 + 2440587.5 - 2451545.0;
    var L = (280.460 + 0.9856474 * n) % 360;
    var g = (357.528 + 0.9856003 * n) * RAD;
    var lam = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * RAD;
    var eps = (23.439 - 0.0000004 * n) * RAD;
    var ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam));
    var dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    var gmst = (280.46061837 + 360.98564736629 * n) % 360;
    var ha = (gmst + lon) * RAD - ra;
    var f = lat * RAD;
    var alt = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(ha));
    var az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(f) - Math.tan(dec) * Math.cos(f)) / RAD + 180;
    return { az: (az % 360 + 360) % 360, alt: alt / RAD };
  }

  function yon(a, b) { // başlangıç yönü (kuzeyden, derece)
    var f1 = a[0] * RAD, f2 = b[0] * RAD, dl = (b[1] - a[1]) * RAD;
    var y = Math.sin(dl) * Math.cos(f2);
    var x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    return (Math.atan2(y, x) / RAD + 360) % 360;
  }
  function km(a, b) {
    var f1 = a[0] * RAD, f2 = b[0] * RAD, df = f2 - f1, dl = (b[1] - a[1]) * RAD;
    var h = Math.sin(df / 2) * Math.sin(df / 2) + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  /*
   * gunesTarafi(nereden, nereye, 'YYYY-MM-DD', 'HH:MM' [, sureDk])
   * nereden/nereye: şehir adı (V.sehirler) ya da {lat,lon}. Saat Türkiye saati (UTC+3).
   * sureDk verilmezse yaklaşık süre = kuş uçuşu km / 70 km/s (TAHMİN; sefer süresi bilinince verin).
   * Tekli koltuklar sürüş yönüne göre SOL, ikili koltuklar SAĞ taraftadır.
   * Dönüş: {gunesteki:'tekli'|'ikili'|null, oneri, aciklama, ayrinti:{...}}
   */
  function gunesTarafi(nereden, nereye, isoTarih, saat, sureDk) {
    var a = nokta(nereden), b = nokta(nereye);
    if (!a || !b) return { gunesteki: null, oneri: null, aciklama: 'Şehir koordinatı bulunamadı.', ayrinti: null };
    var t = String(isoTarih).split('-'), s = String(saat).split(':');
    var baslaMs = Date.UTC(+t[0], +t[1] - 1, +t[2], +s[0] - 3, +s[1] || 0);
    var mesafe = km(a, b);
    var sure = typeof sureDk === 'number' && sureDk > 0 ? sureDk : Math.max(15, Math.round(mesafe / 70 * 60));
    var N = 48, sol = 0, sag = 0, gunduz = 0;
    for (var i = 0; i < N; i++) {
      var u = (i + 0.5) / N;
      var lat = a[0] + (b[0] - a[0]) * u, lon = a[1] + (b[1] - a[1]) * u;
      var yy = yon([lat, lon], b);
      var g = gunesKonumu(baslaMs + sure * 60000 * u, lat, lon);
      if (g.alt < 3) continue; // ufuk altı / çok alçak: güneş yok sayılır
      gunduz++;
      var goreli = ((g.az - yy + 540) % 360) - 180; // + : güneş sağda, - : solda
      var aci = Math.abs(goreli);
      if (aci < 20 || aci > 160) continue; // tam önde ya da arkada: iki taraf da etkilenir
      if (goreli > 0) sag++; else sol++;
    }
    var ilk = gunesKonumu(baslaMs, a[0], a[1]);
    var ayrinti = { mesafeKm: Math.round(mesafe), sureDk: sure, sureTahmin: !(typeof sureDk === 'number'),
      gunduzOrnekOrani: Math.round(100 * gunduz / N) / 100, solPay: sol / N, sagPay: sag / N,
      kalkistaGunesAzimut: Math.round(ilk.az), kalkistaGunesYukseklik: Math.round(ilk.alt * 10) / 10,
      hatYonu: Math.round(yon(a, b)) };
    var toplam = sol + sag, gunesteki = null, oneri = null, aciklama;
    if (gunduz === 0) {
      aciklama = 'Bu saatlerde güneş ufkun altında; hiçbir taraf güneşte değil.';
    } else if (toplam === 0 || Math.abs(sol - sag) < 0.15 * toplam) {
      aciklama = 'Güneş yolculuk boyunca belirgin biçimde tek tarafa vurmuyor (önden/arkadan ya da iki yanı dengeli).';
    } else if (sol > sag) {
      gunesteki = 'tekli'; oneri = 'ikili';
      aciklama = 'Güneş çoğunlukla sol tarafa vurur (tekli koltuklar). Gölgede kalmak için ikili taraf (sağ) önerilir.';
    } else {
      gunesteki = 'ikili'; oneri = 'tekli';
      aciklama = 'Güneş çoğunlukla sağ tarafa vurur (ikili koltuklar). Gölgede kalmak için tekli taraf (sol) önerilir.';
    }
    return { gunesteki: gunesteki, oneri: oneri, aciklama: aciklama, ayrinti: ayrinti };
  }

  V.gunesTarafi = gunesTarafi;
  V.gunesKonumu = gunesKonumu; // test için: gunesKonumu(utcMs, lat, lon)
  global.OzkOzellik = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
