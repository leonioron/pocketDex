import type { PokemonTypeName } from '../types/pokemon';

export interface TypeMeta {
  name: PokemonTypeName;
  labelPt: string;
  color: string;
  cardBg: string;
  badgeBg: string;
}

export const POKEMON_TYPES: TypeMeta[] = [
  { name: 'normal', labelPt: 'Normal', color: '#9CA3AF', cardBg: '#8A93A2', badgeBg: '#7C8594' },
  { name: 'fire', labelPt: 'Fogo', color: '#F97316', cardBg: '#EB8F52', badgeBg: '#B9252D' },
  { name: 'water', labelPt: 'Água', color: '#3B82F6', cardBg: '#5EAED1', badgeBg: '#2556D1' },
  { name: 'electric', labelPt: 'Elétrico', color: '#EAB308', cardBg: '#DFB645', badgeBg: '#C49415' },
  { name: 'grass', labelPt: 'Planta', color: '#22C55E', cardBg: '#62A885', badgeBg: '#2E8555' },
  { name: 'ice', labelPt: 'Gelo', color: '#38BDF8', cardBg: '#63B7DC', badgeBg: '#4DAAD6' },
  { name: 'fighting', labelPt: 'Lutador', color: '#DC2626', cardBg: '#C85E51', badgeBg: '#A63A2E' },
  { name: 'poison', labelPt: 'Venenoso', color: '#A855F7', cardBg: '#4F8B96', badgeBg: '#7E3FA8' },
  { name: 'ground', labelPt: 'Terra', color: '#CA8A04', cardBg: '#C99E59', badgeBg: '#9E7330' },
  { name: 'flying', labelPt: 'Voador', color: '#818CF8', cardBg: '#889AC4', badgeBg: '#7890B2' },
  { name: 'psychic', labelPt: 'Psíquico', color: '#EC4899', cardBg: '#D46D95', badgeBg: '#B84273' },
  { name: 'bug', labelPt: 'Inseto', color: '#84CC16', cardBg: '#83AE56', badgeBg: '#608A32' },
  { name: 'rock', labelPt: 'Pedra', color: '#A16207', cardBg: '#B39964', badgeBg: '#8C7341' },
  { name: 'ghost', labelPt: 'Fantasma', color: '#6366F1', cardBg: '#7265A8', badgeBg: '#55478C' },
  { name: 'dragon', labelPt: 'Dragão', color: '#7C3AED', cardBg: '#6972C4', badgeBg: '#5144B8' },
  { name: 'dark', labelPt: 'Sombrio', color: '#64748B', cardBg: '#4C566A', badgeBg: '#374151' },
  { name: 'steel', labelPt: 'Aço', color: '#94A3B8', cardBg: '#7A8FA6', badgeBg: '#5D728A' },
  { name: 'fairy', labelPt: 'Fada', color: '#F472B6', cardBg: '#D689B0', badgeBg: '#BA5F8E' },
];

export const TYPE_META_MAP: Record<PokemonTypeName, TypeMeta> = POKEMON_TYPES.reduce(
  (acc, item) => {
    acc[item.name] = item;
    return acc;
  },
  {} as Record<PokemonTypeName, TypeMeta>
);

const FALLBACK_CARD_PALETTE = [
  '#62A885',
  '#4F8B96',
  '#EB8F52',
  '#E47052',
  '#5EAED1',
  '#8C99C7',
  '#DFB645',
  '#7265A8',
];

// Iconic visual tweaks matching the reference Pokédex card color variety
const ICONIC_CARD_OVERRIDES: Record<number, string> = {
  1: '#62A885',
  2: '#468C9B',
  3: '#4D9682',
  4: '#F0CB8B',
  5: '#DF6E55',
  6: '#EE9554',
  7: '#67B4C9',
  8: '#9BA5CE',
  9: '#5596C9',
  131: '#5EB2DC',
};

