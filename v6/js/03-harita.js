// v6 · 03 Türkiye haritası. Kaydırınca düz harita 3D yükselir. Önce «Nereden yola çıkıyorsun?»: hiçbir şehir seçili değil, yalnız kalkış şehirleri küçük ışık noktası.
// Kalkış seçilince oradan çıkan hatlar ışık çizgisi olarak yayılır (origin null iken motorlar hat çizmez); varış seçilince tek güzergâh öne çıkar ve açılış formu da dolar.
// Veri: ../../veri/harita.json (Özkaymak sefer arama servisi, 02.12.2026 tek gün). Sefer sayısı ve süre yalnız veriden; süre verisi yoksa yazılmaz.
// WebGL bölüm görünür olunca başlar; WebGL yoksa (ya da ?harita=2d) 2D SVG yedek.
import { haritaVerisi, sehirBul, egriYol, svgEl, esc, sade, biletAdresi } from './ortak.js?v=20261211hr';

const kok = document.getElementById('03-harita');
if (kok) basla();

const SINIR = (v, a, b) => Math.min(b, Math.max(a, v));
const SS = (a, b, x) => { const t = SINIR((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const KAR = (a, b, t) => a + (b - a) * t;
const TL = (n) => Number(n).toLocaleString('tr-TR');
const TARIH = '02.12.2026';
const S = 0.1, CX = 500, CY = 217, KALIN = 1.3;
const dunya = (x, y) => [(x - CX) * S, (y - CY) * S];
const SOL = new Set(['İstanbul', 'İzmir', 'Antalya', 'Alanya', 'Bursa', 'Kütahya', 'Isparta', 'Afyon']);

function basla() {
  const sahne = kok.querySelector('.h03-sahne'), tuval = kok.querySelector('#h03-tuval'), etkKap = kok.querySelector('#h03-etkler');
  const panel = kok.querySelector('#h03-panel'), icerik = kok.querySelector('#h03-icerik'), cipKap = kok.querySelector('#h03-cip');
  const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const altYazi = kok.querySelector('.h03-alt'); if (altYazi) altYazi.textContent = 'Nereden nereye? Önce kalkış şehrini seç, sonra varışını. Hatlar ışık gibi yayılır.';
  let H, rotalar = [], sehirler = [], kalkisSehir = [], origin = null, dest = null;
  let motor = null, ps = az ? 0.92 : 0, gorunur = false, baslatildi = false;
  const etkEl = new Map(), dar = () => matchMedia('(max-width: 900px)').matches;

  // ---------- veri ----------
  const anahtar = (ad) => sade(ad);
  const surePar = (v) => {
    const t = H.kaynak.sure || {};
    for (const [a, b] of [[origin, v], [v, origin]]) { const k = `${a}>${b}`; if (t[k]) return { a, b, s: String(t[k]).replace(/\s*\(.*\)\s*$/, '') }; }
    return null;
  };
  const durak = (x) => esc(String(x).replace(/^İst\((.*)\)$/, 'İstanbul $1'));
  const adYaz = (k) => { const m = String(k).match(/^(.*?)\s*\((.*)\)$/); return m ? `${esc(m[1])} <small>${esc(m[2])}</small>` : esc(k); };
  function kalkisHazirla() {
    const gor = new Map();
    for (const k of kalkisSirasi()) {
      const s = H.sehir[k]; if (!s) continue;
      const key = anahtar(k); if (gor.has(key)) continue;
      gor.set(key, { ad: key, id: k, key, kalkis: k, x: s.x, y: s.y });
    }
    kalkisSehir = [...gor.values()];
  }
  const kalkisSirasi = () => Object.keys(H.hat).sort((a, b) => H.hat[b].length - H.hat[a].length || a.localeCompare(b, 'tr'));
  function agHazirla() {
    rotalar = [];
    if (!origin) { sehirler = kalkisSehir.slice(); return; }   // kalkış seçilmedi: yalnız kalkış şehirleri, hat yok
    const o = sehirBul(H, origin), liste = (H.hat[origin] || []).slice().sort((a, b) => b.s - a.s || a.v.localeCompare(b.v, 'tr'));
    const gor = new Map(kalkisSehir.map((c) => [c.key, c]));
    liste.forEach((h) => {
      let l = h.g.map((n) => sehirBul(H, n)).filter(Boolean);
      const a = Math.max(0, l.findIndex((x) => anahtar(x.ad) === anahtar(o.ad)));
      let b = l.findIndex((x, i) => i > a && anahtar(x.ad) === anahtar(h.v));
      if (b < 0) { const hv = sehirBul(H, h.v); l = hv ? [o, hv] : []; } else l = l.slice(a, b + 1);
      if (l.length < 2) return;
      const hedef = l[l.length - 1], key = anahtar(hedef.ad);
      rotalar.push({ v: h.v, key, ad: hedef.ad, pts: l, s: h.s, f: h.f, g: h.g });
      if (!gor.has(key)) gor.set(key, { ad: key, id: hedef.ad, key, kalkis: null, x: hedef.x, y: hedef.y });
    });
    sehirler = [...gor.values()];
  }
  const rotaBul = (key) => rotalar.findIndex((r) => r.key === key);
  const orijinKey = () => (origin ? anahtar(origin) : null);
  const sehirAl = (key) => sehirler.find((c) => c.key === key);

  // ---------- etiketler ----------
  function etiketKur() {
    etkKap.innerHTML = ''; etkEl.clear();
    const top = rotalar.slice(0, 8).map((r) => r.key);
    const oncelik = (c) => (c.key === orijinKey() ? 0 : c.key === dest ? 1 : c.kalkis ? 2 : top.includes(c.key) ? 3 : 9);
    const liste = sehirler.filter((c) => oncelik(c) < 9).sort((a, b) => oncelik(a) - oncelik(b));
    liste.forEach((c, n) => {
      const orj = c.key === orijinKey();
      const b = document.createElement('button'); b.type = 'button'; b.dataset.ad = c.key; b.className = 'h03-etk' + (orj ? ' konya' : '') + (SOL.has(c.ad) ? ' sol' : '') + (c.key === dest ? ' sec' : '');
      b.setAttribute('aria-label', orj ? `${c.ad}: seçili kalkış` : !origin ? `${c.ad}: kalkış şehri olarak seç` : c.kalkis ? `${c.ad}: kalkış yap ya da varış seç` : `${c.ad}: varış seç`);
      b.innerHTML = `<i></i><span>${esc(c.ad)}</span>`;
      b.addEventListener('click', (e) => { e.stopPropagation(); dokun(c); });
      etkKap.appendChild(b); etkEl.set(c.key, { b, c, n, w: 0 });
    });
  }

  // ---------- seçim mantığı ----------
  function dokun(c) {
    if (!origin) { if (c.kalkis) kalkisYap(c.kalkis); return; }   // önce kalkış: yalnız kalkış şehirleri seçilir
    if (c.key === orijinKey()) dest = null;
    else if (rotaBul(c.key) >= 0) dest = c.key;
    else if (c.kalkis) return kalkisYap(c.kalkis);
    guncelle(false);
  }
  function kalkisYap(k) { origin = k; dest = null; guncelle(true); }
  function kalkisBirak() { origin = null; dest = null; guncelle(true); }
  function guncelle(yeniAg) {
    if (yeniAg) { agHazirla(); etiketKur(); motor && motor.ag(rotalar, sehirler, origin ? sehirBul(H, origin) : null); }
    else if (dest && !etkEl.has(dest)) etiketKur();
    for (const [key, o] of etkEl) o.b.classList.toggle('sec', key === dest);
    const c = dest && sehirAl(dest);
    motor && motor.sec(dest ? rotaBul(dest) : -1, c || null);
    cipGuncelle(); panelYaz(); formaYaz();
  }
  // Varış seçilince ana sayfadaki açılış formu (#a02-nereden / #a02-nereye) da aynı hatta ayarlanır.
  function formaYaz() {
    const r = dest && rotalar[rotaBul(dest)];
    const fN = document.getElementById('a02-nereden'), fV = document.getElementById('a02-nereye');
    if (!r || !origin || !fN || !fV) return;
    const var_ = (el, v) => [...el.options].some((o) => o.value === v);
    if (!var_(fN, origin)) return;   // form verisi henüz dolmadıysa dokunma
    if (fN.value !== origin) { fN.value = origin; fN.dispatchEvent(new Event('change', { bubbles: true })); }
    if (var_(fV, r.v)) fV.value = r.v;
  }

  // ---------- çipler ve panel ----------
  function cipKur() {
    cipKap.innerHTML = kalkisSirasi().filter((k) => H.sehir[k]).map((k) => `<button type="button" data-k="${esc(k)}" aria-pressed="false">${adYaz(k)}</button>`).join('');
    cipKap.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) kalkisYap(b.dataset.k); });
    cipKap.hidden = !origin;
  }
  let sonCip = null;
  function cipGuncelle() {
    cipKap.hidden = !origin;   // kalkış seçilmeden çip satırı yok: seçim panelin içindeki büyük listede
    for (const b of cipKap.children) {
      const a = !!origin && b.dataset.k === origin; b.setAttribute('aria-pressed', String(a));
      if (a && sonCip !== origin) cipKap.scrollTo({ left: b.offsetLeft - (cipKap.clientWidth - b.offsetWidth) / 2, behavior: az ? 'auto' : 'smooth' });
    }
    sonCip = origin;
  }
  const sefer = (r) => `${r.s} sefer`;
  const takipKutu = () => `
        <div class="h03-takip">
          <p class="h03-ek">Yolculuğun başladı mı?</p>
          <div class="h03-takip-dugme">
            <a href="${new URL('../bilet/takip.html', import.meta.url).href}"><b>Otobüsüm nerede</b><span>PNR numaranla otobüsünü haritada izle</span></a>
            <a href="${new URL('../bilet/takip.html?sekme=yolcum', import.meta.url).href}"><b>Yolcum nerede</b><span>Seni karşılayacağın kişinin otobüsünü izle</span></a>
          </div>
        </div>`;
  // 2026-12-07 Alican: varışın yakınında Özkaymak oteli varsa güzergâh detayında konaklama önerisi (bilet/oteller.js)
  const otelKutu = (ad) => {
    const O = window.OzkOtel, l = O ? O.yakin(ad) : [];
    if (!l.length) return '';
    const d = O.durakAdi(ad);
    return `
        <div class="h03-takip h03-otel">
          <p class="h03-ek">Konaklama · Özkaymak Otelleri</p>
          <p class="h03-otel-soru">${esc(O.datif(d))} gidiyorsun. Konaklayacak yerin var mı?</p>
          <div class="h03-takip-dugme">${l.map((x) => `
            <a href="${esc(x.o.rezervasyon || x.o.web)}" target="_blank" rel="noopener"><b>${esc(x.o.tamAd)} <span aria-hidden="true">↗</span></b><span>${esc(x.o.yer)} · ${esc(O.uzaklikYaz(x, d))}</span></a>`).join('')}
          </div>
        </div>`;
  };
  function panelYaz() {
    const oAd = origin ? sade(origin) : '';
    if (!origin) {
      const ks = kalkisSirasi().filter((k) => H.sehir[k]);
      icerik.innerHTML = `
        <p class="h03-ek">Nereden nereye</p>
        <h3 class="h03-soru">Nereden yola çıkıyorsun?</h3>
        <p class="h03-ozet"><b>${ks.length} kalkış şehri.</b> Haritadaki ışığa dokun ya da aşağıdan seç: o şehirden çıkan hatlar yayılır, sonra varışını seçersin.</p>
        <div class="h03-kalkis" role="group" aria-label="Kalkış şehri">${ks.map((k) => `<button type="button" data-k="${esc(k)}" aria-pressed="false">${adYaz(k)}</button>`).join('')}</div>${takipKutu()}`;
      icerik.querySelector('.h03-kalkis').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) kalkisYap(b.dataset.k); });
    } else if (!dest) {
      icerik.innerHTML = `
        <p class="h03-ek">Kalkış · ${adYaz(origin)}</p>
        <h3 class="h03-soru">Nereye gideceksin?</h3>
        <p class="h03-ozet"><b>${rotalar.length} varış noktası.</b> ${TARIH} tarihli seferler; aynı otobüs yol üstündeki her durak için ayrıca sayılır. Listeden ya da haritadan bir varış seç.</p>
        <input type="search" class="h03-ara" placeholder="Varış ara" aria-label="Varış ara" autocomplete="off">
        <ul class="h03-liste">${rotalar.map((r, i) => `<li data-ad="${esc(r.v.toLocaleLowerCase('tr'))}"${i >= 8 ? ' class="fazla"' : ''}><button type="button" data-k="${esc(r.key)}"><span>${esc(r.v)}</span><span>${sefer(r)}</span></button></li>`).join('')}</ul>
        ${rotalar.length > 8 ? `<button type="button" class="h03-tumu">Tüm varışlar (${rotalar.length})</button>` : ''}
        <button type="button" class="h03-geri" data-e="k">Kalkışı değiştir</button>${takipKutu()}`;
      const ul = icerik.querySelector('.h03-liste');
      icerik.querySelector('.h03-tumu')?.addEventListener('click', (e) => { ul.classList.add('acik'); e.currentTarget.remove(); });
      icerik.querySelector('.h03-ara').addEventListener('input', (e) => {
        const q = e.target.value.toLocaleLowerCase('tr').trim(); ul.classList.toggle('acik', !!q); icerik.querySelector('.h03-tumu')?.toggleAttribute('hidden', !!q);
        ul.querySelectorAll('li').forEach((li) => { li.hidden = !!q && !li.dataset.ad.includes(q); });
      });
      ul.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { dest = b.dataset.k; guncelle(false); }));
      icerik.querySelector('.h03-geri').addEventListener('click', kalkisBirak);
    } else {
      const i = rotaBul(dest), r = rotalar[i], c = sehirAl(dest), dAd = r ? r.v : (c ? c.id : dest);
      const sure = r && surePar(r.v);
      const bilet = `<a class="h03-bag" href="${biletAdresi({ nereden: origin, nereye: dAd })}">Bu hatta bilet ara <span aria-hidden="true">→</span></a>`;
      const geri = `<button type="button" class="h03-geri" data-e="v">← Varışı değiştir</button><button type="button" class="h03-geri" data-e="k">Kalkışı değiştir</button>`;
      icerik.innerHTML = (r ? `
        <p class="h03-ek">${esc(oAd)} → ${esc(sade(dAd))}</p>
        <h3 class="h03-sehir">${esc(sade(dAd))}</h3>
        <div class="h03-buyuk"><strong>${r.s}</strong><span>sefer · ${TARIH}</span></div>
        <ul class="h03-bilgi">
          <li><span>Güzergâh</span><span>${r.g.map(durak).join(' · ')}</span></li>
          <li><span>Listelenen fiyat</span><span>${TL(r.f)} TL</span></li>
          ${sure ? `<li><span>Süre (${esc(sade(sure.a))} → ${esc(sade(sure.b))})</span><span>${esc(sure.s)}</span></li>` : ''}
        </ul>${bilet}${geri}` : `
        <p class="h03-ek">${esc(oAd)} → ${esc(sade(dAd))}</p>
        <h3 class="h03-sehir">${esc(sade(dAd))}</h3>
        <p class="h03-ozet">Bu hat için ${TARIH} tarihli sefer verisi yok. Güncel seferleri bilet sayfasında görebilirsin.</p>${bilet}${geri}`) + otelKutu(dAd) + takipKutu();
      icerik.querySelectorAll('.h03-geri').forEach((b) => b.addEventListener('click', () => { if (b.dataset.e === 'k') kalkisBirak(); else { dest = null; guncelle(false); } }));
    }
    panel.scrollTop = 0;
  }

  // ---------- ilerleme ----------
  function ilerleme() {
    if (az) return 0.92;
    const pist = kok.querySelector('.h03-pist'), r = pist.getBoundingClientRect();
    return SINIR(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
  }
  function arayuz(p) {
    const k = SS(0.22, 0.5, p), pn = SS(0.42, 0.54, p);
    kok.style.setProperty('--h03-k', k.toFixed(3));
    kok.style.setProperty('--h03-pn', pn.toFixed(3));
    panel.classList.toggle('ac', pn > 0.6);
  }
  function etiketleriYerlestir(p) {
    const ac = p > 0.32, kutular = [];
    const sira = (o) => (o.c.key === orijinKey() ? -2 : o.c.key === dest ? -1 : o.n);   // kalkış ve seçili varış önce yer alır
    const sirali = [...etkEl.values()].sort((a, b) => sira(a) - sira(b));
    for (const o of sirali) {
      const q = motor.proj(o.c.x, o.c.y);
      if (!o.w) o.w = o.b.offsetWidth || 70;   // gerçek kutu genişliği (yazı tipi yüklenince yeniden ölçülür)
      if (o.sol0 === undefined) o.sol0 = o.b.classList.contains('sol');
      // kenara taşan etiket karşı yöne döner
      const sol = o.sol0 ? q.x - o.w - 4 >= 4 || q.x + o.w + 4 > tuval.clientWidth : q.x + o.w + 4 > tuval.clientWidth && q.x - o.w - 4 >= 4;
      if (o.b.classList.contains('sol') !== sol) o.b.classList.toggle('sol', sol);
      // .sol etiketin kutusu noktanın soluna oturur: kutunun sağ ucu şehir noktasıdır
      o.b.style.transform = `translate(${(sol ? q.x - o.w : q.x).toFixed(1)}px,${q.y.toFixed(1)}px)`;
      const x0 = sol ? q.x - o.w - 4 : q.x - 4, y0 = q.y - 11;
      const dis = q.x < 4 || q.y < 4 || q.x > tuval.clientWidth - 4 || q.y > tuval.clientHeight - 4;
      const onemli = o.c.key === orijinKey() || o.c.key === dest;
      const cak = !onemli && kutular.some((k) => x0 < k[0] + k[2] && x0 + o.w + 8 > k[0] && y0 < k[1] + k[3] && y0 + 22 > k[1]);
      const goster = !dis && !cak && (ac || (o.c.key === orijinKey() && p > 0.04));
      if (goster) kutular.push([x0, y0, o.w + 8, 22]);
      o.b.classList.toggle('ac', goster);
      o.b.style.pointerEvents = goster ? '' : 'none';
    }
  }
  // Telefonda varış seçilince seçili şehir panelin altında kalmasın: harita kamerası yukarı kayar (WebGL ve 2D).
  let kay = 0;
  function kayGuncelle() {
    let hedef = 0;
    const c = motor && dest && dar() && ps > 0.34 ? sehirAl(dest) : null;
    if (c) {
      const q = motor.proj(c.x, c.y), tr = tuval.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      const sinir = pr.top - tr.top - 56, ham = q.y + kay;
      hedef = Math.max(0, Math.min(ham - sinir, tuval.clientHeight * 0.35));
    }
    kay += (hedef - kay) * 0.14;
    if (Math.abs(hedef - kay) < 0.3) kay = hedef;
    motor.kaydir(kay);
  }
  document.fonts && document.fonts.ready.then(() => { for (const o of etkEl.values()) o.w = 0; });
  function dongu(t) {
    if (!gorunur) return;
    requestAnimationFrame(dongu);
    const hedef = ilerleme();
    ps = az ? 0.92 : ps + (hedef - ps) * 0.14;
    if (Math.abs(hedef - ps) < 0.0004) ps = hedef;
    arayuz(ps);
    if (motor) { kayGuncelle(); motor.kare(ps, az ? 0 : t / 1000); etiketleriYerlestir(ps); }
  }

  // ---------- haritaya dokunma: en yakın şehir ----------
  sahne.addEventListener('click', (e) => {
    if (e.target.closest('.h03-panel') || e.target.closest('.h03-etk') || ps < 0.34 || !motor) return;
    const r = tuval.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, esik = e.pointerType === 'touch' || matchMedia('(pointer: coarse)').matches ? 40 : 26;
    let en = null, d0 = esik;
    for (const c of sehirler) { const q = motor.proj(c.x, c.y), d = Math.hypot(q.x - x, q.y - y); if (d < d0) { d0 = d; en = c; } }
    if (en) dokun(en);
  });

  // ---------- başlat ----------
  async function calistir() {
    if (baslatildi) return; baslatildi = true;
    H = await haritaVerisi();
    kalkisHazirla(); agHazirla(); cipKur(); etiketKur(); cipGuncelle(); panelYaz();
    const iki = /[?&]harita=2d\b/.test(location.search);
    try {
      if (iki) throw new Error('2d');
      motor = await webglMotor();
    } catch (e) {
      if (e.message !== '2d') console.info('[03-harita] WebGL yok, 2D yedek:', e.message);
      motor = svgMotor();
    }
    tuval.classList.add('hazir');
    tuval.dataset.motor = motor.ad;
    window.__h03 = { kalkis: (k) => kalkisYap(k), varis: (k) => { dest = k; guncelle(false); }, motor: motor.ad, get ps() { return ps; }, get origin() { return origin; } };
    gorunur && requestAnimationFrame(dongu);
  }
  new IntersectionObserver((e) => {
    const g = e[0].isIntersecting;
    if (g && !gorunur) { gorunur = true; calistir(); requestAnimationFrame(dongu); }
    else if (!g) gorunur = false;
  }, { rootMargin: '400px 0px' }).observe(kok);

  // ===================== WebGL =====================
  async function webglMotor() {
    { const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('webgl yok'); }   // yoksa three hiç yüklenmez
    const THREE = await import('three');
    const { mergeGeometries } = await import('../../premium/vendor/BufferGeometryUtils.js?v=20261207tema');
    const telefon = dar() || matchMedia('(pointer: coarse)').matches;
    const renderer = new THREE.WebGLRenderer({ antialias: !telefon, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, telefon ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    const cv = renderer.domElement; cv.setAttribute('aria-hidden', 'true'); tuval.prepend(cv);
    const sah = new THREE.Scene();
    const kam = new THREE.PerspectiveCamera(32, 1, 1, 600);
    const U = { uTime: { value: 0 }, uProg: { value: 0 }, uSel: { value: -1 }, uExt: { value: 0 }, uKonya: { value: new THREE.Vector3() } };
        const VS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }';

    // zemin (deniz): ince ızgara, uzakta kaybolur
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: U, vertexShader: VS, depthWrite: false,
      fragmentShader: `uniform vec3 uKonya; varying vec3 vW;
        void main(){
          vec3 c = vec3(.027,.043,.102);
          vec2 g = abs(fract(vW.xz/6.0 - .5) - .5) / fwidth(vW.xz/6.0);
          float cizgi = 1. - min(min(g.x, g.y), 1.);
          float yakin = exp(-dot(vW.xz - uKonya.xz*.3, vW.xz - uKonya.xz*.3) / 4200.);
          c += vec3(.10,.16,.38) * cizgi * .2 * yakin + vec3(.03,.06,.16) * yakin;
          gl_FragColor = vec4(c, 1.);
        }`,
    }));
    zemin.position.y = -0.05; sah.add(zemin);

    // kara: ekstrüzyon
    const kara = new THREE.Group(); sah.add(kara);
    const ust = new THREE.Group(); sah.add(ust);   // yükselen kara yüzeyine oturan katman
    const karaUst = new THREE.ShaderMaterial({
      uniforms: U, vertexShader: VS,
      fragmentShader: `uniform float uExt; uniform vec3 uKonya; varying vec3 vW;
        void main(){
          vec2 f = fract(vW.xz / .66) - .5; float d = length(f); float w = fwidth(d);
          float nokta = 1. - smoothstep(.15 - w, .15 + w, d); nokta = mix(nokta, .1, smoothstep(.14, .42, w));
          float k = exp(-pow(length(vW.xz - uKonya.xz) / 24., 2.));
          vec3 c = vec3(.052,.085,.19) + vec3(.34,.46,.98) * nokta * (.34 + .3 * uExt) * (.55 + k * .9) + vec3(1.,.70,.42) * k * .07;
          gl_FragColor = vec4(c, 1.);
        }`,
    });
    const karaYan = new THREE.ShaderMaterial({
      uniforms: U, vertexShader: 'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying float vY; void main(){ float t = clamp(vY / ${KALIN.toFixed(2)}, 0., 1.); vec3 c = mix(vec3(.01,.016,.04), vec3(.28,.4,.95), pow(t, 5.) * .8); gl_FragColor = vec4(c, 1.); }`,
    });
    const cizgiMat = new THREE.LineBasicMaterial({ color: 0x8fa6ff, transparent: true, opacity: 0.6 });
    for (const d of H.yol) {
      const p = []; d.replace(/[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g, (_, x, y) => { p.push([+x, +y]); return ''; });
      if (p.length < 3) continue;
      const shp = new THREE.Shape(p.map(([x, y]) => new THREE.Vector2((x - CX) * S, -(y - CY) * S)));
      const geo = new THREE.ExtrudeGeometry(shp, { depth: KALIN, bevelEnabled: false, curveSegments: 1 });
      geo.rotateX(-Math.PI / 2);
      kara.add(new THREE.Mesh(geo, [karaUst, karaYan]));
      const pts = p.map(([x, y]) => { const [wx, wz] = dunya(x, y); return new THREE.Vector3(wx, 0.012, wz); });
      ust.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), cizgiMat));
    }

    // hatlar: ışık tüpleri (tek geometri, tek çizim); kalkış değişince yeniden kurulur
    const hatFS = `uniform float uProg, uSel, uTime, uHalo; varying float vU, vR, vG;
      void main(){
        float sec = step(-.5, uSel);
        float isSel = sec * (1. - step(.5, abs(vR - uSel)));
        float lp = clamp((uProg - vG) / .6, 0., 1.);
        lp = max(lp, isSel);
        if (vU > lp) discard;
        float br = mix(.7, mix(.16, 1., isSel), sec);
        float nabiz = smoothstep(.82, 1., fract(vU * 1.4 - uTime * .2 + vG * 2.7));
        float bas = smoothstep(lp - .06, lp, vU) * step(lp, .995);
        vec3 col = mix(vec3(.56,.65,1.), vec3(1.), nabiz * .7 + bas);
        col = mix(col, vec3(1.,.8,.55), isSel * .5);
        float a = br * (.6 + nabiz * .9 + bas * 1.2 + isSel * .4);
        gl_FragColor = vec4(col * a * mix(1., .16, uHalo), 1.);
      }`;
    const hatVS = 'attribute float aR; attribute float aG; varying float vU, vR, vG; void main(){ vU = uv.x; vR = aR; vG = aG; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }';
    const hatMats = [0, 1].map((halo) => new THREE.ShaderMaterial({ uniforms: { ...U, uHalo: { value: halo } }, vertexShader: hatVS, fragmentShader: hatFS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    let hatMeshler = [], nokta = null, kx = 0, kz = 0, t0 = null;
    const disk = (ic, dis) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(ic, 'rgba(255,255,255,.9)'); g.addColorStop(dis, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
    const halka = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.stroke(); return new THREE.CanvasTexture(c); };
    const noktaMat = new THREE.PointsMaterial({ map: disk(0.35, 0.5), color: 0x8fa6ff, size: telefon ? 1.5 : 1.15, transparent: true, depthWrite: false, sizeAttenuation: true });
    const sprite = (tex, renk, olcek, y) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: renk, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(olcek, olcek, 1); s.position.set(0, y, 0); ust.add(s); return s; };
    const parilti = sprite(disk(0.1, 0.9), 0xffb36b, 9, 0.5);
    const cekirdek = sprite(disk(0.5, 0.6), 0xffe2bd, 1.7, 0.6);
    const dalga = sprite(halka(), 0xffb36b, 4, 0.4);
    const secIsik = new THREE.Sprite(new THREE.SpriteMaterial({ map: disk(0.15, 0.9), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    secIsik.scale.set(5, 5, 1); ust.add(secIsik);
    function agKur(rot, sehs, o) {
      for (const m of hatMeshler) { ust.remove(m); m.geometry.dispose(); }
      hatMeshler = [];
      const geos = rot.map((r, i) => {
        const xz = r.pts.map((q) => dunya(q.x, q.y));
        let uz = 0; for (let k = 1; k < xz.length; k++) uz += Math.hypot(xz[k][0] - xz[k - 1][0], xz[k][1] - xz[k - 1][1]);
        const kemer = Math.min(6.5, 0.8 + uz * 0.2);
        const tem = new THREE.CatmullRomCurve3(xz.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
        const ornek = tem.getPoints(Math.max(24, Math.round(uz * 1.6))).map((v, k, a) => { const t = k / (a.length - 1); return new THREE.Vector3(v.x, 0.18 + Math.sin(Math.PI * t) * kemer, v.z); });
        return { ornek, i };
      });
      const tubeYap = (yaricap) => mergeGeometries(geos.map(({ ornek, i }) => {
        const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ornek), Math.max(30, ornek.length * 2), yaricap, 4, false);
        g.deleteAttribute('normal');
        const n = g.attributes.position.count;
        g.setAttribute('aR', new THREE.BufferAttribute(new Float32Array(n).fill(i), 1));
        g.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(n).fill(i / Math.max(1, rot.length) * 0.38), 1));
        return g;
      }));
      if (geos.length) [[0.05, 0], [0.2, 1]].forEach(([r, h]) => { const m = new THREE.Mesh(tubeYap(r), hatMats[h]); m.frustumCulled = false; ust.add(m); hatMeshler.push(m); });
      if (nokta) { ust.remove(nokta); nokta.geometry.dispose(); }
      const dp = sehs.filter((c) => !o || c.key !== sade(o.ad)).flatMap((c) => { const [x, z] = dunya(c.x, c.y); return [x, 0.22, z]; });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
      nokta = new THREE.Points(g, noktaMat); ust.add(nokta);
      if (o) { [kx, kz] = dunya(o.x, o.y); U.uKonya.value.set(kx, 0, kz); } else U.uKonya.value.set(1e4, 0, 1e4);   // kalkış yok: parlama haritanın çok uzağında
      for (const s of [parilti, cekirdek, dalga]) { s.visible = !!o; if (o) s.position.set(kx, s.position.y, kz); }
      t0 = null;
    }
    agKur(rotalar, sehirler, origin ? sehirBul(H, origin) : null);

    // kamera, boyut
    let W = 1, Hh = 1, taban = 100, pw = 0, kayPx = 0;
    const hedefMer = new THREE.Vector3();
    function boyut() {
      W = tuval.clientWidth || 1; Hh = tuval.clientHeight || 1;
      renderer.setSize(W, Hh, false); cv.style.width = '100%'; cv.style.height = '100%';
      pw = W > 900 ? panel.offsetWidth : 0;   // sağdaki panelin payı: harita kalan alana ortalanır
      kam.aspect = W / Hh; kam.updateProjectionMatrix(); if (kayPx) kam.setViewOffset(W, Hh, 0, kayPx, W, Hh);
      const m = W <= 900, yari = m ? 55 : 63, tn = Math.tan(kam.fov * Math.PI / 360);
      taban = Math.max(yari / (tn * ((W - pw) / Hh)), 24 / tn) * 1.02;
    }
    new ResizeObserver(() => { boyut(); etiketKur(); }).observe(tuval);
    boyut();

    const v = new THREE.Vector3();
    let sonSel = -1;
    function kare(p, t) {
      if (t0 === null) t0 = t;
      const tilt = SS(0.02, 0.42, p), ext = SS(0.06, 0.44, p), prog = az ? 1 : Math.min(SS(0.4, 0.78, p), SS(0, 1, (t - t0) / 1.6));
      const m = W <= 900;
      const elev = KAR(87, m ? 70 : 47, tilt) * Math.PI / 180, yaw = KAR(0, -0.17, tilt);
      const d = taban * KAR(1.04, m ? 0.97 : 0.95, tilt);
      hedefMer.set(m ? KAR(0, -2, tilt) : KAR(3, -2, tilt), 0, m ? KAR(-4, 40, tilt) : KAR(-14, 3, tilt));
      if (pw) hedefMer.x += pw / 2 * (2 * Math.tan(kam.fov * Math.PI / 360) * d / Hh);
      kam.position.set(hedefMer.x + d * Math.cos(elev) * Math.sin(yaw), d * Math.sin(elev), hedefMer.z + d * Math.cos(elev) * Math.cos(yaw));
      kam.lookAt(hedefMer.x, KALIN * ext * 0.4, hedefMer.z);
      kam.updateMatrixWorld();
      const e = Math.max(0.025, ext);
      kara.scale.y = e; ust.position.y = KALIN * e;
      U.uExt.value = ext; U.uProg.value = prog; U.uTime.value = t;
      for (const mm of hatMats) { mm.uniforms.uExt.value = ext; mm.uniforms.uProg.value = prog; mm.uniforms.uTime.value = t; mm.uniforms.uSel.value = sonSel; }
      const nb = 0.5 + 0.5 * Math.sin(t * 2.2);
      parilti.scale.setScalar(8 + nb * 1.6); parilti.material.opacity = 0.55 + SS(0.2, 0.5, p) * 0.35;
      const dd = (t * 0.45) % 1; dalga.scale.setScalar(az ? 5 : 2 + dd * 9); dalga.material.opacity = az ? 0.4 : (1 - dd) * 0.8;
      if (sonSel < 0 || !selKonum) secIsik.material.opacity = 0;
      else { secIsik.position.set(selKonum[0], 0.35, selKonum[1]); secIsik.material.opacity = 0.9; secIsik.scale.setScalar(4.6 + nb * 0.8); }
      renderer.render(sah, kam);
    }
    let selKonum = null;
    return {
      ad: 'webgl',
      kare,
      proj(x, y) { const [wx, wz] = dunya(x, y); v.set(wx, ust.position.y + 0.2, wz).project(kam); return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * Hh }; },
      kaydir(px) { if (Math.abs(px - kayPx) < 0.05) return; kayPx = px; if (px) kam.setViewOffset(W, Hh, 0, px, W, Hh); else kam.clearViewOffset(); kam.updateProjectionMatrix(); },
      sec(i, c) { sonSel = i; selKonum = c ? dunya(c.x, c.y) : null; },
      ag(rot, sehs, o) { agKur(rot, sehs, o); sonSel = -1; selKonum = null; },
    };
  }

  // ===================== 2D SVG yedek =====================
  function svgMotor() {
    const svg = svgEl('svg', { class: 'h03-svg', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid meet' });
    const g = svgEl('g'), hatK = svgEl('g'), nk = svgEl('g');
    for (const d of H.yol) g.appendChild(svgEl('path', { d, class: 'h03-ulke' }));
    svg.append(g, hatK, nk); tuval.prepend(svg);
    let kayPx = 0;
    const ayar = () => { const w = tuval.clientWidth || 1, vw = w < 700 ? 1020 : 1380, m = svg.getScreenCTM(), o = m && m.a ? kayPx / m.a : 0; svg.setAttribute('viewBox', `-10 ${(-10 + o).toFixed(2)} ${vw} 453`); };
    new ResizeObserver(() => { ayar(); etiketKur(); }).observe(tuval); ayar();
    let secI = -1, yollar = [], n = 0, t0 = null;
    function agKur(rot, sehs, o) {
      hatK.innerHTML = ''; nk.innerHTML = ''; n = rot.length; secI = -1; t0 = null;
      yollar = rot.map((r) => { const p = svgEl('path', { d: egriYol(r.pts), class: 'h03-hat', pathLength: 1 }); p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = '1'; hatK.appendChild(p); return p; });
      for (const c of sehs) { const orj = !!o && c.key === sade(o.ad); nk.appendChild(svgEl('circle', { cx: c.x, cy: c.y, r: orj ? 6 : 3, class: 'h03-nk' + (orj ? ' konya' : '') })); }
    }
    agKur(rotalar, sehirler, origin ? sehirBul(H, origin) : null);
    return {
      ad: 'svg',
      kare(p, t) {
        if (t0 === null) t0 = t;
        const prog = az ? 1 : Math.min(SS(0.3, 0.7, p), SS(0, 1, (t - t0) / 1.6));
        yollar.forEach((y, i) => { const lp = SINIR((prog - i / Math.max(1, n) * 0.38) / 0.6, 0, 1); y.style.strokeDashoffset = String(secI === i ? 0 : 1 - lp); });
      },
      proj(x, y) {
        const m = svg.getScreenCTM(); if (!m) return { x: -99, y: -99 };
        const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(m), r = tuval.getBoundingClientRect();
        return { x: q.x - r.left, y: q.y - r.top };
      },
      kaydir(px) { if (Math.abs(px - kayPx) < 0.05) return; kayPx = px; ayar(); },
      sec(i) { secI = i; yollar.forEach((y, k) => { y.classList.toggle('sec', k === i); y.classList.toggle('soluk', i >= 0 && k !== i); }); },
      ag(rot, sehs, o) { agKur(rot, sehs, o); },
    };
  }
}
