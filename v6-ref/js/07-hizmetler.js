// 07 Hizmetler: otel şeridi (düğmeler, sürükleme, sıra sayacı). Ağır iş yok.
const serit = document.querySelector('[data-s07-serit]');
if (serit) {
  const kartlar = [...serit.children];
  const sira = document.querySelector('[data-s07-sira]');
  const geri = document.querySelector('[data-s07-geri]');
  const ileri = document.querySelector('[data-s07-ileri]');
  const azalt = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const adim = () => (kartlar[1] ? kartlar[1].offsetLeft - kartlar[0].offsetLeft : serit.clientWidth);
  const durum = () => {
    const i = Math.min(kartlar.length - 1, Math.round(serit.scrollLeft / adim()));
    const son = serit.scrollLeft + serit.clientWidth >= serit.scrollWidth - 4;
    if (sira) sira.textContent = son ? kartlar.length : i + 1;
    if (geri) geri.disabled = serit.scrollLeft <= 4;
    if (ileri) ileri.disabled = son;
  };
  const git = (y) => serit.scrollBy({ left: y * adim(), behavior: azalt ? 'auto' : 'smooth' });
  geri?.addEventListener('click', () => git(-1));
  ileri?.addEventListener('click', () => git(1));
  serit.addEventListener('scroll', () => requestAnimationFrame(durum), { passive: true });
  serit.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); git(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); git(-1); }
  });
  // fare ile sürükleme (dokunmatikte yerel kaydırma çalışır)
  let basla = null, x0 = 0, hareket = false;
  serit.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    basla = e.clientX; x0 = serit.scrollLeft; hareket = false;
  });
  addEventListener('pointermove', (e) => {
    if (basla === null) return;
    const d = e.clientX - basla;
    if (Math.abs(d) > 5) { hareket = true; serit.classList.add('surukleniyor'); }
    if (hareket) serit.scrollLeft = x0 - d;
  });
  addEventListener('pointerup', () => {
    if (basla === null) return;
    basla = null;
    if (hareket) {
      serit.classList.remove('surukleniyor');
      serit.scrollTo({ left: Math.round(serit.scrollLeft / adim()) * adim(), behavior: azalt ? 'auto' : 'smooth' });
    }
  });
  serit.addEventListener('click', (e) => { if (hareket) { e.preventDefault(); hareket = false; } }, true);
  addEventListener('resize', durum);
  durum();
}
