// 06 Hikâye: kaydırdıkça ekranın ortasındaki maddeye göre fotoğraf ve yıl değişir.
const kok = document.getElementById('06-hikaye');
if (kok) {
  const fotolar = [...kok.querySelectorAll('.k06-foto')], maddeler = [...kok.querySelectorAll('.k06-madde')], yil = kok.querySelector('.k06-yil-buyuk');
  let simdi = -1;
  const sec = (i) => {
    if (i === simdi) return; simdi = i;
    fotolar.forEach((f, k) => f.classList.toggle('k06-foto--on', k === i));
    maddeler.forEach((m, k) => m.classList.toggle('k06-aktif', k === i));
    yil.textContent = maddeler[i].querySelector('b').textContent;
    if (fotolar[i + 1]) fotolar[i + 1].loading = 'eager';
  };
  const g = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) sec(maddeler.indexOf(x.target)); }), { rootMargin: '-45% 0px -45% 0px' });
  maddeler.forEach((m) => g.observe(m));
}
