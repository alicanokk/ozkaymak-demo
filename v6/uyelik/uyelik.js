// v6 «Üyelik İşlemleri»: Giriş Yap, Üye Ol, Şifremi Unuttum — YALNIZ GÖRÜNÜŞ (tanıtım demosu).
// Alanlar, sıraları, yazılar ve istemci denetimleri gerçek sitedeki sayfalarla aynı (uyelik.json; site-hazirlik/iletisim-yasal/betik/veri_uret.py).
// Gerçek üyelik YOK: hiçbir istek atılmaz (fetch/XHR/form gönderimi yok), localStorage/sessionStorage/çerez yazılmaz,
// parola alanları gönderimde hemen boşaltılır (tarayıcı «parolayı kaydet» önermesin), yazım denetimi kapalı (metin dış servise gitmesin).
// Şifremi Unuttum'un kaynaktaki 2. adımı (doğrulama kodu + yeni şifre) yalnız sunucu yanıtıyla açıldığı için burada gösterilmez.
import { ustAltKur, esc, $, $$, bildir } from '../js/ortak.js?v=20261219iy2';

ustAltKur();
// Ortak menüdeki ana sayfa bölüm bağlantıları (#hatlar vb.) bu sayfada ana sayfaya gitsin.
const ANA = new URL('../index.html', import.meta.url).href;
$$('header.ust a[href^="#"], #mobil-menu a[href^="#"], footer.alt a[href^="#"]').forEach((a) => { a.href = ANA + a.getAttribute('href'); });

const BILGI = new URL('../bilgilendirme/', import.meta.url).href;
const SEKME = ['giris-yap', 'uye-ol', 'sifremi-unuttum'];
const AD = Object.fromEntries($$('[data-sekme]').map((a) => [a.dataset.sekme, a.textContent]));
const EPOSTA = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// kaynaktaki istemci denetimleri (sayfa betiklerinden): alan kimliği → geçerli mi
const KURAL = {
  'g-eposta': (v) => !!v.trim(), 'g-parola': (v) => v.length >= 4,
  'k-ad': (v) => !!v.trim(), 'k-soyad': (v) => !!v.trim(), 'k-tc': (v) => v.trim().length === 11, 'k-eposta': (v) => EPOSTA.test(v.trim()),
  'k-telefon': (v) => v.trim().length >= 10, 'k-parola': (v) => v.trim().length >= 6, 'k-parola2': (v, f) => !!v.trim() && v.trim() === f.querySelector('#k-parola').value.trim(),
  's-eposta': (v) => EPOSTA.test(v.trim()),
};
const RAKAM = new Set(['k-tc', 'k-telefon']);   // kaynakta yalnız rakam kabul eder

