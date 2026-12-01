/* =====================================================
   PORTFÓLIO | Thais Mainardes
   Cada função cuida de UMA coisa; no fim, init() chama todas.
   ===================================================== */
'use strict';

/* Pega um elemento pelo id e já diz ao TypeScript qual é o tipo (ou null se não existir) */
function byId<T extends HTMLElement = HTMLElement>(id: string): T | null { return document.getElementById(id) as T | null; }
const closestFrom = (e: Event, sel: string): Element | null => (e.target instanceof Element ? e.target.closest(sel) : null);

const CONTACT_EMAIL = 'thaismainardes0708@gmail.com';

/* Preferências do visitante: respeitamos quem pediu menos movimento
   e só ativamos efeitos de mouse em dispositivos com mouse de verdade. */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------- Menu mobile (hambúrguer) ---------- */
function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('menu');
  if (!toggle || !menu) return;

  const setOpen = (open: boolean): void => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open)); // acessibilidade
  };
  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (closestFrom(e, 'a')) setOpen(false); }); // fecha ao escolher
}

/* ---------- Select do hero: atalho de navegação ---------- */
function initHeroSelect() {
  const select = byId<HTMLSelectElement>('hero-select');
  if (!select) return;
  select.addEventListener('change', () => {
    window.location.hash = select.value; // o CSS já deixa a rolagem suave
    select.value = '';                   // volta ao texto "Ver meus projetos"
  });
}

/* ---------- Destaca no menu a seção que está na tela ---------- */
function initActiveLink() {
  const links = document.querySelectorAll('.nav__link');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' }); // considera a linha do meio da tela
  document.querySelectorAll('main section[id]').forEach((s) => observer.observe(s));
}

/* ---------- Animação ao rolar ---------- */
function initReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target); // anima uma vez só
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal]').forEach((n) => observer.observe(n));
}

/* ---------- GitHub: só o NÚMERO de repositórios vem da API pública (os 3 projetos são do currículo) ---------- */
/* ---------- Formulário: valida e abre o e-mail já preenchido (sem servidor) ---------- */
type Field = 'nome' | 'email' | 'mensagem';
const P = window.Portfolio;   // textos PT/EN (js/i18n.js)
const rules: Record<Field, (v: string) => string> = {
  nome: (v: string) => (v.trim().length < 2 ? P.t('err.name') : ''),
  email: (v: string) => (/^\S+@\S+\.\S+$/.test(v) ? '' : P.t('err.email')),
  mensagem: (v: string) => (v.trim().length < 10 ? P.t('err.msg') : ''),
};

function validateField(form: HTMLFormElement, name: Field): boolean {
  const field = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
  const error = rules[name](field.value);
  (form.querySelector(`[data-error-for="${name}"]`) as HTMLElement).textContent = error;
  field.setAttribute('aria-invalid', error ? 'true' : 'false');
  return !error;
}

function initContactForm() {
  const form = byId<HTMLFormElement>('contact-form');
  if (!form) return;

  P.onLang(() => { (Object.keys(rules) as Field[]).forEach((n) => { const el = form.querySelector<HTMLElement>(`[data-error-for="${n}"]`); if (el && el.textContent) validateField(form, n); }); });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    // map + every: valida TODOS os campos (mostra todos os erros de uma vez)
    const ok = (Object.keys(rules) as Field[]).map((n) => validateField(form, n)).every(Boolean);
    if (!ok) return;

    const data = new FormData(form);
    const subject = encodeURIComponent(P.t('mail.subject', { name: String(data.get('nome')) }));
    const body = encodeURIComponent(`${data.get('mensagem')}\n\n${data.get('nome')} (${data.get('email')})`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  });
}

/* ---------- Texto que "digita" no hero ---------- */
function initTyped() {
  const target = byId('typed');
  if (!target || reducedMotion) return; // sem movimento: fica o texto fixo do HTML
  const words = (): string[] => ['Full Stack', window.Portfolio.lang() === 'en' ? 'SQL & Data' : 'SQL & Dados', window.Portfolio.lang() === 'en' ? 'Data & AI' : 'Dados & IA'];
  let w = 0, letters = 0, deleting = false;

  function tick(): void {
    const el = target as HTMLElement;
    const word = words()[w % 3];
    letters += deleting ? -1 : 1;
    el.textContent = word.slice(0, letters);
    let delay = deleting ? 40 : 85;
    if (!deleting && letters === word.length) { deleting = true; delay = 1500; }      // termina de digitar: espera
    else if (deleting && letters === 0) { deleting = false; w = (w + 1) % 3; delay = 350; }
    setTimeout(tick, delay);
  }
  tick();
}

