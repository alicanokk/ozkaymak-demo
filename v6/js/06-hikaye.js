// 06 Hikâye (1952 adımında fotoğraf yok, firma onayına kadar; fotoğraflar data-k ile eşleşir): kaydırdıkça ekranın ortasındaki maddeye göre fotoğraf ve yıl değişir.
const kok = document.getElementById('06-hikaye');
if (kok) {
  const fotolar = [...kok.querySelectorAll('.k06-foto')], maddeler = [...kok.querySelectorAll('.k06-madde')], yil = kok.querySelector('.k06-yil-buyuk');
  let simdi = -1;
  const sec = (i) => {
    if (i === simdi) return; simdi = i;
    fotolar.forEach((f) => f.classList.toggle('k06-foto--on', +f.dataset.k === i));
    maddeler.forEach((m, k) => m.classList.toggle('k06-aktif', k === i));
    yil.textContent = maddeler[i].querySelector('b').textContent;
    const sonraki = fotolar.find((f) => +f.dataset.k === i + 1); if (sonraki) sonraki.loading = 'eager';
  };
  const g = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) sec(maddeler.indexOf(x.target)); }), { rootMargin: '-45% 0px -45% 0px' });
  maddeler.forEach((m) => g.observe(m));
}
