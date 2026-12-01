/* =====================================================
   LANG | idioma do jogo (PT/EN). Lê o mesmo "lang" salvo pelo site
   e muda na hora quando o site avisa (postMessage).
   ===================================================== */
(function (G: GameNS) {
  'use strict';
  type L = 'pt' | 'en';
  let cur: L = 'pt';
  const cbs: Array<(l: L) => void> = [];
  try {
    const s = localStorage.getItem('lang');
    cur = s === 'en' || s === 'pt' ? s : (navigator.language || 'pt').toLowerCase().startsWith('en') ? 'en' : 'pt';
  } catch (e) { /* sem storage: português */ }

  /* Textos fixos do HTML: data-pt / data-en (e data-pt-aria / data-en-aria para acessibilidade) */
  function apply(): void {
    document.documentElement.lang = cur === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll<HTMLElement>('[data-pt]').forEach((el) => { el.innerHTML = (cur === 'en' ? el.dataset.en : el.dataset.pt) ?? ''; });
    document.querySelectorAll<HTMLElement>('[data-pt-aria]').forEach((el) => { el.setAttribute('aria-label', (cur === 'en' ? el.dataset.enAria : el.dataset.ptAria) ?? ''); });
  }
  function set(l: L): void { cur = l; apply(); cbs.forEach((cb) => cb(l)); }

  G.Lang = { get: () => cur, tr: (pt: string, en: string) => (cur === 'en' ? en : pt), set, onChange: (cb) => { cbs.push(cb); }, apply };
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (d && d.type === 'portfolio:lang' && (d.lang === 'en' || d.lang === 'pt')) set(d.lang);
  });
  apply();
})((window.Game = window.Game || ({} as GameNS)));
