/* Tipos compartilhados do site (somem na compilação). */
type Lang = 'pt' | 'en';
type Theme = 'dark' | 'light';
interface TermLine { text: string; href?: string; cls?: string }
interface TermResult { lines: TermLine[]; action?: 'clear' | 'game' | 'cv' | 'github' | 'lang:pt' | 'lang:en' | 'theme:dark' | 'theme:light' }
interface PortfolioNS {
  lang(): Lang;
  t(key: string, vars?: Record<string, string | number>): string;
  setLang(l: Lang): void;
  onLang(cb: (l: Lang) => void): void;
  setTheme(t: Theme): void;
  run?: (input: string) => TermResult;
  commands?: string[];
  EN?: Record<string, string>;
  DYN?: Record<string, { pt: string; en: string }>;
}
interface Window { Portfolio: PortfolioNS }
