// Varyasyon 3: hat ağı (2D). Şehre dokununca o şehirden çıkan seferler, sefer sayısı ve listelenen fiyat.
// Veri: ../veri/harita.json, Özkaymak sefer arama servisi, 02.12.2026 tek gün. Fiyat «listelenen fiyat» olarak gösterilir.
import { svgEl, egriYol, sehirBul, esc, sade } from '../../js/ortak.js';

const TARIH = '02.12.2026';
const ANA = ['Konya', 'İstanbul (Esenler)', 'Ankara', 'İzmir', 'Antalya', 'Adana', 'Mersin', 'Bursa', 'Kayseri', 'Alanya', 'Samsun', 'Gaziantep', 'Isparta', 'Aksaray', 'Kütahya', 'Afyon', 'Karaman', 'Zonguldak'];
// sıkışık güneyde adlar çakışmasın diye yön ve kayma (svg birimi)
const KONUM = { Mersin: [-8, 18, 'end'], Karaman: [-9, -7, 'end'], Adana: [9, -9], Alanya: [-8, 17, 'end'], Antalya: [-9, -8, 'end'], Isparta: [-9, -7, 'end'], 'Kütahya': [-9, -6, 'end'], Afyon: [9, 14], Aksaray: [9, 15], Kayseri: [9, -8], Bursa: [9, 13], 'İstanbul (Esenler)': [-8, -8, 'end'], Konya: [-9, -9, 'end'], Gaziantep: [9, 5] };
const tl = (n) => Number(n).toLocaleString('tr-TR');
const gizliDurak = (ad) => /\(|Tren|Garaj|Kavşağı|Laura/.test(ad) && ad !== 'İstanbul (Esenler)' || ad === 'Esenler' || ad === 'İstanbul';

export function agKur({ svg, sekmeler, panel, H, bilet }) {
  svg.setAttribute('viewBox', `-12 -12 ${H.w + 24} ${H.h + 24}`);
  const defs = svgEl('defs');
  defs.innerHTML = `
    <pattern id="ag-desen" width="6.5" height="6.5" patternUnits="userSpaceOnUse"><circle cx="3.25" cy="3.25" r="1.15" fill="rgba(127,156,255,.42)"/></pattern>
    <linearGradient id="ag-renk" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8fa8ff"/></linearGradient>
    <filter id="ag-isik" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  svg.appendChild(defs);
  const kara = svgEl('g', { class: 'ag-kara' });
  for (const d of H.yol) { kara.appendChild(svgEl('path', { d, class: 'ag-ulke' })); }
  const izK = svgEl('g', { class: 'ag-izler' }), hatK = svgEl('g', { class: 'ag-hatlar', filter: 'url(#ag-isik)' }), noktaK = svgEl('g'), adK = svgEl('g', { class: 'ag-adlar' });
  svg.append(kara, izK, hatK, noktaK, adK);

  const nk = (ad) => sehirBul(H, ad);
  // bir güzergâhın kalkıştan varışa kadarki parçası
  function parca(g, k, v) {
    const l = g.map(nk).filter(Boolean);
    let a = l.findIndex((x) => x.ad === k), b = l.findIndex((x, i) => i > a && x.ad === v);
    if (a < 0) a = 0; if (b < 0) b = l.length - 1;
    return l.slice(a, b + 1);
  }
  // silik iz: tüm benzersiz güzergâhlar
  const iz = new Set();
  for (const l of Object.values(H.hat)) for (const h of l) {
    const key = h.g.join('>'); if (iz.has(key)) continue; iz.add(key);
    const p = h.g.map(nk).filter(Boolean); if (p.length > 1) izK.appendChild(svgEl('path', { d: egriYol(p), class: 'ag-iz' }));
  }
  // şehirler
  const noktalar = {};
  for (const [ad, s] of Object.entries(H.sehir)) {
    if (gizliDurak(ad)) continue;
    const kalkis = !!H.hat[ad];
    const g = svgEl('g', { class: 'ag-nokta' + (kalkis ? ' kalkis' : ''), transform: `translate(${s.x} ${s.y})`, tabindex: '0', role: 'button', 'aria-label': `${sade(ad)}: seferleri göster` });
    g.append(svgEl('circle', { r: kalkis ? 9 : 7, class: 'ag-dokun' }), svgEl('circle', { r: kalkis ? 3.6 : 2.1, class: 'ag-ic' }));
    const t = svgEl('title'); t.textContent = sade(ad); g.appendChild(t);
    g.addEventListener('click', () => sec(ad));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sec(ad); } });
    noktaK.appendChild(g); noktalar[ad] = g;
  }
  for (const ad of ANA) {
    const s = H.sehir[ad]; if (!s) continue;
    const [dx, dy, yon] = KONUM[ad] || [9, -8];
    const t = svgEl('text', { x: s.x + dx, y: s.y + dy, class: 'ag-ad', 'data-ad': ad, 'text-anchor': yon || 'start' }); t.textContent = sade(ad); adK.appendChild(t);
  }

  // kalkış sekmeleri
  const kalkislar = Object.keys(H.hat).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : H.hat[b].length - H.hat[a].length));
  sekmeler.innerHTML = kalkislar.map((k) => `<button type="button" role="tab" data-k="${esc(k)}" aria-selected="false">${esc(sade(k))}${k.includes('(') ? `<small>${esc(k.match(/\((.*)\)/)[1])}</small>` : ''}</button>`).join('');
  sekmeler.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sec(b.dataset.k); });

  let cizgiler = [];
  function temizle() {
    hatK.innerHTML = ''; cizgiler = [];
    for (const n of Object.values(noktalar)) n.classList.remove('var', 'secili', 'merkez');
    for (const t of adK.children) t.classList.remove('var');
  }
  function ciz(k, liste, ters) {
    const gorulen = new Map();
    liste.forEach((h, i) => {
      const p = ters ? parca(h.g, h.k, k) : parca(h.g, k, h.v);
      if (p.length < 2) return;
      const key = p.map((x) => x.ad).join('>');
      let yol = gorulen.get(key);
      if (!yol) {
        yol = svgEl('path', { d: egriYol(p), class: 'ag-hat' });
        yol.style.animationDelay = `${-(i % 6) * 0.3}s`;
        hatK.appendChild(yol); gorulen.set(key, yol);
        const L = yol.getTotalLength();
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) yol.animate([{ strokeDashoffset: L, strokeDasharray: `${L} ${L}` }, { strokeDashoffset: 0, strokeDasharray: `${L} ${L}` }], { duration: 1100, delay: i * 25, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
      }
      cizgiler.push({ v: ters ? h.k : h.v, yol });
      const hv = ters ? h.k : h.v; const hedef = noktalar[hv] || noktalar[Object.keys(noktalar).find((n) => sade(n) === hv)]; hedef && hedef.classList.add('var');
    });
    noktalar[k]?.classList.add('merkez');
    for (const t of adK.children) t.classList.toggle('var', t.dataset.ad === k || cizgiler.some((c) => sade(c.v) === sade(t.dataset.ad)));
  }
  function sec(k) {
    for (const b of sekmeler.children) b.setAttribute('aria-selected', String(b.dataset.k === k));
    const aktif = sekmeler.querySelector(`[data-k="${CSS.escape(k)}"]`);
    if (aktif) sekmeler.scrollTo({ left: aktif.offsetLeft - (sekmeler.clientWidth - aktif.offsetWidth) / 2, behavior: 'smooth' });
    temizle();
    const l = (H.hat[k] || []).slice().sort((a, b) => b.s - a.s || a.v.localeCompare(b.v, 'tr'));
    if (l.length) {
      ciz(k, l, false);
      panel.innerHTML = `
        <p class="etiket">Kalkış</p>
        <h3>${esc(sade(k))}${k.includes('(') ? ` <small>${esc(k.match(/\((.*)\)/)[1])}</small>` : ''}</h3>
        <p class="ap-ozet"><b>${l.length} varış noktası.</b> ${TARIH} tarihli seferler; aynı otobüs yol üstündeki her durak için ayrıca sayılır.</p>
        <ul class="ap-liste">${l.map((h, i) => satir(k, h.v, h, i)).join('')}</ul>
        ${l.length > 7 ? `<button type="button" class="ap-tumu">Tüm varışlar (${l.length})</button>` : ''}`;
    } else {
      // kalkış olmayan durak: buraya sefer düzenleyen kalkışlar
      const gelen = [];
      for (const [kk, ll] of Object.entries(H.hat)) for (const h of ll) if (h.v === sade(k) || h.v === k) gelen.push({ ...h, k: kk });
      gelen.sort((a, b) => b.s - a.s);
      ciz(k, gelen, true);
      panel.innerHTML = `
        <p class="etiket">Varış</p>
        <h3>${esc(sade(k))}</h3>
        <p class="ap-ozet">${gelen.length ? `<b>${gelen.length} kalkış noktasından</b> sefer var (${TARIH}).` : 'Bu durak, başka şehirlere giden güzergâhların üzerinde.'}</p>
        <ul class="ap-liste">${gelen.map((h, i) => satir(h.k, k, h, i, true)).join('')}</ul>
        ${gelen.length > 7 ? `<button type="button" class="ap-tumu">Tümü (${gelen.length})</button>` : ''}`;
    }
    panel.querySelector('.ap-tumu')?.addEventListener('click', (e) => { panel.querySelector('.ap-liste').classList.add('acik'); e.target.remove(); });
    panel.querySelectorAll('.ap-satir').forEach((b) => b.addEventListener('click', () => vurgula(b)));
    panel.scrollTop = 0;
  }
  function satir(k, v, h, i, ters) {
    const ad = ters ? k : v;
    return `<li class="${i >= 7 ? 'fazla' : ''}"><button type="button" class="ap-satir" data-v="${esc(ad)}" data-k="${esc(k)}" data-hedef="${esc(v)}" aria-expanded="false">
      <span class="ap-ad">${esc(sade(ad))}</span><span class="ap-sefer">${h.s} sefer</span><span class="ap-fiyat">${tl(h.f)} TL</span></button>
      <div class="ap-detay" hidden><p>Güzergâh: ${h.g.map((x) => esc(x.replace(/^İst\((.*)\)$/, 'İstanbul $1'))).join(' · ')}</p>
      <p class="ap-not">Listelenen fiyat, ${TARIH}.</p>
      <a class="ok-bag" href="${bilet(k, v)}">Bu hatta bilet ara</a></div></li>`;
  }
  function vurgula(b) {
    const ac = b.getAttribute('aria-expanded') !== 'true';
    panel.querySelectorAll('.ap-satir').forEach((x) => { x.setAttribute('aria-expanded', 'false'); x.nextElementSibling.hidden = true; x.parentElement.classList.remove('secili'); });
    for (const c of cizgiler) c.yol.classList.remove('vurgu', 'soluk');
    if (!ac) return;
    b.setAttribute('aria-expanded', 'true'); b.nextElementSibling.hidden = false; b.parentElement.classList.add('secili');
    const v = b.dataset.v;
    for (const c of cizgiler) { c.yol.classList.toggle('vurgu', c.v === v); c.yol.classList.toggle('soluk', c.v !== v); }
  }
  sec('Konya');
  return { sec };
}
