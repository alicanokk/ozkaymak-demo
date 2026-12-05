// 09 Uygulama ve iletişim bandı: değerler ortak.js ILETISIM sabitinden.
import { $, $$, IKON, ILETISIM } from './ortak.js?v=20261202162035';
$$('[id="09-alt"] [data-ikon]').forEach((i) => { i.innerHTML = IKON[i.dataset.ikon] || ''; });
const u = $('#b09-uygulama'), c = $('#b09-cagri'), w = $('#b09-wa');
if (u) u.href = ILETISIM.play;
if (c) { c.href = ILETISIM.cagriTel; $('#b09-cagri-no').textContent = ILETISIM.cagri; c.setAttribute('aria-label', 'Çağrı merkezini ara: ' + ILETISIM.cagri); }
if (w) { w.href = ILETISIM.wa1Bag; $('#b09-wa-no').textContent = ILETISIM.wa1; w.setAttribute('aria-label', "WhatsApp'tan yaz: " + ILETISIM.wa1); }
