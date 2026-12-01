/* Terminal interativo. run() é uma função pura (texto -> linhas): fácil de testar sem navegador. */
(function (P: PortfolioNS) {
  const EMAIL = 'thaismainardes0708@gmail.com';
  const L = (text: string, extra?: Partial<TermLine>): TermLine => ({ text, ...extra });
  const T = (k: string, v?: Record<string, string | number>): string => P.t(k, v);

  const COMMANDS = ['help', 'about', 'skills', 'projects', 'experience', 'education', 'contact', 'cv', 'github', 'game', 'lang', 'theme', 'clear', 'whoami', 'sudo'];
  // apelidos em português
  const ALIAS: Record<string, string> = { sobre: 'about', projetos: 'projects', experiencia: 'experience', 'experiência': 'experience', formacao: 'education', 'formação': 'education', contato: 'contact', habilidades: 'skills', ajuda: 'help', limpar: 'clear', idioma: 'lang', tema: 'theme' };

  function run(input: string): TermResult {
    const parts = input.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return { lines: [] };
    const raw = parts[0].toLowerCase();
    const cmd = ALIAS[raw] ?? raw;
    const arg = (parts[1] || '').toLowerCase();

    switch (cmd) {
      case 'help': {
        const rows = COMMANDS.filter((c) => c !== 'sudo' && c !== 'whoami').map((c) => L(`  ${c.padEnd(11)} ${T('term.c.' + (c === 'experience' ? 'experience' : c === 'education' ? 'education' : c))}`));
        return { lines: [L(T('term.help.head'), { cls: 'term__h' }), ...rows] };
      }
      case 'about': return { lines: [L(T('term.about.1'), { cls: 'term__h' }), L(T('term.about.2')), L(T('term.about.3'))] };
      case 'skills': return { lines: [
        L(`${T('term.skills.lang')}: SQL, Python, Java, JavaScript, TypeScript, C#`),
        L(`${T('term.skills.back')}: Spring Boot, Node.js, Express.js, REST, Microservices`),
        L(`${T('term.skills.front')}: React, HTML5, CSS3, Tailwind`),
        L(`${T('term.skills.cloud')}: Azure, AWS, Docker, Kubernetes, Terraform, CI/CD, Git, Grafana`),
        L(`${T('term.skills.data')}: Power BI, Looker, Excel, Microsoft Copilot`),
        L(`${T('term.skills.method')}: Scrum, Agile`)] };
      case 'projects': return { lines: [L(T('term.projects.jarvis')), L(T('term.projects.smart'), { href: 'https://github.com/Thais-Mainardes/Smart-stock-manager' }), L(T('term.projects.port'))] };
      case 'experience': return { lines: [L(T('term.exp.1')), L(T('term.exp.2')), L(T('term.exp.3'))] };
      case 'education': return { lines: [L(T('term.edu.1')), L(T('term.edu.2')), L(T('term.edu.3'))] };
      case 'contact': return { lines: [L(`E-mail: ${EMAIL}`, { href: `mailto:${EMAIL}` }), L('LinkedIn: in/thais-mainardes', { href: 'https://www.linkedin.com/in/thais-mainardes' }), L('GitHub: Thais-Mainardes', { href: 'https://github.com/Thais-Mainardes' }), L('WhatsApp: (41) 9 9659-5585', { href: 'https://wa.me/5541996595585' })] };
      case 'cv': return { lines: [L(T('term.cv.open'))], action: 'cv' };
      case 'github': return { lines: [L(T('term.github.open'))], action: 'github' };
      case 'game': return { lines: [L(T('term.game.open'))], action: 'game' };
      case 'lang':
        if (arg === 'pt' || arg === 'en') return { lines: [L(P.DYN ? P.DYN['term.lang.ok'][arg] : '')], action: arg === 'pt' ? 'lang:pt' : 'lang:en' };
        return { lines: [L(T('term.lang.usage'))] };
      case 'theme':
        if (arg === 'dark' || arg === 'light') return { lines: [L(T('term.theme.ok', { theme: arg }))], action: arg === 'dark' ? 'theme:dark' : 'theme:light' };
        return { lines: [L(T('term.theme.usage'))] };
      case 'clear': return { lines: [], action: 'clear' };
      case 'whoami': return { lines: [L(T('term.whoami'))] };
      case 'sudo':
        if (arg === 'hire-me') return { lines: [L(T('term.sudo.1')), L(T('term.sudo.2') + EMAIL, { href: `mailto:${EMAIL}` })] };
        return { lines: [L(T('term.sudo.denied'))] };
      default: return { lines: [L(T('term.unknown', { cmd: parts[0] }))] };
    }
  }
  P.run = run;
  P.commands = COMMANDS;

  /* ---------- Interface (só no navegador) ---------- */
  if (typeof document === 'undefined') return;
  const out = document.getElementById('term-out'), form = document.getElementById('term-form') as HTMLFormElement | null, input = document.getElementById('term-in') as HTMLInputElement | null;
  if (!out || !form || !input) return;
  const history: string[] = []; let hi = 0;

  function print(lines: TermLine[]): void {
    (out as HTMLElement).append(...lines.map((l) => {
      const p = document.createElement(l.href ? 'a' : 'p') as HTMLElement;
      p.className = 'term__line ' + (l.cls || ''); p.textContent = l.text;
      if (l.href) { (p as HTMLAnchorElement).href = l.href; if (l.href.startsWith('http')) { (p as HTMLAnchorElement).target = '_blank'; (p as HTMLAnchorElement).rel = 'noopener'; } }
      return p;
    }));
    (out as HTMLElement).scrollTop = (out as HTMLElement).scrollHeight;
  }
  function exec(text: string): void {
    const cmd = document.createElement('p'); cmd.className = 'term__line term__cmd'; cmd.textContent = '$ ' + text; (out as HTMLElement).append(cmd);
    const r = run(text); print(r.lines);
    switch (r.action) {
      case 'clear': (out as HTMLElement).textContent = ''; break;
      case 'cv': window.open('assets/Curriculo_Thais_2026.pdf', '_blank', 'noopener'); break;
      case 'game': (document.querySelector('.modetab[data-mode-go="game"]') as HTMLElement | null)?.click(); break;
      case 'lang:pt': P.setLang('pt'); break;
      case 'lang:en': P.setLang('en'); break;
      case 'theme:dark': P.setTheme('dark'); break;
      case 'theme:light': P.setTheme('light'); break;
      default: if (r.action === 'github') window.open('https://github.com/Thais-Mainardes', '_blank', 'noopener');
    }
  }
  print([L(T('term.welcome'))]);
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = (input as HTMLInputElement).value; if (v.trim()) { history.push(v); hi = history.length; } exec(v); (input as HTMLInputElement).value = ''; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = history[hi]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(history.length, hi + 1); input.value = history[hi] ?? ''; }
    else if (e.key === 'Tab') { e.preventDefault(); const m = COMMANDS.filter((c) => c.startsWith(input.value.toLowerCase())); if (m.length === 1) input.value = m[0]; }
  });
  document.querySelectorAll<HTMLElement>('#term-quick [data-cmd]').forEach((b) => b.addEventListener('click', () => exec(b.dataset.cmd as string)));
})((window.Portfolio = window.Portfolio || ({} as PortfolioNS)));
