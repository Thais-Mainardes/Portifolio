// Testes do site (rodam com: npm test). Não precisam de navegador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

/* Carrega os scripts do site num "navegador falso" (sem document: só a lógica pura roda) */
function loadSite() {
  const ctx = { window: {}, console };
  vm.createContext(ctx);
  for (const f of ['js/i18n.js', 'js/terminal.js']) vm.runInContext(read(f), ctx, { filename: f });
  return ctx.window.Portfolio;
}

test('toda chave data-i18n do HTML tem tradução em inglês', () => {
  const P = loadSite();
  const html = read('index.html');
  const keys = new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) m[1].split(';').forEach((p) => keys.add(p.split('=')[1]));
  assert.ok(keys.size > 50, 'esperava muitas chaves');
  const missing = [...keys].filter((k) => !(k in P.EN));
  assert.deepEqual(missing, [], 'faltam no dicionário EN: ' + missing.join(', '));
});

test('textos dinâmicos têm PT e EN preenchidos', () => {
  const P = loadSite();
  for (const [k, v] of Object.entries(P.DYN)) {
    assert.ok(v.pt && v.pt.trim(), `${k}: falta pt`);
    assert.ok(v.en && v.en.trim(), `${k}: falta en`);
    const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
    assert.equal(vars(v.pt), vars(v.en), `${k}: variáveis diferentes entre PT e EN`);
  }
});

test('terminal: comandos conhecidos respondem e o desconhecido avisa', () => {
  const P = loadSite();
  for (const c of P.commands.filter((c) => c !== 'clear' && c !== 'sudo')) {
    const r = P.run(c);
    assert.ok(r.lines.length > 0 || r.action, `comando ${c} sem resposta`);
  }
  assert.match(P.run('help').lines.map((l) => l.text).join('\n'), /skills/);
  assert.match(P.run('foo').lines[0].text, /foo/);
  assert.equal(P.run('clear').action, 'clear');
  assert.equal(P.run('theme light').action, 'theme:light');
  assert.equal(P.run('lang en').action, 'lang:en');
  assert.equal(P.run('lang xx').action, undefined);
  assert.equal(P.run('  PROJETOS ').lines.length, 3, 'apelido em português e maiúsculas');
  assert.ok(P.run('sudo hire-me').lines.some((l) => l.href && l.href.startsWith('mailto:')));
  assert.equal(P.run('').lines.length, 0);
});

test('links e arquivos locais referenciados existem', () => {
  for (const page of ['index.html', 'game/index.html']) {
    const dir = path.dirname(path.join(root, page));
    const html = read(page);
    const refs = [...html.matchAll(/(?:href|src|data-src|data-shot)="([^"#:?]+(?:\.[a-z0-9]+))"/gi)].map((m) => m[1]);
    for (const r of refs) {
      if (/^(https?:|mailto:|tel:|\/\/)/.test(r)) continue;
      if (r.startsWith('img/projetos/')) continue;     // capturas opcionais: a janela mostra uma prévia desenhada se faltar
      assert.ok(fs.existsSync(path.join(dir, r)), `${page} aponta para ${r}, que não existe`);
    }
  }
});

test('o currículo do site é o mesmo usado no jogo', () => {
  assert.ok(fs.existsSync(path.join(root, 'assets/Curriculo_Thais_2026.pdf')));
  assert.match(read('game/js/data.js'), /Curriculo_Thais_2026\.pdf/);
});

test('jogo: todo texto data-pt tem data-en', () => {
  const html = read('game/index.html');
  for (const m of html.matchAll(/<[^>]*\bdata-pt(?:-aria)?="[^"]*"[^>]*>/g)) {
    const tag = m[0];
    if (/data-pt="/.test(tag)) assert.match(tag, /data-en="/, 'sem data-en em: ' + tag.slice(0, 80));
    if (/data-pt-aria="/.test(tag)) assert.match(tag, /data-en-aria="/, 'sem data-en-aria em: ' + tag.slice(0, 80));
  }
});

test('SEO: meta tags essenciais e imagem de compartilhamento', () => {
  const html = read('index.html');
  for (const needle of ['og:title', 'og:image', 'twitter:card', 'name="description"', 'application/ld+json', 'rel="canonical"']) assert.ok(html.includes(needle), 'falta ' + needle);
  assert.ok(fs.existsSync(path.join(root, 'assets/og-image.png')));
  assert.ok(fs.existsSync(path.join(root, 'assets/favicon.svg')));
  JSON.parse(html.match(/application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)[1]);   // JSON-LD válido
});

test('acessibilidade básica: lang, h1 único, imagens com alt, botões com nome', () => {
  const html = read('index.html');
  assert.match(html, /<html lang="pt-BR">/);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) assert.match(m[0], /\balt=/);
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
    const named = /aria-label=/.test(m[1]) || m[2].replace(/<[^>]*>/g, '').trim().length > 0;
    assert.ok(named, 'botão sem nome acessível: ' + m[0].slice(0, 80));
  }
});

test('todo TypeScript tem o JavaScript compilado correspondente', () => {
  // cada src/**/*.ts (menos .d.ts) precisa ter o .js correspondente (o GitHub Pages serve os .js prontos)
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const ts of walk(path.join(root, 'src')).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'))) {
    const js = path.join(root, path.relative(path.join(root, 'src'), ts)).replace(/\.ts$/, '.js');
    assert.ok(fs.existsSync(js), `falta compilar ${path.relative(root, ts)} (rode: npm run build)`);
  }
});

/* ---- Lógica do jogo que não depende de canvas: conquistas, recordes e idioma ---- */
function loadGameLogic(lang = 'pt') {
  const store = { lang };
  const localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
  const document = { documentElement: {}, querySelectorAll: () => [] };
  const win = { Game: {}, addEventListener() {}, localStorage };
  const ctx = { window: win, document, localStorage, navigator: { language: 'pt-BR' }, console };
  vm.createContext(ctx);
  for (const f of ['game/js/lang.js', 'game/js/progress.js']) vm.runInContext(read(f), ctx, { filename: f });
  return { G: win.Game, store };
}

test('jogo: conquista só avisa na primeira vez e fica salva', () => {
  const { G, store } = loadGameLogic();
  assert.equal(G.Progress.unlock('first-coin'), 'PRIMEIRA MOEDA');
  assert.equal(G.Progress.unlock('first-coin'), null);
  assert.equal(G.Progress.unlock('nao-existe'), null);
  assert.deepEqual(JSON.parse(store['game-ach']), ['first-coin']);
  assert.equal(G.Progress.count(), 1);
});

test('jogo: melhor tempo e moedas só sobem quando melhoram', () => {
  const { G, store } = loadGameLogic();
  assert.equal(G.Progress.saveTime(120), true);
  assert.equal(G.Progress.saveTime(150), false);
  assert.equal(G.Progress.saveTime(90), true);
  assert.equal(G.Progress.bestTime(), 90);
  G.Progress.saveCoins(20); G.Progress.saveCoins(10);
  assert.equal(store['game-coins-best'], '20');          // o site lê esta chave para liberar adesivos
  assert.equal(G.Progress.fmt(75), '1:15');
});

test('jogo: idioma vem do mesmo "lang" do site', () => {
  assert.equal(loadGameLogic('en').G.Lang.tr('oi', 'hi'), 'hi');
  assert.equal(loadGameLogic('pt').G.Lang.tr('oi', 'hi'), 'oi');
  const { G } = loadGameLogic('pt'); G.Lang.set('en');
  assert.equal(G.Progress.defs[0].name(), 'FIRST COIN');
});