function sekmeGoster() {
  const h = decodeURIComponent(location.hash.slice(1));
  const s = SEKME.includes(h) ? h : SEKME[0];
  $$('.uy-form').forEach((f) => { f.hidden = f.dataset.panel !== s; });
  $$('[data-sekme]').forEach((a) => { if (a.dataset.sekme === s) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  $('#uy-kirinti').innerHTML = `<a href="../index.html" data-ana>Ana sayfa</a><span aria-hidden="true">/</span><a href="#${SEKME[0]}">Üyelik İşlemleri</a><span aria-hidden="true">/</span><span aria-current="page">${esc(AD[s])}</span>`;
}
addEventListener('hashchange', sekmeGoster);

const parca = (p) => (p.href ? `<a href="${esc(BILGI + p.href)}" target="_blank" rel="noopener">${esc(p.m)}</a>` : esc(p.m));
function alanHtml(a) {
  const ortak = `id="${esc(a.id)}" autocomplete="off" spellcheck="false" autocapitalize="off"`;
  if (a.tip === 'select') {
    // kaynakta etiketsiz (yalnız Kadın/Erkek seçenekleri); erişilebilir ad kaynaktaki kimlikten (k-cinsiyet)
    return `<label class="kr-alan uy-alan"><span class="kr-etiket uy-etiket-bos" aria-hidden="true"></span><select ${ortak} aria-label="Cinsiyet">${a.secenekler.map((o) => `<option value="${esc(o.deger)}">${esc(o.ad)}</option>`).join('')}</select></label>`;
  }
  const ek = (a.maxlength ? ` maxlength="${a.maxlength}"` : '') + (RAKAM.has(a.id) ? ' inputmode="numeric"' : '');
  return `<label class="kr-alan uy-alan"><span class="kr-etiket">${esc(a.etiket)}</span><input type="${a.tip === 'password' ? 'password' : 'text'}" ${ortak}${ek}>`
    + (a.hata ? `<span class="uy-hata" hidden>${esc(a.hata)}</span>` : '') + '</label>';
}
function formHtml(slug, F) {
  return `<form class="uy-form" data-panel="${slug}" novalidate autocomplete="off" onsubmit="return false" aria-labelledby="uy-h-${slug}" hidden>
    <h2 class="uy-bas" id="uy-h-${slug}">${esc(F.baslik)}</h2>
    <div class="uy-alanlar">${F.alanlar.map(alanHtml).join('')}</div>
    ${F.unuttum ? `<p class="uy-unut"><a href="${esc(F.unuttum.href)}">${esc(F.unuttum.m)}</a></p>` : ''}
    ${F.not ? `<p class="uy-not">${esc(F.not)}</p>` : ''}
    ${F.onaylar.map((o) => `<label class="kr-onay uy-onay"><input type="checkbox" id="${esc(o.id)}"><span>${o.parca.map(parca).join('')}</span></label>`).join('')}
    <div class="uy-alt">
      <button type="submit" class="dugme kirmizi uy-dugme">${esc(F.dugme)}</button>
      ${F.alt_yazi ? `<p class="uy-alt-yazi">${esc(F.alt_yazi)}</p>` : ''}
      <a class="dugme ikincil uy-alt-dugme" href="${esc(F.alt_dugme.href)}">${esc(F.alt_dugme.m)}</a>
    </div>
  </form>`;
}

fetch(new URL('uyelik.json?v=20261219iy', import.meta.url)).then((r) => { if (!r.ok) throw new Error('uyelik.json ' + r.status); return r.json(); }).then((U) => {
  $('#uy-formlar').innerHTML = SEKME.map((s) => formHtml(s, U[s])).join('');
  document.addEventListener('input', (e) => { if (RAKAM.has(e.target.id)) e.target.value = e.target.value.replace(/\D/g, ''); });
  $$('.uy-form').forEach((f) => {
    const F = U[f.dataset.panel];
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      let sorun = null;
      $$('input[id], select[id]', f).forEach((el) => {
        const k = KURAL[el.id];
        if (!k) return;
        const iyi = k(el.value, f);
        el.closest('.uy-alan').classList.toggle('uy-hatali', !iyi);
        const h = $('.uy-hata', el.closest('.uy-alan')); if (h) h.hidden = iyi;
        el.setAttribute('aria-invalid', String(!iyi));
        if (!iyi && !sorun) sorun = el;
      });
      const sifreBosalt = () => $$('input[type="password"]', f).forEach((p) => { p.value = ''; });
      if (sorun) { sorun.focus(); return; }
      // onay kutuları (kaynaktaki sıra ve uyarı metinleri)
      const onay = $$('.uy-onay input', f);
      for (let i = 0; i < onay.length; i++) if (!onay[i].checked) { bildir(F.uyarilar[i] ? F.uyarilar[i].metin : ''); onay[i].focus(); return; }
      sifreBosalt();
      bildir('Tanıtım demosu: gerçek üyelik yok, hiçbir bilgi gönderilmedi ya da saklanmadı.');
    });
  });
  sekmeGoster();
}).catch((e) => console.warn('Üyelik içeriği yüklenemedi', e));
