/* =====================================================
   DATA | o CONTEÚDO do jogo (textos do currículo), em PT e EN.
   tr('português', 'english') escolhe pelo idioma atual.
   Para mudar um texto, mexa só aqui.
   ===================================================== */
(function (G: GameNS) {
  'use strict';

  const tr = G.Lang.tr;
  const GITHUB_USER = 'Thais-Mainardes';
  const CV_PATH = '../assets/Curriculo_Thais_2026.pdf';
  const chips = (list: string[]): string => list.map((t) => `<span class="pchip">${t}</span>`).join('');

  /* ---------- Painéis de cada estação (retornam { title, html, mount? }) ---------- */
  function sobre(): GamePanel {
    return {
      title: 'LEVEL 01 - MEET THE PLAYER',
      html: `
        <h3>Hello!!</h3>
        <dl class="kv">
          <dt>${tr('Jogadora', 'Player')}:</dt><dd>Thais Mainardes</dd>
          <dt>${tr('Classe', 'Class')}:</dt><dd>Software Engineer | SQL &amp; ${tr('Dados', 'Data')} | Full Stack</dd>
          <dt>${tr('Local', 'Location')}:</dt><dd>Curitiba - PR</dd>
          <dt>${tr('Missão atual', 'Current quest')}:</dt><dd>${tr('Estagiária de Dados &amp; IA na Renault do Brasil', 'Data &amp; AI Intern at Renault do Brasil')}</dd>
          <dt>${tr('Idiomas', 'Languages')}:</dt><dd>${tr('Português (nativo) · Inglês (fluente)', 'Portuguese (native) · English (fluent)')}</dd>
        </dl>
        <p>${tr('Estudante de Engenharia de Software, com 3 anos de experiência na área de TI. Experiência com SQL, análise de dados, automação de processos e desenvolvimento Full Stack com Java/Spring Boot, Node.js e React.',
                'Software Engineering student with 3 years of experience in IT. Experience with SQL, data analysis, process automation and Full Stack development with Java/Spring Boot, Node.js and React.')}</p>
        <p>Let's start the game!</p>`,
    };
  }

  function habilidades(): GamePanel {
    return {
      title: 'WEAPONS & SKILLS MASTERY',
      html: `
        <h3>${tr('Linguagens', 'Languages')}</h3>${chips(['SQL', 'Python', 'Java', 'JavaScript', 'TypeScript', 'C#'])}
        <h3>Back-end</h3>${chips(['Spring Boot', 'Node.js', 'Express.js', tr('APIs REST', 'REST APIs'), tr('Microsserviços', 'Microservices')])}
        <h3>Front-end</h3>${chips(['React', 'HTML5', 'CSS3', 'Tailwind'])}
        <h3>Cloud &amp; DevOps</h3>${chips(['Azure', 'AWS', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Git', 'Grafana'])}
        <h3>${tr('Dados &amp; IA', 'Data &amp; AI')}</h3>${chips(['Power BI', 'Looker', 'Excel', 'Microsoft Copilot'])}
        <h3>${tr('Metodologias', 'Methodologies')}</h3>${chips(['Scrum', 'Agile'])}`,
    };
  }

  function formacao(): GamePanel {
    return {
      title: 'TRAINING LOG',
      html: `
        <div class="quest"><small>2025 - 2028 | ${tr('em andamento', 'in progress')}</small><strong>${tr('Bacharelado em Engenharia de Software', "Bachelor's in Software Engineering")}</strong></div>
        <div class="quest"><small>2023 - 2025</small><strong>${tr('Técnico em Análise e Desenvolvimento de Sistemas', 'Technical degree in Systems Analysis and Development')}</strong></div>
        <h3>${tr('Cursos', 'Courses')}</h3>
        ${chips([tr('Python e Dados | em andamento', 'Python and Data | in progress'), tr('Inteligência Artificial | 2025 - 2027', 'Artificial Intelligence | 2025 - 2027'), tr('Raciocínio Lógico | 2023', 'Logical Reasoning | 2023')])}`,
    };
  }

  function experiencia(): GamePanel {
    return {
      title: 'QUEST LOG',
      html: `
        <div class="quest"><small>09/2025 - ${tr('Atual', 'Present')}</small><strong>${tr('Estagiária em Dados &amp; IA', 'Data &amp; AI Intern')}</strong>
          <small>Renault do Brasil</small>${tr('Análise de dados da cadeia de suprimentos e de fluxos logísticos, dashboards em Power BI e Excel, e automação de processos com Microsoft Copilot.',
                                                'Supply chain and logistics flow data analysis, Power BI and Excel dashboards, and process automation with Microsoft Copilot.')}</div>
        <div class="quest"><small>2024 - 2025</small><strong>${tr('Aprendiz em Tecnologia da Informação', 'IT Apprentice')}</strong>
          <small>Renault do Brasil</small>${tr('Desenvolvimento de sistemas internos e suporte técnico em ambiente industrial (CVU).', 'Internal systems development and technical support in an industrial environment (CVU).')}</div>
        <div class="quest"><small>${tr('2 meses', '2 months')}</small><strong>${tr('Assistente de T.I.', 'IT Assistant')}</strong>
          <small>Kingraf</small>${tr('Suporte técnico a usuários e computadores, e operação de máquinas industriais de tintas.', 'Technical support for users and computers, and operation of industrial ink machines.')}</div>`,
    };
  }

  /* Projetos: os mesmos do currículo. Só entra link do que tem repositório confirmado. */
  function projetos(): GamePanel {
    return {
      title: 'MISSIONS',
      html: `
        <div class="mission"><strong>Jarvis – ${tr('IA Pessoal', 'Personal AI')}</strong>
          <p>${tr('Assistente de inteligência artificial pessoal em Python, em desenvolvimento.', 'Personal artificial intelligence assistant in Python, in development.')}</p></div>
        <div class="mission"><strong>Smart Stock Manager</strong>
          <p>${tr('Sistema de gestão de estoque em HTML, CSS e JavaScript, com IA em Python em desenvolvimento.', 'Inventory management system in HTML, CSS and JavaScript, with Python AI in development.')}</p>
          <a href="https://github.com/${GITHUB_USER}/Smart-stock-manager" target="_blank" rel="noopener">${tr('Ver código', 'View code')}</a></div>
        <div class="mission"><strong>${tr('Portfólio Pessoal', 'Personal Portfolio')}</strong>
          <p>${tr('Site responsivo em HTML, CSS e JavaScript (código em TypeScript), publicado no GitHub Pages, com projetos, experiência, contato e este jogo. (Você está nele!)',
                  'Responsive site in HTML, CSS and JavaScript (code in TypeScript), published on GitHub Pages, with projects, experience, contact and this game. (You are in it!)')}</p></div>
        <a class="big-cv" href="https://github.com/${GITHUB_USER}?tab=repositories" target="_blank" rel="noopener">${tr('Ver todos os repos', 'See all repos')}</a>`,
    };
  }

  function contato(): GamePanel {
    return {
      title: 'SAVE POINT - ' + tr('CONTATO', 'CONTACT'),
      html: `
        <a class="big-cv" href="${CV_PATH}" target="_blank" rel="noopener">${tr('Baixar CV (PDF)', 'Download résumé (PDF)')}</a>
        <h3>${tr('Me chame!', 'Get in touch!')}</h3>
        <div class="links">
          <a href="mailto:thaismainardes0708@gmail.com">E-mail: thaismainardes0708@gmail.com</a>
          <a href="tel:+5541996595585">${tr('Telefone', 'Phone')}: (41) 9 9659-5585</a>
          <a href="https://wa.me/5541996595585" target="_blank" rel="noopener">WhatsApp: (41) 9 9659-5585</a>
          <a href="https://www.linkedin.com/in/thais-mainardes" target="_blank" rel="noopener">LinkedIn: in/thais-mainardes</a>
          <a href="https://github.com/${GITHUB_USER}?tab=repositories" target="_blank" rel="noopener">GitHub: ${GITHUB_USER}</a>
        </div>`,
    };
  }

  /* ---------- Estações no mapa (x = posição no mundo, em pixels). "label" troca com o idioma. ---------- */
  const stations: Station[] = [
    { id: 'sobre',       get label() { return tr('SOBRE', 'ABOUT'); },             icon: 'heart',  color: '#ff4fa3', x: 400,  build: sobre },
    { id: 'habilidades', get label() { return tr('HABILIDADES', 'SKILLS'); },      icon: 'star',   color: '#ffd60a', x: 740,  build: habilidades },
    { id: 'formacao',    get label() { return tr('FORMAÇÃO', 'EDUCATION'); },      icon: 'cap',    color: '#7dffb0', x: 1080, build: formacao },
    { id: 'projetos',    get label() { return tr('PROJETOS', 'PROJECTS'); },       icon: 'rocket', color: '#8b7bff', x: 1420, build: projetos },
    { id: 'experiencia', get label() { return tr('EXPERIÊNCIA', 'EXPERIENCE'); },  icon: 'flag',   color: '#ff9ad1', x: 1760, build: experiencia },
    { id: 'contato',     get label() { return tr('CONTATO', 'CONTACT'); },         icon: 'mail',   color: '#4ad8ff', x: 2100, build: contato },
  ];

  /* ---------- FASE 2: Dados & IA (plataformas, moedas e inimigos) ---------- */
  const l2: Level2Data = {
    worldW: 2400,
    platforms: [
      { x: 300, y: 116, w: 48 }, { x: 420, y: 96, w: 32 }, { x: 640, y: 112, w: 64 }, { x: 780, y: 88, w: 32 },
      { x: 980, y: 116, w: 48 }, { x: 1100, y: 92, w: 48 }, { x: 1340, y: 114, w: 64 }, { x: 1470, y: 88, w: 32 },
      { x: 1700, y: 116, w: 48 }, { x: 1820, y: 92, w: 32 },
    ],
    arcs: [[190, 3], [520, 3], [880, 3], [1210, 3], [1580, 3], [1930, 3]],
    bugs: [
      { x: 540, min: 470, max: 620 }, { x: 860, min: 800, max: 940 }, { x: 1060, min: 1010, max: 1160 },
      { x: 1250, min: 1190, max: 1320 }, { x: 1600, min: 1530, max: 1690 }, { x: 1900, min: 1850, max: 1990 },
      { x: 660, min: 644, max: 694, y: 112 },       // este patrulha em cima de uma plataforma
    ],
    boss: { x: 2200, min: 2060, max: 2340 },
    trophyX: 2330,
  };

  G.DATA = { stations, CV_PATH, GITHUB_USER, castleX: 2480, worldW: 2700, l2 };
})((window.Game = window.Game || ({} as GameNS)));
