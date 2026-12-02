// Hat haritası: Türkiye dış hattı + seçilen kalkış şehrinden akan ışıklı hatlar.
// Veri: veri/harita.json (Özkaymak sefer arama servisi, 02.12.2026 taraması). Süre verisi yalnız kaynağı olan hatta gösterilir.
const NS = 'http://www.w3.org/2000/svg';
const el = (ad, at = {}) => { const e = document.createElementNS(NS, ad); for (const k in at) e.setAttribute(k, at[k]); return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ANA = ['Konya', 'Ankara', 'İstanbul (Esenler)', 'İzmir', 'Antalya', 'Adana', 'Mersin', 'Bursa', 'Kayseri', 'Alanya'];

export function haritaKur(svg, sekmeler, panel, H, biletAdresi) {
  svg.setAttribute('viewBox', `-10 -10 ${H.w + 20} ${H.h + 20}`);
  const defs = el('defs');
  defs.innerHTML = `
    <linearGradient id="hatRenk" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#7f9cff"/></linearGradient>
    <filter id="parilti" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  svg.appendChild(defs);
  for (const d of H.yol) svg.appendChild(el('path', { d, class: 'ulke' }));
  const izKatman = el('g'), hatKatman = el('g', { filter: 'url(#parilti)' }), noktaKatman = el('g'), adKatman = el('g');
  svg.append(izKatman, hatKatman, noktaKatman, adKatman);

  // tüm kalkışların izleri (silik ağ)
  const egri = (a, b) => {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
    const L = Math.hypot(dx, dy) || 1, k = Math.min(60, L * 0.22);
    return `M${a.x},${a.y} Q${mx - dy / L * k},${my + dx / L * k} ${b.x},${b.y}`;
  };
  for (const [k, l] of Object.entries(H.hat)) for (const h of l) {
    const a = H.sehir[k], b = H.sehir[h.v]; if (a && b) izKatman.appendChild(el('path', { d: egri(a, b), class: 'hat-iz' }));
  }
  const noktalar = {};
  for (const [ad, s] of Object.entries(H.sehir)) {
    const kalkis = !!H.hat[ad];
    const c = el('circle', { cx: s.x, cy: s.y, r: kalkis ? 4.2 : 2.2, class: 'nokta' + (kalkis ? ' kalkis' : '') });
    if (kalkis) { c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); c.setAttribute('aria-label', ad + ' kalkışlı hatları göster'); c.addEventListener('click', () => sec(ad)); c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sec(ad); } }); }
    const t = el('title'); t.textContent = ad; c.appendChild(t);
    noktaKatman.appendChild(c); noktalar[ad] = c;
  }
  for (const ad of ANA) {
    const s = H.sehir[ad]; if (!s) continue;
    const t = el('text', { x: s.x + 8, y: s.y - 7, class: 'sehir-ad' }); t.textContent = ad.replace(/ \(.*\)/, ''); adKatman.appendChild(t);
  }

  // sekmeler
  const kalkislar = Object.keys(H.hat).sort((a, b) => (a === 'Konya' ? -1 : b === 'Konya' ? 1 : H.hat[b].length - H.hat[a].length));
  sekmeler.innerHTML = kalkislar.map((k) => `<button type="button" role="tab" data-k="${esc(k)}" aria-selected="false">${esc(k)}</button>`).join('');
  sekmeler.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) sec(b.dataset.k); });


  let hatlar = [];
  function sec(k) {
    for (const b of sekmeler.children) b.setAttribute('aria-selected', String(b.dataset.k === k));
    const aktif = sekmeler.querySelector(`[data-k="${CSS.escape(k)}"]`); if (aktif) sekmeler.scrollTo({ left: aktif.offsetLeft - (sekmeler.clientWidth - aktif.offsetWidth) / 2, behavior: 'smooth' });   // yalnız şerit kayar, sayfa değil
    hatKatman.innerHTML = ''; hatlar = [];
    for (const n of Object.values(noktalar)) n.classList.remove('var');
    const a = H.sehir[k], l = H.hat[k] || [];
    l.forEach((h, i) => {
      const b = H.sehir[h.v]; if (!b) return;
      const p = el('path', { d: egri(a, b), class: 'hat' });
      p.style.animationDelay = `${-(i % 7) * 0.23}s`;
      p.style.opacity = '0';
      hatKatman.appendChild(p); hatlar.push({ p, v: h.v });
      noktalar[h.v] && noktalar[h.v].classList.add('var');
      // çizgi uzayarak girer
      const L = p.getTotalLength();
      p.animate([{ strokeDasharray: `0 ${L}`, opacity: 1 }, { strokeDasharray: `${L} 0`, opacity: 1 }], { duration: 900, delay: i * 18, easing: 'cubic-bezier(.22,.61,.36,1)' })
        .finished.then(() => { p.style.opacity = ''; });
    });
    const halka = el('circle', { cx: a.x, cy: a.y, r: 5, class: 'merkez-halka' }); hatKatman.appendChild(halka);
    panel.innerHTML = `
      <p class="etiket">Kalkış</p>
      <h3>${esc(k)}</h3>
      <p class="ozet">${esc(k)} çıkışlı seferler <b>${l.length} varış noktasına</b> gidiyor. Sayılar 02.12.2026 seferlerine ait; aynı otobüs yol üstündeki her durak için ayrıca sayılır.</p>
      <ul class="varislar">${l.map((h, i) => `<li data-v="${esc(h.v)}"${i >= 8 ? ' class="fazla"' : ''}><span>${esc(h.v)}</span><span>${h.s} sefer</span></li>`).join('')}</ul>
      ${l.length > 8 ? `<button type="button" class="tumu">Tüm varışları göster (${l.length})</button>` : ''}`;
    panel.querySelector('.tumu')?.addEventListener('click', (e) => { panel.querySelector('.varislar').classList.add('acik'); e.target.remove(); });
    panel.scrollTop = 0;
    panel.querySelectorAll('li').forEach((li) => li.addEventListener('click', () => vurgula(k, li.dataset.v, li)));
  }
  function vurgula(k, v, li) {
    for (const h of hatlar) h.p.classList.toggle('vurgu', h.v === v);
    panel.querySelectorAll('li').forEach((x) => { x.classList.toggle('secili', x === li); x.querySelector('.durak-izi')?.remove(); });
    const h = (H.hat[k] || []).find((x) => x.v === v); if (!h) return;
    const sure = H.kaynak.sure[`${k}>${v}`];
    const d = document.createElement('div'); d.className = 'durak-izi';
    d.innerHTML = `Örnek güzergâh: ${h.g.map(esc).join(' · ')}<br>${sure ? 'Süre: ' + esc(sure.replace(/ \(.*\)$/, '')) + ' · ' : ''}<a href="${biletAdresi({ nereden: k, nereye: v })}">Bu hatta bilet ara</a>`;
    li.appendChild(d);
  }
  sec('Konya');
}
