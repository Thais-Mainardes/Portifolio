/* Recursos extras: GitHub ao vivo, adesivos do jogo, janelas de projeto e ações de contato. */
(function (P: PortfolioNS) {
  const USER = 'Thais-Mainardes', EMAIL = 'thaismainardes0708@gmail.com', PHONE = '5541996595585', TOTAL_COINS = 57;
  const $ = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;

  /* ---------- Contato: WhatsApp e agendar (links já preenchidos, no idioma atual) ---------- */
  function setContactLinks(): void {
    const wa = $<HTMLAnchorElement>('btn-wa'), sc = $<HTMLAnchorElement>('btn-schedule');
    if (wa) wa.href = `https://wa.me/${PHONE}?text=${encodeURIComponent(P.t('wa.text'))}`;
    if (sc) sc.href = `mailto:${EMAIL}?subject=${encodeURIComponent(P.t('schedule.subject'))}&body=${encodeURIComponent(P.t('schedule.body'))}`;
  }

  /* ---------- Janelas de projeto: usa a imagem real se existir; senão, fica a prévia desenhada ---------- */
  function initDialogs(): void {
    document.querySelectorAll<HTMLElement>('[data-dialog]').forEach((b) => b.addEventListener('click', () => {
      const d = $<HTMLDialogElement>(b.dataset.dialog as string); if (d && typeof d.showModal === 'function') { d.showModal(); d.dataset.opener = b.dataset.dialog; }
    }));
    document.querySelectorAll<HTMLDialogElement>('dialog.pdialog').forEach((d) => {
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });          // clicar fora fecha
      const shot = d.querySelector<HTMLElement>('[data-shot]');
      if (shot && shot.dataset.shot) {
        const img = new Image(); img.alt = ''; img.src = shot.dataset.shot;
        img.onload = () => { shot.textContent = ''; shot.append(img); };                // só troca se a imagem existir
      }
    });
  }

  /* ---------- Adesivos liberados pelas moedas do jogo ---------- */
  function coins(): number { try { return Math.min(TOTAL_COINS, Math.max(0, parseInt(localStorage.getItem('game-coins-best') || '0', 10) || 0)); } catch { return 0; } }
  function renderUnlocks(): void {
    const n = coins(), c = $('unl-count');
    if (c) c.textContent = P.t('unl.count', { n, total: TOTAL_COINS });
    document.querySelectorAll<HTMLElement>('.unl').forEach((li) => {
      const need = parseInt(li.dataset.need || '0', 10), name = P.t(li.dataset.key as string), on = n >= need;
      li.classList.toggle('is-on', on);
      li.title = on ? name : P.t('unl.locked', { n: need });
      li.setAttribute('role', 'img'); li.setAttribute('aria-label', on ? name : P.t('unl.locked', { n: need }));
    });
  }

  /* ---------- GitHub ao vivo ---------- */
  interface Repo { language: string | null; stargazers_count: number; fork: boolean }
  interface Ev { created_at: string }
  const COLORS = ['#FFD60A', '#ff5fa2', '#8b7cf6', '#4cc9f0', '#7bd88f', '#ff9f43'];
  let ghData: { user: { public_repos: number; followers: number }; repos: Repo[]; events: Ev[] } | null = null;

  function paintGh(): void {
    const gh = $('gh'); if (!gh || !ghData) return;
    const { user, repos, events } = ghData;
    ($('gh-repos') as HTMLElement).textContent = String(user.public_repos);
    ($('gh-followers') as HTMLElement).textContent = String(user.followers);
    ($('gh-stars') as HTMLElement).textContent = String(repos.reduce((s, r) => s + r.stargazers_count, 0));
    const counter = $('repo-count'); if (counter) counter.textContent = P.t('gh.repocount', { n: user.public_repos });

    const count: Record<string, number> = {};
    repos.filter((r) => r.language && !r.fork).forEach((r) => { count[r.language as string] = (count[r.language as string] || 0) + 1; });
    const langs = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 6), total = langs.reduce((s, l) => s + l[1], 0) || 1;
    const bar = $('gh-bar') as HTMLElement, legend = $('gh-legend') as HTMLElement;
    bar.textContent = ''; legend.textContent = '';
    langs.forEach(([name, n], i) => {
      const seg = document.createElement('i'); seg.style.flex = String(n); seg.style.background = COLORS[i % COLORS.length]; bar.append(seg);
      const li = document.createElement('li'); li.innerHTML = `<b style="background:${COLORS[i % COLORS.length]}"></b>`; li.append(`${name} ${Math.round((n / total) * 100)}%`); legend.append(li);
    });
    bar.setAttribute('aria-label', langs.map(([n]) => n).join(', '));

    // mapa de calor: 13 semanas x 7 dias, colunas = semanas
    const heat = $('gh-heat') as HTMLElement; heat.textContent = '';
    const perDay: Record<string, number> = {}; events.forEach((e) => { const d = e.created_at.slice(0, 10); perDay[d] = (perDay[d] || 0) + 1; });
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const start = new Date(today); start.setDate(today.getDate() - today.getDay() - 12 * 7);
    let any = 0;
    for (let i = 0; i < 13 * 7; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i); if (d > today) break;
      const key = d.toISOString().slice(0, 10), n = perDay[key] || 0; any += n;
      const cell = document.createElement('i'); cell.className = 'l' + (n === 0 ? 0 : n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4);
      cell.title = P.t('gh.cell', { n, d: key }); heat.append(cell);
    }
    heat.setAttribute('aria-label', any ? P.t('gh.activity') : P.t('gh.noact'));
    gh.hidden = false; const fail = $('gh-fail'); if (fail) fail.hidden = true;
  }

  async function loadGh(): Promise<void> {
    const get = async <T>(url: string): Promise<T> => { const r = await fetch(url); if (!r.ok) throw new Error(`GitHub ${r.status}`); return r.json() as Promise<T>; };
    try {
      const base = `https://api.github.com/users/${USER}`;
      const [user, repos, events] = await Promise.all([
        get<{ public_repos: number; followers: number }>(base), get<Repo[]>(`${base}/repos?per_page=100`), get<Ev[]>(`${base}/events/public?per_page=100`).catch(() => [] as Ev[])]);
      ghData = { user, repos, events }; paintGh();
    } catch (err) {
      console.warn('GitHub indisponível:', err instanceof Error ? err.message : err);
      const fail = $('gh-fail'); if (fail) { fail.hidden = false; fail.textContent = ''; const a = document.createElement('a'); a.href = `https://github.com/${USER}`; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'github.com/' + USER; fail.append(P.t('gh.fail') + ' ', a); }
    }
  }

  function start(): void {
    initDialogs(); renderUnlocks(); setContactLinks(); void loadGh();
    P.onLang(() => { renderUnlocks(); setContactLinks(); paintGh(); const f = $('gh-fail'); if (f && !f.hidden) void loadGh(); });
    window.addEventListener('storage', renderUnlocks);
    document.querySelectorAll('[data-mode-go="pro"]').forEach((b) => b.addEventListener('click', renderUnlocks));
    window.addEventListener('message', (e) => { if (e.data && e.data.type === 'portfolio:switch') setTimeout(renderUnlocks, 50); });
  }
  start();
})((window.Portfolio = window.Portfolio || ({} as PortfolioNS)));
