// Filo kartları.
// Model adları: ozkaymak.com.tr ana sayfası (Neoplan Tourliner, Neoplan Cityliner, Mercedes-Benz Travego, Mercedes-Benz Tourismo; 01.12.2026)
// ve ozkaymak.com.tr afiş görseli (MAN Lion's Coach, Özkaymak boyalı araç fotoğrafı).
// 2+1 düzen ve araç içi donanım: ozkaymak.com.tr Hizmetlerimiz (genel bilgi, model bazında değil).
// Fotoğrafı olmayan modelde fotoğraf uydurulmaz: çizim + «firmadan alınacak».
const DONANIM = ['Koltuk arkası ekran', '220 V priz', 'Sınırsız internet'];
const MODELLER = [
  { marka: 'Neoplan', ad: 'Tourliner', foto: 'img/filo-tourliner.jpg', alt: 'Özkaymak Neoplan Tourliner, Konya Türk Yıldızları Parkı önünde', kaynak: 'Fotoğraf ve model: ozkaymak.com.tr' },
  { marka: 'Mercedes-Benz', ad: 'Tourismo', foto: 'img/filo-tourismo.jpg', alt: 'Özkaymak Mercedes-Benz Tourismo, önden çapraz görünüm', kaynak: 'Model: ozkaymak.com.tr · Fotoğraf: 30.11.2026 araç çekimi', kabin: true },
  { marka: 'MAN', ad: "Lion's Coach", foto: 'img/filo-man.jpg', alt: "Özkaymak afişinde yer alan MAN Lion's Coach", not: 'Özkaymak afişinde yer alan araç' },
];

function yerlesimSvg() {
  // 2+1 şeması (üstten): bir yanda tekli, öbür yanda ikili; gösterim amaçlı
  let s = '<svg viewBox="0 0 120 70" aria-hidden="true"><rect x="1" y="1" width="118" height="68" rx="10" fill="none" stroke="rgba(255,255,255,.25)"/>';
  s += '<path d="M8 6 h10 v8 h-10z" fill="rgba(255,255,255,.18)"/>';
  for (let i = 0; i < 8; i++) {
    const x = 26 + i * 11.4;
    s += `<rect x="${x}" y="8" width="8" height="12" rx="2" fill="#7f9cff"/>`;
    s += `<rect x="${x}" y="38" width="8" height="12" rx="2" fill="#7f9cff"/><rect x="${x}" y="52" width="8" height="12" rx="2" fill="#7f9cff"/>`;
  }
  return s + '</svg>';
}

// Fotoğrafı olmayan model için yandan otobüs çizgisi (genel siluet, modele özgü değil)
const SILUET = `<svg viewBox="0 0 400 130" aria-hidden="true" class="siluet">
  <path d="M14 104 V40 Q14 22 34 20 H340 Q372 20 382 52 L390 92 Q392 104 380 104 Z" fill="none" stroke="rgba(160,182,255,.45)" stroke-width="2"/>
  <path d="M40 36 H330 Q350 36 356 56 H40 Z" fill="rgba(127,156,255,.10)" stroke="rgba(160,182,255,.3)"/>
  <circle cx="90" cy="104" r="17" fill="#0a0f20" stroke="rgba(160,182,255,.55)" stroke-width="2"/>
  <circle cx="318" cy="104" r="17" fill="#0a0f20" stroke="rgba(160,182,255,.55)" stroke-width="2"/>
</svg>`;

export function filoKur(kap) {
  kap.innerHTML = MODELLER.map((m) => `
    <article class="kart gorun">
      <div class="kart-gorsel">
        ${m.foto ? `<img src="${m.foto}" alt="${m.alt}" loading="lazy" decoding="async">`
                 : `<div class="yok">${SILUET}<strong>${m.ad}</strong><span>Görsel yakında</span></div>`}
      </div>
      <div class="kart-bilgi">
        <span class="marka">${m.marka}${m.not ? ' · ' + m.not : ''}</span>
        <h3>${m.ad}</h3>
        <div class="yerlesim">${yerlesimSvg()}<p><b>2+1</b>Her sırada bir tekli, bir ikili koltuk.</p></div>
        <p class="oz-bas">Yolculukta</p>
        <ul class="oz-liste">
          ${DONANIM.map((o) => `<li>${o}</li>`).join('')}
        </ul>
        ${m.kabin ? '<a class="kabin-git" href="#icerde">Bu aracın kabinini 3D gez →</a>' : ''}
      </div>
    </article>`).join('') + `
    <p class="diger-modeller gorun">Filoda ayrıca <b>Mercedes-Benz Travego</b> ve <b>Neoplan Cityliner</b> araçlar yer alıyor.</p>`;
}
