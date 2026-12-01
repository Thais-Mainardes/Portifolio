# Portfólio da Thais Mainardes

Site profissional (aba 💼) + o mesmo portfólio como **jogo pixel art** (aba 🎮).
Publicado no GitHub Pages: suba **todas** as pastas na raiz do repositório `Thais-Mainardes.github.io`.

## O que tem
- **PT / EN**: botão no menu (lembra a escolha; abre em inglês só se o navegador estiver em inglês). O jogo troca junto.
- **Tema claro/escuro** (botão ☀/☾, lembra a escolha).
- **Janelas de projeto** ("Ver detalhes"), com captura de tela opcional (`img/projetos/`, veja o LEIA-ME lá).
- **GitHub ao vivo**: repositórios, seguidores, estrelas, linguagens e atividade recente (API pública; se falhar, mostra o link do perfil).
- **Terminal interativo** (`help`, `about`, `skills`, `projects`, `contact`, `game`, `lang en`, `theme light`... e `sudo hire-me` 😉).
- **Contato**: WhatsApp, "Agendar conversa" (e-mail pronto), LinkedIn, formulário.
- **Prévia ao compartilhar o link** (Open Graph/Twitter, `assets/og-image.png`), favicon e JSON-LD.
- **Selos de curso** (troque `seal--progress` por `seal--done` quando concluir).
- **Adesivos liberados pelo jogo**: as moedas coletadas no Modo Game destravam adesivos no site (10/25/40/57).
- **Jogo**: Fase 1 (portfólio), **Fase 2 "Dados & IA"** (bugs para esmagar + chefe MEGA BUG), música chiptune (tecla M), conquistas, melhor tempo e moedas salvos no navegador.

## Tecnologias
| O quê | Com o quê |
|---|---|
| Código do site e do jogo | **TypeScript** (`src/`), compilado para JavaScript puro |
| Jogo | **Canvas 2D** (320×180 ampliado por inteiros), Web Audio (sons e música chiptune), pixel art desenhada em código |
| Layout | HTML5 semântico + **CSS moderno** (custom properties, container queries, `:has()`, `@property`, scroll-driven animations, `color-mix`) |
| Dados | API pública do GitHub |
| Qualidade | Testes com `node:test`, GitHub Actions (build + testes + deploy) |

## Estrutura
```
src/                 ← EDITE AQUI (TypeScript)
  js/        i18n.ts (idiomas/tema) · terminal.ts · features.ts (GitHub, adesivos, janelas) · script.ts
  game/js/   sprites, font, audio (+música), lang, progress (conquistas), enemies, data, ui, world, game
index.html  css/ (style.css + features.css)  js/        ← site (js/ é gerado de src/)
game/ (index.html, css/, js/)                           ← jogo (game/js/ é gerado de src/)
assets/  (currículo, favicon, og-image)   img/projetos/   tests/   .github/workflows/deploy.yml
```
Os `.js` já vêm compilados: o GitHub Pages **não** precisa de build.

## Mexendo no código
```bash
npm install      # instala o TypeScript (uma vez)
npm run build    # src/*.ts -> .js
npm run watch    # recompila ao salvar
npm run serve    # abre em http://localhost:8000
npm test         # compila + roda os testes
```
- Textos do site: `index.html` (português) + dicionário `EN` em `src/js/i18n.ts`. Textos do jogo: `src/game/js/data.ts` (`tr('pt','en')`).
- Cores: variáveis no topo de `css/style.css`; tema claro em `css/features.css`.

## Publicar com deploy automático (opcional)
No repositório: **Settings → Pages → Source: GitHub Actions**. A cada push na `main`, o workflow compila, testa e publica.
(Se preferir o jeito simples, deixe Source = "Deploy from a branch" e suba os arquivos como estão.)

## Jogo
Setas/A-D andar · Espaço/W pular · E/Enter/↓ abrir · M música · Esc fechar.
Fase 1: visite as 6 placas para abrir o castelo. Fase 2: pule **em cima** dos bugs; o MEGA BUG precisa de 3 pulos.
`index.html#jogo` abre direto no jogo.

## Checagem de qualidade
Contraste de cores (WCAG AA) conferido nos dois temas. Para a nota do Lighthouse, abra o site no Chrome → DevTools → Lighthouse.
