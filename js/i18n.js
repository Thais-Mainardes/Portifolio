"use strict";
/* =====================================================
   I18N + PREFERÊNCIAS | idioma (PT/EN) e tema (escuro/claro)
   Como funciona:
   - O HTML é escrito em português e cada texto traduzível tem data-i18n="chave".
   - Ao carregar, guardamos o texto PT original de cada elemento.
   - Trocar para EN = trocar o conteúdo pelo texto do dicionário EN abaixo.
   - Textos que o JavaScript cria na hora (terminal, GitHub...) ficam em DYN, com PT e EN lado a lado.
   ===================================================== */
(function (P) {
    'use strict';
    /* ---------- Inglês dos textos que já estão no HTML ---------- */
    const EN = {
        'meta.title': 'Thais Mainardes | Software Engineer | SQL & Data | Full Stack',
        'nav.exp': 'Experience', 'nav.skills': 'Skills', 'nav.projects': 'Projects', 'nav.terminal': 'Terminal', 'nav.contact': 'Contact',
        'nav.cv': 'Résumé', 'nav.cta': 'Contact me',
        'tab.pro': 'Professional Portfolio', 'tab.game': 'Game Mode',
        'hero.title': 'Hi, I\'m<br>Thais Mainardes', 'hero.focus': 'Focus on',
        'bio.1': 'Nice to meet you! I\'m a <span class="ul">Software Engineer</span>: a Software Engineering student and Data &amp; AI intern at Renault do Brasil, with <strong>3 years of experience</strong> in IT.',
        'bio.2': 'I have experience with <span class="ul">SQL</span>, data analysis, process automation and <strong>Full Stack</strong> development with Java/Spring Boot, Node.js and React.',
        'sel.placeholder': 'View my projects', 'sel.projects': 'Projects', 'sel.exp': 'Experience and education', 'sel.skills': 'Skills', 'sel.about': 'About me',
        'cta.contact': 'Contact me', 'cta.cv': '📄 View résumé',
        'lbl.edu': 'Education', 'lbl.langs': 'Main languages', 'more.skills': 'see all skills ↓', 'lbl.exp': 'Experience', 'lbl.courses': 'Courses', 'lbl.idioms': 'Languages',
        'edu.1': 'Bachelor\'s in Software Engineering', 'edu.1s': 'In progress', 'edu.2': 'Technical degree in Systems Analysis and Development',
        'time.now': 'Present', 'time.2m': '2 months',
        'exp.1.role': 'Data &amp; AI Intern',
        'exp.1.b1': 'Analysis of supply chain and logistics flow data.',
        'exp.1.b2': 'Support for logistics processes, identifying bottlenecks and improvement opportunities.',
        'exp.1.b3': 'Dashboards in Power BI and Excel to track indicators.',
        'exp.1.b4': 'Process automation supported by AI tools (Microsoft Copilot).',
        'exp.2.role': 'IT Apprentice',
        'exp.2.b1': 'Development of internal systems for the IT department.',
        'exp.2.b2': 'Technical support for users, equipment and systems in an industrial environment (CVU).',
        'exp.3.role': 'IT Assistant',
        'exp.3.b1': 'Technical support for the company\'s users and computers.',
        'exp.3.b2': 'Operation of industrial paint machines.',
        'course.py': 'Python and Data', 'course.ai': 'Artificial Intelligence', 'course.logic': 'Logical Reasoning', 'status.progress': 'IN PROGRESS',
        'idiom.pt': 'Portuguese · <span class="ul">native</span>', 'idiom.en': 'English · <span class="ul">fluent</span>',
        'proof.cta': 'View repositories', 'btn.game': '🎮 Prefer to play? Open <strong>Game Mode</strong>',
        'stk.code': '// ready to code', 'stk.tag': 'SQL & Data · Full Stack',
        'unl.title': 'Game stickers', 'unl.hint': 'Collect coins in Game Mode to unlock them.',
        'sec.skills': 'Skills', 'skill.lang': 'Languages', 'skill.back': 'Back-end', 'skill.front': 'Front-end', 'skill.cloud': 'Cloud &amp; DevOps', 'skill.data': 'Data &amp; AI', 'skill.method': 'Methodologies',
        'sec.projects': 'Projects',
        'p.jarvis.desc': 'Personal artificial intelligence assistant in Python, in development.',
        'p.smart.desc': 'Inventory management system in HTML, CSS and JavaScript, with Python AI in development.',
        'p.port.desc': 'Responsive website in HTML, CSS and JavaScript (source in TypeScript), published on GitHub Pages, with projects, experience, contact and a game mode.',
        'btn.details': 'View details', 'btn.code': 'View code', 'btn.allrepos': 'View all repos', 'dlg.close': 'Close',
        'dlg.status': 'Status', 'dlg.stack': 'Stack', 'dlg.highlights': 'Highlights', 'dlg.preview': 'Preview', 'dlg.inprogress': 'In development', 'dlg.live': 'Live (you are on it!)',
        'jarvis.h1': 'Personal AI assistant built in Python.', 'jarvis.h2': 'Personal project, in development.',
        'smart.h1': 'Inventory management system.', 'smart.h2': 'Front-end in HTML, CSS and JavaScript.', 'smart.h3': 'An AI integration in Python is in development.',
        'port.h1': 'Pure HTML, CSS and JavaScript, with the source written in TypeScript.', 'port.h2': 'Two modes in one site: this professional portfolio and a pixel-art game (Canvas).', 'port.h3': 'Bilingual (PT/EN), light and dark themes, an interactive terminal and live GitHub data.',
        'gh.title': 'GitHub, live', 'gh.repos': 'repositories', 'gh.followers': 'followers', 'gh.stars': 'stars', 'gh.langs': 'Most used languages', 'gh.activity': 'Recent activity (last ~3 months)',
        'gh.less': 'less', 'gh.more': 'more',
        'term.lead': 'Prefer exploring by typing? Try <code>help</code>.', 'term.label': 'Command',
        'sec.contact': 'Contact', 'cv.strong': 'Download résumé', 'cv.small': 'Full résumé in PDF · opens in a new tab',
        'act.wa': 'Chat on WhatsApp', 'act.schedule': 'Schedule a chat', 'lbl.phone': 'Phone',
        'f.name': 'Your name', 'f.email': 'Your email', 'f.msg': 'Message', 'f.send': 'Send message',
        'aria.lang': 'Switch language to Portuguese', 'aria.theme': 'Switch between dark and light theme', 'aria.nav': 'Main', 'aria.skip': 'Skip to content', 'aria.goto': 'Go to a section', 'aria.mode': 'View mode', 'sec.terminal': 'Terminal',
    };
    /* ---------- Textos criados pelo JavaScript (PT e EN lado a lado) ---------- */
    const DYN = {
        'err.name': { pt: 'Digite seu nome.', en: 'Enter your name.' },
        'err.email': { pt: 'Digite um e-mail válido.', en: 'Enter a valid email.' },
        'err.msg': { pt: 'Escreva pelo menos 10 caracteres.', en: 'Write at least 10 characters.' },
        'mail.subject': { pt: 'Contato pelo portfólio - {name}', en: 'Contact from your portfolio - {name}' },
        'schedule.subject': { pt: 'Quero agendar uma conversa', en: 'I would like to schedule a chat' },
        'schedule.body': { pt: 'Olá, Thais! Vi seu portfólio e gostaria de agendar uma conversa.\n\nMelhores dias e horários:\n', en: 'Hi Thais! I saw your portfolio and would like to schedule a chat.\n\nBest days and times:\n' },
        'wa.text': { pt: 'Olá, Thais! Vi seu portfólio e gostaria de conversar.', en: 'Hi Thais! I saw your portfolio and would like to chat.' },
        'gh.repocount': { pt: '{n} repositórios públicos', en: '{n} public repositories' },
        'gh.fail': { pt: 'Não consegui carregar os dados do GitHub agora. Veja direto no perfil:', en: 'Could not load GitHub data right now. See it on the profile:' },
        'gh.noact': { pt: 'Sem atividade pública recente.', en: 'No recent public activity.' },
        'gh.cell': { pt: '{n} eventos em {d}', en: '{n} events on {d}' },
        'unl.count': { pt: '{n}/{total} moedas no Modo Game', en: '{n}/{total} coins in Game Mode' },
        'unl.locked': { pt: 'Bloqueado: colete {n} moedas', en: 'Locked: collect {n} coins' },
        'unl.s1': { pt: 'Café', en: 'Coffee' }, 'unl.s2': { pt: 'Foguete', en: 'Rocket' }, 'unl.s3': { pt: 'Troféu', en: 'Trophy' }, 'unl.s4': { pt: 'Coroa', en: 'Crown' },
        /* ----- terminal ----- */
        'term.welcome': { pt: "Bem-vinda(o) ao terminal da Thais! Digite 'help' para ver os comandos.", en: "Welcome to Thais's terminal! Type 'help' to see the commands." },
        'term.unknown': { pt: "comando não encontrado: {cmd}. Digite 'help'.", en: "command not found: {cmd}. Type 'help'." },
        'term.help.head': { pt: 'Comandos disponíveis:', en: 'Available commands:' },
        'term.c.help': { pt: 'lista os comandos', en: 'lists the commands' },
        'term.c.about': { pt: 'quem sou eu', en: 'who I am' },
        'term.c.skills': { pt: 'minhas habilidades', en: 'my skills' },
        'term.c.projects': { pt: 'meus projetos', en: 'my projects' },
        'term.c.experience': { pt: 'onde já trabalhei', en: 'where I have worked' },
        'term.c.education': { pt: 'formação e cursos', en: 'education and courses' },
        'term.c.contact': { pt: 'como falar comigo', en: 'how to reach me' },
        'term.c.cv': { pt: 'abre meu currículo (PDF)', en: 'opens my résumé (PDF)' },
        'term.c.github': { pt: 'abre meu GitHub', en: 'opens my GitHub' },
        'term.c.game': { pt: 'abre o Modo Game', en: 'opens Game Mode' },
        'term.c.lang': { pt: 'lang en | lang pt: troca o idioma', en: 'lang en | lang pt: switches language' },
        'term.c.theme': { pt: 'theme light | theme dark: troca o tema', en: 'theme light | theme dark: switches theme' },
        'term.c.clear': { pt: 'limpa a tela', en: 'clears the screen' },
        'term.about.1': { pt: 'Thais Mainardes | Software Engineer | SQL & Dados | Full Stack', en: 'Thais Mainardes | Software Engineer | SQL & Data | Full Stack' },
        'term.about.2': { pt: 'Estudante de Engenharia de Software e estagiária de Dados & IA na Renault do Brasil, com 3 anos de experiência em TI.', en: 'Software Engineering student and Data & AI intern at Renault do Brasil, with 3 years of IT experience.' },
        'term.about.3': { pt: 'Curitiba - PR · Português (nativo) · Inglês (fluente)', en: 'Curitiba - PR, Brazil · Portuguese (native) · English (fluent)' },
        'term.skills.lang': { pt: 'Linguagens', en: 'Languages' }, 'term.skills.back': { pt: 'Back-end', en: 'Back-end' }, 'term.skills.front': { pt: 'Front-end', en: 'Front-end' },
        'term.skills.cloud': { pt: 'Cloud & DevOps', en: 'Cloud & DevOps' }, 'term.skills.data': { pt: 'Dados & IA', en: 'Data & AI' }, 'term.skills.method': { pt: 'Metodologias', en: 'Methodologies' },
        'term.projects.jarvis': { pt: 'Jarvis – IA Pessoal: assistente de IA em Python (em desenvolvimento)', en: 'Jarvis – Personal AI: AI assistant in Python (in development)' },
        'term.projects.smart': { pt: 'Smart Stock Manager: gestão de estoque em HTML/CSS/JS, com IA em Python em desenvolvimento', en: 'Smart Stock Manager: inventory management in HTML/CSS/JS, Python AI in development' },
        'term.projects.port': { pt: 'Portfólio Pessoal: este site (HTML, CSS, JS/TypeScript, GitHub Pages)', en: 'Personal Portfolio: this site (HTML, CSS, JS/TypeScript, GitHub Pages)' },
        'term.exp.1': { pt: '09/2025 - Atual · Estagiária em Dados & IA · Renault do Brasil', en: '09/2025 - Present · Data & AI Intern · Renault do Brasil' },
        'term.exp.2': { pt: '2024 - 2025 · Aprendiz em Tecnologia da Informação · Renault do Brasil', en: '2024 - 2025 · IT Apprentice · Renault do Brasil' },
        'term.exp.3': { pt: '2 meses · Assistente de T.I. · Kingraf', en: '2 months · IT Assistant · Kingraf' },
        'term.edu.1': { pt: '2025 - 2028 · Bacharelado em Engenharia de Software (em andamento)', en: '2025 - 2028 · Bachelor\'s in Software Engineering (in progress)' },
        'term.edu.2': { pt: '2023 - 2025 · Técnico em Análise e Desenvolvimento de Sistemas', en: '2023 - 2025 · Technical degree in Systems Analysis and Development' },
        'term.edu.3': { pt: 'Cursos: Python e Dados (em andamento) · Inteligência Artificial 2025-2027 · Raciocínio Lógico 2023', en: 'Courses: Python and Data (in progress) · Artificial Intelligence 2025-2027 · Logical Reasoning 2023' },
        'term.cv.open': { pt: 'Abrindo o currículo em uma nova aba...', en: 'Opening the résumé in a new tab...' },
        'term.github.open': { pt: 'Abrindo o GitHub...', en: 'Opening GitHub...' },
        'term.game.open': { pt: 'Carregando o Modo Game... 🎮', en: 'Loading Game Mode... 🎮' },
        'term.lang.ok': { pt: 'Idioma: português.', en: 'Language: English.' },
        'term.lang.usage': { pt: 'uso: lang pt | lang en', en: 'usage: lang pt | lang en' },
        'term.theme.ok': { pt: 'Tema: {theme}.', en: 'Theme: {theme}.' },
        'term.theme.usage': { pt: 'uso: theme dark | theme light', en: 'usage: theme dark | theme light' },
        'term.whoami': { pt: 'visitante (mas pode virar colega de time 😉)', en: 'visitor (but could become a teammate 😉)' },
        'term.sudo.1': { pt: '[sudo] contratando Thais Mainardes...', en: '[sudo] hiring Thais Mainardes...' },
        'term.sudo.2': { pt: 'Permissão concedida! Me chame: ', en: 'Permission granted! Reach me: ' },
        'term.sudo.denied': { pt: 'sudo: tente "sudo hire-me" 😄', en: 'sudo: try "sudo hire-me" 😄' },
        'term.prompt': { pt: 'Digite um comando', en: 'Type a command' },
    };
    /* ---------- Motor ---------- */
    const ptDom = {};
    const listeners = [];
    let current = 'pt';
    const store = {
        get(k) { try {
            return localStorage.getItem(k);
        }
        catch {
            return null;
        } },
        set(k, v) { try {
            localStorage.setItem(k, v);
        }
        catch { /* sem storage: segue sem lembrar */ } },
    };
    function fill(s, vars) {
        return vars ? s.replace(/\{(\w+)\}/g, (_m, k) => (k in vars ? String(vars[k]) : `{${k}}`)) : s;
    }
    function t(key, vars) {
        const dyn = DYN[key];
        const raw = current === 'en' ? (EN[key] ?? (dyn && dyn.en)) : (ptDom[key] ?? (dyn && dyn.pt));
        return fill(raw ?? key, vars);
    }
    /* Guarda o português que está no HTML (uma única vez) */
    function collect() {
        document.querySelectorAll('[data-i18n]').forEach((el) => { const k = el.dataset.i18n; if (!(k in ptDom))
            ptDom[k] = el.innerHTML; });
        document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
            el.dataset.i18nAttr.split(';').forEach((pair) => { const [attr, k] = pair.split('='); if (!(k in ptDom))
                ptDom[k] = el.getAttribute(attr) ?? ''; });
        });
    }
    function apply() {
        document.documentElement.lang = current === 'en' ? 'en' : 'pt-BR';
        document.querySelectorAll('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
        document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
            el.dataset.i18nAttr.split(';').forEach((pair) => { const [attr, k] = pair.split('='); el.setAttribute(attr, t(k)); });
        });
        const title = t('meta.title');
        document.title = title === 'meta.title' ? document.title : title;
        const btn = document.getElementById('lang-toggle');
        if (btn) {
            btn.textContent = current === 'pt' ? 'EN' : 'PT';
            btn.setAttribute('aria-label', current === 'pt' ? 'Mudar idioma para inglês' : EN['aria.lang']);
        }
    }
    function setLang(l) {
        current = l;
        store.set('lang', l);
        apply();
        listeners.forEach((cb) => cb(l));
        // avisa o jogo (iframe) para trocar de idioma também
        const frame = document.getElementById('game-frame');
        if (frame && frame.contentWindow)
            frame.contentWindow.postMessage({ type: 'portfolio:lang', lang: l }, '*');
    }
    function setTheme(th) {
        document.documentElement.dataset.theme = th;
        store.set('theme', th);
        const btn = document.getElementById('theme-toggle');
        if (btn)
            btn.setAttribute('aria-pressed', String(th === 'light'));
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta)
            meta.setAttribute('content', th === 'light' ? '#f1ede2' : '#151518');
    }
    P.lang = () => current;
    P.t = t;
    P.setLang = setLang;
    P.onLang = (cb) => { listeners.push(cb); };
    P.setTheme = setTheme;
    P.EN = EN;
    P.DYN = DYN;
    /* Início: só mexe no DOM quando ele existe (os testes carregam este arquivo sem navegador) */
    if (typeof document !== 'undefined' && document.readyState !== 'loading')
        start();
    else if (typeof document !== 'undefined')
        document.addEventListener('DOMContentLoaded', start);
    function start() {
        collect();
        const saved = store.get('lang');
        current = saved === 'en' || saved === 'pt' ? saved : (navigator.language || 'pt').toLowerCase().startsWith('en') ? 'en' : 'pt';
        const th = store.get('theme');
        setTheme(th === 'light' ? 'light' : 'dark');
        apply();
        document.getElementById('lang-toggle')?.addEventListener('click', () => setLang(current === 'pt' ? 'en' : 'pt'));
        document.getElementById('theme-toggle')?.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'));
    }
})((window.Portfolio = window.Portfolio || {}));
