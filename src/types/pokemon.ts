export type AppTheme = 'dark' | 'light' | 'pokedex';

export type AppTab = 'pokedex' | 'games' | 'moves' | 'settings';

export type PokemonTypeName =
  | 'normal'
  | 'fire'
  | 'water'
  | 'electric'
  | 'grass'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export type MoveDamageClass = 'physical' | 'special' | 'status';

export type MoveLearnMethod = 'level-up' | 'machine' | 'egg' | 'tutor';

export interface PokemonSummary {
  id: number;
  name: string;
  types: PokemonTypeName[];
  generation: number;
  spriteUrl: string;
  isOfflineSeed?: boolean;
}

export interface PokemonStat {
  key: 'hp' | 'attack' | 'defense' | 'special-attack' | 'special-defense' | 'speed';
  label: string;
  value: number;
}

export interface PokemonAbility {
  name: string;
  isHidden: boolean;
}

export interface GenerationSpriteEntry {
  id: string;
  generationLabel: string;
  gameLabel: string;
  normalUrl: string;
  shinyUrl: string | null;
  isPixelArt: boolean;
  isAnimated?: boolean;
}

export interface PokemonMoveRef {
  name: string;
  learnMethod: MoveLearnMethod;
  levelLearnedAt: number;
  type?: PokemonTypeName;
  damageClass?: MoveDamageClass;
  power?: number | null;
  accuracy?: number | null;
  pp?: number | null;
}

export interface EvolutionStage {
  id: number;
  name: string;
  spriteUrl: string;
  triggerLabel: string | null;
  evolvesTo: EvolutionStage[];
}

export interface PokemonEncounterLocation {
  id: string;
  versionSlug: string;
  versionLabel: string;
  versionColor: string;
  areaName: string;
  methodLabel: string;
  minLevel: number;
  maxLevel: number;
  chance: number;
}

export interface PokemonDetail extends PokemonSummary {
  heightDm: number; // decimeters
  weightHg: number; // hectograms
  flavorText: string;
  genus: string;
  stats: PokemonStat[];
  abilities: PokemonAbility[];
  generationSprites: GenerationSpriteEntry[];
  moves: PokemonMoveRef[];
  evolutionChain: EvolutionStage | null;
  encounters: PokemonEncounterLocation[];
  isEnriched?: boolean;
  cachedAt?: string;
}

export interface MoveEntry {
  id: number;
  name: string;
  type: PokemonTypeName;
  damageClass: MoveDamageClass;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  generation: number;
  effect: string;
  learnedByIds: number[];
  isOfflineSeed?: boolean;
}

export type GamePlatform =
  | 'Game Boy'
  | 'Game Boy Color'
  | 'Game Boy Advance'
  | 'Nintendo DS'
  | 'Nintendo 3DS'
  | 'Nintendo Switch';

export interface MainlineGame {
  id: string;
  title: string;
  generation: number;
  generationRoman: string;
  region: string;
  releaseYear: number;
  platform: GamePlatform;
  dexRange: string;
  accentColor: string;
  summary: string;
  highlights: string[];
  starterIds: number[];
  legendaryIds: number[];
}

export interface UserAppState {
  version: string;
  theme: AppTheme;
  favorites: number[];
  captured: Record<number, string>; // pokemonId -> local YYYY-MM-DD
  updatedAt: string;
}

export interface BackupPayload {
  app: 'DexPocket';
  schemaVersion: 1;
  exportedAt: string;
  data: UserAppState;
}

export interface CacheStats {
  pokemonCached: number;
  movesCached: number;
  dexIndexCount: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}
