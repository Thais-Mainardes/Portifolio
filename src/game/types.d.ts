/* =====================================================
   TIPOS DO JOGO (só existem no TypeScript; somem na compilação).
   Eles descrevem o "contrato" entre os módulos: quem usa
   G.World sabe exatamente o que ele oferece.
   ===================================================== */
type Ctx = CanvasRenderingContext2D;
type Cnv = HTMLCanvasElement;
type IconName = 'heart' | 'star' | 'cap' | 'rocket' | 'flag' | 'mail' | 'trophy';
type FrameKind = 'idle' | 'blink' | 'walkA' | 'walkB' | 'jump';
type CatKind = 'idleA' | 'idleB' | 'walkA' | 'walkB';
type Align = 'left' | 'center' | 'right';

interface GamePanel { title: string; html: string; mount?: (body: HTMLElement) => void }
interface Station { id: string; readonly label: string; icon: IconName; color: string; x: number; build: () => GamePanel }
interface Platform { x: number; y: number; w: number }
interface Coin { x: number; y: number; got: boolean }
interface HudState { visited: number; stations: number; coins: number; totalCoins: number; level?: 1 | 2; hearts?: number; barMax?: number }
interface WinButton { label: string; cls?: string; href?: string; onClick?: () => void }
interface WinOptions { title: string; html?: string; okLabel?: string; extra?: WinButton[]; mount?: (body: HTMLElement) => void; onClose?: () => void }

interface SpritesNS {
  C: Record<string, string>;
  make(w: number, h: number): [Cnv, Ctx];
  R(x: Ctx, px: number, py: number, w: number, h: number, col: string): void;
  rng(seed: number): () => number;
  player: Record<FrameKind, Cnv>;
  cat: Record<CatKind, Cnv>;
  icon(name: IconName, color: string): Cnv;
  clouds: Cnv[];
  moon: Cnv; moonGlow: Cnv; skyline: Cnv; skylineFar: Cnv; tree: Cnv; lamp: Cnv; bush: Cnv; ground: Cnv; platform: Cnv;
  PAD: number;
}
interface FontNS { draw(ctx: Ctx, str: string, x: number, y: number, color: string, align?: Align, noShadow?: boolean): void; width(str: string): number }
interface MusicNS { play(track: number): void; stop(): void; pause(): void; resume(): void; isOn(): boolean; setOn(v: boolean): void }
interface AudioNS { unlock(): void; isOn(): boolean; setOn(v: boolean): void; jump(): void; coin(): void; open(): void; close(): void; locked(): void; win(): void; stomp(): void; hurt(): void; boom(): void; music: MusicNS }
interface LangNS { get(): 'pt' | 'en'; tr(pt: string, en: string): string; set(l: 'pt' | 'en'): void; onChange(cb: (l: 'pt' | 'en') => void): void; apply(): void }
interface AchDef { id: string; name: () => string; desc: () => string }
interface ProgressNS { defs: AchDef[]; has(id: string): boolean; unlock(id: string): string | null; count(): number; bestTime(): number | null; saveTime(sec: number): boolean; bestCoins(): number; saveCoins(n: number): void; fmt(sec: number): string; reset(): void }
interface EnemiesNS { bug: Cnv[]; boss: Cnv[]; bossHit: Cnv[] }
interface Level2Data { worldW: number; platforms: Platform[]; arcs: [number, number][]; bugs: { x: number; min: number; max: number; y?: number }[]; boss: { x: number; min: number; max: number }; trophyX: number }
interface DataNS { stations: Station[]; CV_PATH: string; GITHUB_USER: string; castleX: number; worldW: number; l2: Level2Data }
interface UINS { refresh(): void; openWindow(o: WinOptions): void; close(): void; isOpen(): boolean; toast(msg: string, ms?: number): void; updateHud(s: HudState): void }
interface WorldNS {
  W: number; H: number; GROUND: number;
  setLevel(n: 1 | 2): void;
  drawTrophy(ctx: Ctx, x: number, cam: number, t: number, near: boolean): void;
  platforms: Platform[]; coins: Coin[];
  drawBackdrop(ctx: Ctx, cam: number, t: number): void;
  drawGround(ctx: Ctx, cam: number, t: number): void;
  drawDecor(ctx: Ctx, cam: number, t: number): void;
  drawPlatforms(ctx: Ctx, cam: number): void;
  drawCoins(ctx: Ctx, cam: number, t: number): void;
  drawStation(ctx: Ctx, st: Station, cam: number, t: number, near: boolean, visited: boolean): void;
  drawCastle(ctx: Ctx, cam: number, t: number, unlocked: boolean, near: boolean): void;
  drawFireflies(ctx: Ctx, cam: number, t: number): void;
  drawVignette(ctx: Ctx): void;
  text(ctx: Ctx, str: string, x: number, y: number, color: string, align?: Align, noShadow?: boolean): void;
  prompt(ctx: Ctx, x: number, y: number, label: string): void;
}
interface GameNS {
  Sprites: SpritesNS; Font: FontNS; Audio: AudioNS; DATA: DataNS; UI: UINS; World: WorldNS; Lang: LangNS; Progress: ProgressNS; Enemies: EnemiesNS;
  debug?: Record<string, unknown>;
}
interface Window { Game: GameNS; webkitAudioContext?: typeof AudioContext }
