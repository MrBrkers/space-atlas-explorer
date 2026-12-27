'use strict';
/* Dil seçimi: varsayılan İngilizce, ikinci dil Türkçe. Sayfanın kendisi İngilizcedir, Türkçesi data-tr / data-trl içinde durur.
   İngilizce betikler js/en klasöründe (betik/dil.py üretir). */
const DIL = (() => { try { return localStorage.getItem('gk.dil') === '"tr"' ? 'tr' : 'en'; } catch (e) { return 'en'; } })();
document.documentElement.lang = DIL;
if (DIL === 'tr') {
  document.title = document.documentElement.dataset.trBaslik || 'Space Atlas Explorer: yıldızlar, gezegenler ve canlı uydular';
  document.querySelectorAll('[data-tr]').forEach(e => { e.textContent = e.dataset.tr; });
  document.querySelectorAll('[data-trl]').forEach(e => { e.setAttribute('aria-label', e.dataset.trl); });
}
