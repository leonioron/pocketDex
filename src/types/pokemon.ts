export type AppTheme = 'dark' | 'light' | 'pokedex';

export type AppTab = 'pokedex' | 'team' | 'moves' | 'settings';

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

export interface TeamMember {
  slotId: string;
  pokemonId: number;
  nickname: string;
  level: number;
  selectedMoves: string[];
  notes: string;
  addedAt: string; // local YYYY-MM-DD
}

export interface UserAppState {
  version: string;
  theme: AppTheme;
  favorites: number[];
  captured: Record<number, string>; // pokemonId -> local YYYY-MM-DD
  team: TeamMember[];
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
