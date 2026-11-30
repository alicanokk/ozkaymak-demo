/* Özkaymak site v3 — ÜYELİK (P3). Formlar DEMO: hiçbir veri gönderilmez, saklanmaz.
   Şifre alanlarının «name»i yok (FormData'ya girmez); gönderimden sonra alan temizlenir. localStorage kullanılmaz. */
(function () {
  "use strict";
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  /* giriş yöntemi: e-posta / cep telefonu */
  $$(".uye-tur button").forEach(function (b) {
    b.addEventListener("click", function () {
      var form = b.closest("form"), tur = b.dataset.tur;
      $$(".uye-tur button", form).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$("[data-tur-alan]", form).forEach(function (al) {
        var g = al.dataset.turAlan === tur, inp = $("input", al);
        al.hidden = !g; inp.disabled = !g;
        if (!g) { inp.value = ""; hataYaz(inp, ""); }
      });
      var acik = $('[data-tur-alan="' + tur + '"] input', form); if (acik) acik.focus();
    });
  });

  /* şifreyi göster / gizle */
  $$(".sifre-goster").forEach(function (b) {
    b.addEventListener("click", function () {
      var inp = document.getElementById(b.getAttribute("aria-controls")), ac = inp.type === "password";
      inp.type = ac ? "text" : "password";
      b.textContent = ac ? "Gizle" : "Göster"; b.setAttribute("aria-pressed", ac ? "true" : "false");
    });
  });

  /* şifre gücü (yalnız görsel, değer hiçbir yere yazılmaz) */
  var sifre = $("#uye-sifre"), guc = $(".sifre-guc");
  if (sifre && guc) sifre.addEventListener("input", function () {
    var v = sifre.value, p = 0;
    if (v.length >= 8) p++;
    if (/[0-9]/.test(v) && /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(v)) p++;
    if (v.length >= 12 || /[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/.test(v)) p++;
    guc.dataset.puan = v ? p : "";
  });

  /* doğrulama iletileri */
  function hataYaz(inp, m) {
    var al = inp.closest(".alan"); if (!al) return;
    var h = $(".alan__hata", al);
    if (h) h.textContent = m;
    al.classList.toggle("alan--hatali", !!m);
    if (m) inp.setAttribute("aria-invalid", "true"); else inp.removeAttribute("aria-invalid");
  }
  function ileti(inp) {
    var v = inp.validity;
    if (inp.dataset.esle) {
      var es = document.getElementById(inp.dataset.esle);
      inp.setCustomValidity(inp.value && es.value !== inp.value ? "Şifreler aynı değil." : "");
    }
    if (v.valid) return "";
    if (v.valueMissing) return inp.type === "radio" ? "Bir seçim yap." : "Bu alanı doldur.";
    if (v.customError) return inp.validationMessage;
    if (inp.type === "email" || v.typeMismatch) return "Geçerli bir e-posta yaz.";
    if (inp.id === "uye-sifre") return "En az 8 karakter; harf ve rakam karışık olsun.";
    if (inp.type === "tel") return "Cep telefonunu 05xx xxx xx xx biçiminde yaz.";
    if (inp.id === "sifre-kimlik") return "E-posta ya da cep telefonu yaz.";
    if (v.tooShort) return "Daha uzun olmalı.";
    return "Bu alanı kontrol et.";
  }
  $$("form.uye-form").forEach(function (form) {
    $$("input", form).forEach(function (inp) {
      var olay = (inp.type === "checkbox" || inp.type === "radio") ? "change" : "blur";
      inp.addEventListener(olay, function () {
        if (inp.type === "radio") { hataYaz(inp, ""); return; }
        if (inp.type !== "checkbox") hataYaz(inp, inp.value || inp.getAttribute("aria-invalid") ? ileti(inp) : "");
      });
      inp.addEventListener("input", function () { if (inp.getAttribute("aria-invalid")) hataYaz(inp, ileti(inp)); });
    });

    // ortak.js'den önce: kendi iletilerimizi yaz, geçersizse gönderimi burada durdur
    form.addEventListener("submit", function (e) {
      var ilk = null;
      $$("input", form).forEach(function (inp) {
        if (inp.disabled) return;
        var m = ileti(inp);
        if (inp.type === "checkbox") { inp.closest(".onay").classList.toggle("onay--hatali", !!m); }
        else hataYaz(inp, m);
        if (m && !ilk) ilk = inp;
      });
      if (ilk) {
        e.preventDefault(); e.stopPropagation();
        var s = $(".form-sonuc", form); if (s) s.innerHTML = "<b>Eksik:</b> işaretli alanları kontrol et.";
        ilk.focus();
      }
    });

    form.addEventListener("demo-gonder", function (e) {
      e.preventDefault(); // ortak iletisinin yerine kendi iletimiz
      $$("[data-sifre]", form).forEach(function (s) { s.value = ""; s.type = "password"; });
      $$(".sifre-goster", form).forEach(function (b) { b.textContent = "Göster"; b.setAttribute("aria-pressed", "false"); });
      if (guc) guc.dataset.puan = "";
      $$(".onay--hatali", form).forEach(function (o) { o.classList.remove("onay--hatali"); });
      var s = $(".form-sonuc", form), m = {
        "giris-formu": "giriş yapılmadı; gerçek sitede bu adımda hesabın açılır.",
        "uye-formu": "üyelik açılmadı, bilgiler hiçbir yere gönderilmedi; gerçek sitede bu adımda doğrulama e-postası gelir.",
        "sifre-formu": "bağlantı ya da SMS gönderilmedi; gerçek sitede bu adımda yenileme bağlantısı gelir."
      }[form.id] || "form gönderilmedi.";
      if (s) s.innerHTML = "<b>Demo:</b> " + m + " Şifre alanı temizlendi.";
      if (form.id === "sifre-formu" && s) s.innerHTML = "<b>Demo:</b> " + m;
    });
  });
})();