/* ---------- Brilho que segue o mouse nos cards (.spot) ---------- */
function initSpotlight() {
  if (!finePointer) return;
  // Um único listener no document (event delegation): funciona até para cards criados depois
  document.addEventListener('pointermove', (e) => {
    const card = closestFrom(e, '.spot') as HTMLElement | null;
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

/* ---------- Adesivos da colagem se movem com o mouse (parallax) ----------
   "translate" é independente de "rotate"/"scale", então não briga com a animação de entrada. */
function initParallax() {
  const hero = byId('home');
  const stickers = document.querySelectorAll<HTMLElement>('.stk');
  if (!hero || !stickers.length || !finePointer || reducedMotion) return;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;   // -0.5 a 0.5
    const ny = (e.clientY - r.top) / r.height - 0.5;
    stickers.forEach((t, i) => { const d = 6 + (i % 4) * 4; t.style.translate = `${-nx * d}px ${-ny * d}px`; });
  }, { passive: true });
  hero.addEventListener('pointerleave', () => stickers.forEach((t) => { t.style.translate = ''; }));
}

/* ---------- Barra de progresso de leitura ---------- */
function initScrollEffects() {
  const bar = byId('progress');
  let waiting = false;

  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    waiting = false;
  }
  // requestAnimationFrame evita recalcular a cada pixel rolado
  window.addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* ---------- Chips acendem em sequência: cada um recebe um atraso (--i) ---------- */
function initChipStagger() {
  document.querySelectorAll('.skill-box .chips').forEach((list) => {
    [...list.children].forEach((chip, i) => (chip as HTMLElement).style.setProperty('--i', String(i)));
  });
}

/* ---------- Abas: Portfólio Profissional / Modo Game ----------
   O jogo é uma página separada (game/index.html) mostrada em um <iframe>.
   Ele só é carregado na primeira vez que a aba é aberta (economiza dados). */
function initModeTabs() {
  const proEl = byId('pro-view'), gameEl = byId('game-view'), frameEl = byId<HTMLIFrameElement>('game-frame');
  const bar = document.querySelector('.modebar');
  const tabs = [...document.querySelectorAll<HTMLElement>('.modetab')];
  if (!proEl || !gameEl || !frameEl || !bar) return;
  const pro: HTMLElement = proEl, game: HTMLElement = gameEl, frame: HTMLIFrameElement = frameEl;   // daqui em diante o TypeScript sabe que existem
  type Mode = 'pro' | 'game';
  let proScroll = 0;

  function show(mode: Mode): void {
    const isGame = mode === 'game';
    if (isGame) {
      proScroll = window.scrollY;                                  // lembra onde estava no portfólio
      if (!frame.getAttribute('src')) frame.src = frame.dataset.src ?? '';
    }
    pro.hidden = isGame;
    if (frame.contentWindow) frame.contentWindow.postMessage({ type: 'portfolio:tab', tab: mode }, '*');   // o jogo pausa a música quando a aba fecha
    game.hidden = !isGame;
    document.body.classList.toggle('is-game', isGame);
    tabs.forEach((t) => {
      const on = t.dataset.modeGo === mode;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    if (isGame) { window.scrollTo(0, 0); frame.focus(); } else window.scrollTo(0, proScroll);
    // guarda o modo no endereço: #jogo abre direto no jogo
    history.replaceState(null, '', isGame ? '#jogo' : location.pathname + location.search);
  }

  document.querySelectorAll<HTMLElement>('[data-mode-go]').forEach((b) => b.addEventListener('click', () => show(b.dataset.modeGo as Mode)));

  // setas esquerda/direita trocam de aba (padrão de acessibilidade para abas)
  bar.addEventListener('keydown', (ev) => {
    const e = ev as KeyboardEvent;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = tabs[(tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true') + 1) % tabs.length];
    show(next.dataset.modeGo as Mode); next.focus();
  });

  frame.addEventListener('load', () => { if (!game.hidden) frame.focus(); });
  // o jogo avisa quando o visitante clica em "Portfólio profissional"
  window.addEventListener('message', (e) => {
    if (e.source === frame.contentWindow && e.data && e.data.type === 'portfolio:switch') show(e.data.tab === 'game' ? 'game' : 'pro');
  });
  window.addEventListener('hashchange', () => { if (location.hash === '#jogo') show('game'); });
  if (location.hash === '#jogo') show('game');
}

/* ---------- Início ---------- */
function init() {
  initModeTabs();
  initMobileMenu();
  initHeroSelect();
  initActiveLink();
  initChipStagger();
  initReveal();
  initTyped();
  initSpotlight();
  initParallax();
  initScrollEffects();
  initContactForm();
  const year = byId('year'); if (year) year.textContent = String(new Date().getFullYear());
}
init(); // o script tem "defer", então o HTML já está pronto aqui