export function getPokemonCardColor(id: number, types: PokemonTypeName[]): string {
  if (ICONIC_CARD_OVERRIDES[id]) {
    return ICONIC_CARD_OVERRIDES[id];
  }
  if (types.length > 0) {
    return TYPE_META_MAP[types[0]].cardBg;
  }
  return FALLBACK_CARD_PALETTE[id % FALLBACK_CARD_PALETTE.length];
}

export interface GenerationInfo {
  id: number;
  roman: string;
  region: string;
  minId: number;
  maxId: number;
}

export const GENERATIONS: GenerationInfo[] = [
  { id: 1, roman: 'I', region: 'Kanto', minId: 1, maxId: 151 },
  { id: 2, roman: 'II', region: 'Johto', minId: 152, maxId: 251 },
  { id: 3, roman: 'III', region: 'Hoenn', minId: 252, maxId: 386 },
  { id: 4, roman: 'IV', region: 'Sinnoh', minId: 387, maxId: 493 },
  { id: 5, roman: 'V', region: 'Unova', minId: 494, maxId: 649 },
  { id: 6, roman: 'VI', region: 'Kalos', minId: 650, maxId: 721 },
  { id: 7, roman: 'VII', region: 'Alola', minId: 722, maxId: 809 },
  { id: 8, roman: 'VIII', region: 'Galar', minId: 810, maxId: 905 },
  { id: 9, roman: 'IX', region: 'Paldea', minId: 906, maxId: 1025 },
];

export function getGenerationByPokemonId(id: number): number {
  const found = GENERATIONS.find((g) => id >= g.minId && id <= g.maxId);
  return found ? found.id : 9;
}

// Attacker -> Defender multiplier (only non-1x entries listed)
const OFFENSIVE_CHART: Record<PokemonTypeName, Partial<Record<PokemonTypeName, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export interface DefenseProfile {
  weaknesses: { type: PokemonTypeName; multiplier: number }[];
  resistances: { type: PokemonTypeName; multiplier: number }[];
  immunities: PokemonTypeName[];
}

export function getDefensiveProfile(types: PokemonTypeName[]): DefenseProfile {
  const weaknesses: { type: PokemonTypeName; multiplier: number }[] = [];
  const resistances: { type: PokemonTypeName; multiplier: number }[] = [];
  const immunities: PokemonTypeName[] = [];

  for (const attacker of POKEMON_TYPES) {
    let mult = 1;
    for (const def of types) {
      const m = OFFENSIVE_CHART[attacker.name][def];
      if (m !== undefined) {
        mult *= m;
      }
    }
    if (mult === 0) {
      immunities.push(attacker.name);
    } else if (mult > 1) {
      weaknesses.push({ type: attacker.name, multiplier: mult });
    } else if (mult < 1) {
      resistances.push({ type: attacker.name, multiplier: mult });
    }
  }

  weaknesses.sort((a, b) => b.multiplier - a.multiplier);
  resistances.sort((a, b) => a.multiplier - b.multiplier);

  return { weaknesses, resistances, immunities };
}

export interface TeamDefenseRow {
  type: PokemonTypeName;
  weakCount: number;
  resistCount: number;
  immuneCount: number;
}

export function analyzeTeamDefense(memberTypesList: PokemonTypeName[][]): TeamDefenseRow[] {
  return POKEMON_TYPES.map((t) => {
    let weakCount = 0;
    let resistCount = 0;
    let immuneCount = 0;

    for (const types of memberTypesList) {
      if (types.length === 0) continue;
      let mult = 1;
      for (const def of types) {
        const m = OFFENSIVE_CHART[t.name][def];
        if (m !== undefined) mult *= m;
      }
      if (mult === 0) immuneCount += 1;
      else if (mult > 1) weakCount += 1;
      else if (mult < 1) resistCount += 1;
    }

    return { type: t.name, weakCount, resistCount, immuneCount };
  });
}
