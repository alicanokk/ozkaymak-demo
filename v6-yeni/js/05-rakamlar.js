// 05 Rakamlar: görününce sayarak yükselir; azaltılmış harekette sabit kalır.
const kok = document.getElementById('05-rakamlar');
if (kok && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const say = (el) => {
    const hedef = +el.dataset.r05, ek = el.dataset.ek || '', s = 1700 + Math.min(hedef, 500) * 1.2, t0 = performance.now();
    const ad = (t) => {
      const k = Math.min(1, (t - t0) / s), e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(hedef * e) + (k >= 1 ? ek : '');
      if (k < 1) requestAnimationFrame(ad);
    };
    requestAnimationFrame(ad);
  };
  const g = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting) { say(x.target); g.unobserve(x.target); } }), { threshold: 0.4 });
  kok.querySelectorAll('[data-r05]').forEach((el) => { el.textContent = '0'; g.observe(el); });
}
