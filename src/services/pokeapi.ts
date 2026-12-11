import { getGameVersionMeta, SEED_ENCOUNTERS_BY_ID } from '../data/mainlineGames';
import {
  SEED_MOVES,
  SEED_MOVES_BY_NAME,
  SEED_POKEMON_DETAILS,
  SEED_POKEMON_SUMMARIES,
} from '../data/seedCatalog';
import { getGenerationByPokemonId, POKEMON_TYPES } from '../data/typesChart';
import type {
  EvolutionStage,
  GenerationSpriteEntry,
  MoveDamageClass,
  MoveEntry,
  MoveLearnMethod,
  PokemonDetail,
  PokemonEncounterLocation,
  PokemonMoveRef,
  PokemonSummary,
  PokemonTypeName,
} from '../types/pokemon';
import {
  formatAreaName,
  formatDisplayName,
  formatEncounterMethodPt,
} from '../utils/formatters';
import {
  getCachedDexIndex,
  getCachedMove,
  getCachedPokemon,
  putCachedDexIndex,
  putCachedMove,
  putCachedPokemon,
} from './storage';

const API_BASE = 'https://pokeapi.co/api/v2';

export const getPixelSpriteUrl = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

export const getOfficialArtworkUrl = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const SEED_DETAIL_MAP = new Map<number, PokemonDetail>(
  SEED_POKEMON_DETAILS.map((p) => [p.id, p])
);

function parseIdFromUrl(url: string): number {
  const match = /\/(\d+)\/?$/.exec(url);
  return match ? Number(match[1]) : 0;
}

function isValidType(val: string): val is PokemonTypeName {
  return [
    'normal',
    'fire',
    'water',
    'electric',
    'grass',
    'ice',
    'fighting',
    'poison',
    'ground',
    'flying',
    'psychic',
    'bug',
    'rock',
    'ghost',
    'dragon',
    'dark',
    'steel',
    'fairy',
  ].includes(val);
}

/**
 * Loads the National Pokédex index (up to 1025 Pokémon) and enriches all entries with
 * their real primary/secondary types so every card has its authentic type background color.
 */
export async function loadDexIndex(
  onProgress?: (list: PokemonSummary[]) => void
): Promise<PokemonSummary[]> {
  const cached = await getCachedDexIndex();
  const hasRichTypes =
    cached && cached.length >= 151 && cached.filter((p) => p.types.length > 0).length >= 150;

  if (hasRichTypes && cached) {
    return cached;
  }

  if (cached && cached.length > 0 && onProgress) {
    onProgress(cached);
  } else if (onProgress) {
    onProgress(SEED_POKEMON_SUMMARIES);
  }

  try {
    const res = await fetch(`${API_BASE}/pokemon?limit=1025&offset=0`);
    if (!res.ok) throw new Error('Falha ao buscar índice PokéAPI');
    const json = (await res.json()) as { results: { name: string; url: string }[] };

    const seedById = new Map(SEED_POKEMON_SUMMARIES.map((s) => [s.id, s]));

    const baseList: PokemonSummary[] = json.results
      .map((entry) => {
        const id = parseIdFromUrl(entry.url);
        const seed = seedById.get(id);
        return {
          id,
          name: entry.name,
          types: seed ? [...seed.types] : [],
          generation: getGenerationByPokemonId(id),
          spriteUrl: getOfficialArtworkUrl(id),
          isOfflineSeed: Boolean(seed),
        };
      })
      .filter((p) => p.id >= 1 && p.id <= 1025);

    if (onProgress) {
      onProgress(baseList);
    }

    const typeSlotsById = new Map<number, { slot: number; type: PokemonTypeName }[]>();
    await Promise.all(
      POKEMON_TYPES.map(async (t) => {
        try {
          const tRes = await fetch(`${API_BASE}/type/${t.name}`);
          if (!tRes.ok) return;
          const tData = (await tRes.json()) as {
            pokemon: { slot: number; pokemon: { url: string } }[];
          };
          const idsSet = new Set<number>();
          for (const item of tData.pokemon) {
            const pid = parseIdFromUrl(item.pokemon.url);
            if (pid >= 1 && pid <= 1025) {
              idsSet.add(pid);
              const existing = typeSlotsById.get(pid) ?? [];
              existing.push({ slot: item.slot ?? 1, type: t.name });
              typeSlotsById.set(pid, existing);
            }
          }
          typeIdsCache.set(t.name, idsSet);
        } catch {
          // Ignore single type failure
        }
      })
    );

    const enrichedList: PokemonSummary[] = baseList.map((p) => {
      const slots = typeSlotsById.get(p.id);
      if (slots && slots.length > 0) {
        const ordered = [...slots]
          .sort((a, b) => a.slot - b.slot)
          .map((s) => s.type);
        return { ...p, types: Array.from(new Set(ordered)) };
      }
      return p;
    });

    await putCachedDexIndex(enrichedList);
    return enrichedList;
  } catch {
    return cached && cached.length > 0 ? cached : SEED_POKEMON_SUMMARIES;
  }
}

const typeIdsCache = new Map<PokemonTypeName, Set<number>>();

export async function fetchPokemonIdsByType(type: PokemonTypeName): Promise<Set<number>> {
  const existing = typeIdsCache.get(type);
  if (existing) return existing;

  const fallbackIds = new Set<number>(
    SEED_POKEMON_SUMMARIES.filter((p) => p.types.includes(type)).map((p) => p.id)
  );

  try {
    const res = await fetch(`${API_BASE}/type/${type}`);
    if (!res.ok) return fallbackIds;
    const data = (await res.json()) as {
      pokemon: { pokemon: { url: string } }[];
    };
    const ids = new Set<number>(fallbackIds);
    for (const item of data.pokemon) {
      const id = parseIdFromUrl(item.pokemon.url);
      if (id >= 1 && id <= 1025) ids.add(id);
    }
    typeIdsCache.set(type, ids);
    return ids;
  } catch {
    return fallbackIds;
  }
}

function extractGenerationSprites(rawSprites: any, id: number): GenerationSpriteEntry[] {
  const result: GenerationSpriteEntry[] = [];
  const pushIf = (
    entryId: string,
    generationLabel: string,
    gameLabel: string,
    normalUrl: string | null | undefined,
    shinyUrl: string | null | undefined,
    isPixelArt: boolean,
    isAnimated = false
  ) => {
    if (!normalUrl) return;
    result.push({
      id: entryId,
      generationLabel,
      gameLabel,
      normalUrl,
      shinyUrl: shinyUrl ?? null,
      isPixelArt,
      isAnimated,
    });
  };

  const v = rawSprites?.versions;
  const other = rawSprites?.other;

  pushIf(
    'pixel-classic',
    'Pixel Art',
    'Sprite Clássico',
    rawSprites?.front_default ?? getPixelSpriteUrl(id),
    rawSprites?.front_shiny,
    true
  );

  if (v?.['generation-v']?.['black-white']?.animated?.front_default) {
    pushIf(
      'gen5-bw-anim',
      'Gen V',
      'Black / White (Animado)',
      v['generation-v']['black-white'].animated.front_default,
      v['generation-v']['black-white'].animated.front_shiny,
      true,
      true
    );
  }

  pushIf(
    'official',
    'Oficial',
    'Artwork Oficial',
    other?.['official-artwork']?.front_default ?? getOfficialArtworkUrl(id),
    other?.['official-artwork']?.front_shiny,
    false
  );
  pushIf(
    'showdown',
    'Animado',
    'Showdown 3D',
    other?.showdown?.front_default,
    other?.showdown?.front_shiny,
    false,
    true
  );
  pushIf(
    'home',
    'Moderno',
    'Pokémon HOME',
    other?.home?.front_default,
    other?.home?.front_shiny,
    false
  );

  if (v) {
    pushIf(
      'gen1-rb',
      'Gen I',
      'Red / Blue',
      v['generation-i']?.['red-blue']?.front_transparent ||
        v['generation-i']?.['red-blue']?.front_default,
      null,
      true
    );
    pushIf(
      'gen1-yellow',
      'Gen I',
      'Yellow',
      v['generation-i']?.yellow?.front_transparent || v['generation-i']?.yellow?.front_default,
      null,
      true
    );

    pushIf(
      'gen2-crystal',
      'Gen II',
      'Crystal',
      v['generation-ii']?.crystal?.front_transparent || v['generation-ii']?.crystal?.front_default,
      v['generation-ii']?.crystal?.front_shiny_transparent ||
        v['generation-ii']?.crystal?.front_shiny,
      true
    );
    pushIf(
      'gen2-gold',
      'Gen II',
      'Gold',
      v['generation-ii']?.gold?.front_transparent || v['generation-ii']?.gold?.front_default,
      v['generation-ii']?.gold?.front_shiny,
      true
    );
    pushIf(
      'gen2-silver',
      'Gen II',
      'Silver',
      v['generation-ii']?.silver?.front_transparent || v['generation-ii']?.silver?.front_default,
      v['generation-ii']?.silver?.front_shiny,
      true
    );

    pushIf(
      'gen3-emerald',
      'Gen III',
      'Emerald',
      v['generation-iii']?.emerald?.front_default,
      v['generation-iii']?.emerald?.front_shiny,
      true
    );
    pushIf(
      'gen3-rs',
      'Gen III',
      'Ruby / Sapphire',
      v['generation-iii']?.['ruby-sapphire']?.front_default,
      v['generation-iii']?.['ruby-sapphire']?.front_shiny,
      true
    );
    pushIf(
      'gen3-frlg',
      'Gen III',
      'FireRed / LeafGreen',
      v['generation-iii']?.['firered-leafgreen']?.front_default,
      v['generation-iii']?.['firered-leafgreen']?.front_shiny,
      true
    );

    pushIf(
      'gen4-plat',
      'Gen IV',
      'Platinum',
      v['generation-iv']?.platinum?.front_default,
      v['generation-iv']?.platinum?.front_shiny,
      true
    );
    pushIf(
      'gen4-dp',
      'Gen IV',
      'Diamond / Pearl',
      v['generation-iv']?.['diamond-pearl']?.front_default,
      v['generation-iv']?.['diamond-pearl']?.front_shiny,
      true
    );
    pushIf(
      'gen4-hgss',
      'Gen IV',
      'HeartGold / SoulSilver',
      v['generation-iv']?.['heartgold-soulsilver']?.front_default,
      v['generation-iv']?.['heartgold-soulsilver']?.front_shiny,
      true
    );

    pushIf(
      'gen5-bw',
      'Gen V',
      'Black / White',
      v['generation-v']?.['black-white']?.front_default,
      v['generation-v']?.['black-white']?.front_shiny,
      true
    );

    pushIf(
      'gen6-xy',
      'Gen VI',
      'X / Y',
      v['generation-vi']?.['x-y']?.front_default,
      v['generation-vi']?.['x-y']?.front_shiny,
      false
    );
    pushIf(
      'gen6-oras',
      'Gen VI',
      'Omega Ruby / Alpha Sapphire',
      v['generation-vi']?.['omegaruby-alphasapphire']?.front_default,
      v['generation-vi']?.['omegaruby-alphasapphire']?.front_shiny,
      false
    );

    pushIf(
      'gen7-usum',
      'Gen VII',
      'Ultra Sun / Ultra Moon',
      v['generation-vii']?.['ultra-sun-ultra-moon']?.front_default,
      v['generation-vii']?.['ultra-sun-ultra-moon']?.front_shiny,
      false
    );
    pushIf(
      'gen8-icons',
      'Gen VIII',
      'Ícone de Jogo',
      v['generation-viii']?.icons?.front_default,
      null,
      true
    );
  }

  return result;
}

function parseEncounters(rawEncounters: any[], id: number): PokemonEncounterLocation[] {
  const dedup = new Map<string, PokemonEncounterLocation>();

  if (Array.isArray(rawEncounters)) {
    for (const loc of rawEncounters) {
      const areaSlug: string = loc?.location_area?.name ?? '';
      if (!areaSlug) continue;
      const areaName = formatAreaName(areaSlug);

      for (const vd of loc?.version_details ?? []) {
        const versionSlug: string = vd?.version?.name ?? '';
        if (!versionSlug) continue;
        const meta = getGameVersionMeta(versionSlug);

        const detailsList = Array.isArray(vd?.encounter_details) ? vd.encounter_details : [];
        let minLevel = 100;
        let maxLevel = 0;
        const methods = new Set<string>();

        for (const ed of detailsList) {
          if (typeof ed.min_level === 'number') minLevel = Math.min(minLevel, ed.min_level);
          if (typeof ed.max_level === 'number') maxLevel = Math.max(maxLevel, ed.max_level);
          if (ed.method?.name) methods.add(formatEncounterMethodPt(ed.method.name));
        }

        if (minLevel === 100) minLevel = 1;
        if (maxLevel === 0) maxLevel = minLevel;

        const key = `${versionSlug}::${areaName}`;
        const chance = Number(vd?.max_chance ?? 0);
        const methodLabel =
          methods.size > 0 ? Array.from(methods).slice(0, 2).join(' / ') : 'Mapa / Encontro';

        const existing = dedup.get(key);
        if (!existing || chance > existing.chance) {
          dedup.set(key, {
            id: `${id}-${key}`,
            versionSlug,
            versionLabel: meta.label,
            versionColor: meta.color,
            areaName,
            methodLabel,
            minLevel,
            maxLevel,
            chance: Math.min(100, chance),
          });
        }
      }
    }
  }

  // Merge offline curated encounters if API returned none or few for iconic starters/legendaries
  const seedLocations = SEED_ENCOUNTERS_BY_ID[id] ?? [];
  if (dedup.size === 0 && seedLocations.length > 0) {
    for (const sl of seedLocations) {
      dedup.set(`${sl.versionSlug}::${sl.areaName}`, sl);
    }
  }

  return Array.from(dedup.values()).sort((a, b) => {
    const orderA = getGameVersionMeta(a.versionSlug).order;
    const orderB = getGameVersionMeta(b.versionSlug).order;
    return orderA - orderB || a.areaName.localeCompare(b.areaName);
  });
}

function buildEvolutionTriggerLabel(details: any[]): string | null {
  if (!Array.isArray(details) || details.length === 0) return null;
  const d = details[0];
  const parts: string[] = [];

  if (d.min_level) parts.push(`Nível ${d.min_level}`);
  if (d.item?.name) parts.push(formatDisplayName(d.item.name));
  if (d.held_item?.name) parts.push(`Segurando ${formatDisplayName(d.held_item.name)}`);
  if (d.min_happiness) parts.push('Amizade');
  if (d.min_affection) parts.push('Afeição');
  if (d.known_move_type?.name) parts.push(`Golpe ${formatDisplayName(d.known_move_type.name)}`);
  if (d.time_of_day) parts.push(d.time_of_day === 'day' ? 'Dia' : 'Noite');
  if (d.trigger?.name === 'trade' && parts.length === 0) parts.push('Troca');
  else if (d.trigger?.name === 'trade') parts.unshift('Troca');

  if (parts.length === 0 && d.trigger?.name) {
    return formatDisplayName(d.trigger.name);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Especial';
}

function parseEvolutionNode(node: any): EvolutionStage {
  const id = parseIdFromUrl(node.species.url);
  return {
    id,
    name: node.species.name,
    spriteUrl: getPixelSpriteUrl(id),
    triggerLabel: buildEvolutionTriggerLabel(node.evolution_details),
    evolvesTo: Array.isArray(node.evolves_to)
      ? node.evolves_to.map((child: any) => parseEvolutionNode(child))
      : [],
  };
}

function mapLearnMethod(raw: string): MoveLearnMethod {
  if (raw === 'level-up' || raw === 'machine' || raw === 'egg' || raw === 'tutor') {
    return raw;
  }
  return 'tutor';
}

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'ATK',
  defense: 'DEF',
  'special-attack': 'SPA',
  'special-defense': 'SPD',
  speed: 'SPE',
};

export async function fetchPokemonDetailHybrid(id: number): Promise<{
  detail: PokemonDetail | null;
  fromOfflineFallback: boolean;
}> {
  const cached = await getCachedPokemon(id);
  if (
    cached &&
    cached.isEnriched &&
    cached.generationSprites.some((s) => s.id === 'pixel-classic') &&
    Array.isArray(cached.encounters)
  ) {
    return { detail: cached, fromOfflineFallback: false };
  }

  const seed = SEED_DETAIL_MAP.get(id) ?? null;

  try {
    const [pokeRes, speciesRes, encRes] = await Promise.all([
      fetch(`${API_BASE}/pokemon/${id}`),
      fetch(`${API_BASE}/pokemon-species/${id}`),
      fetch(`${API_BASE}/pokemon/${id}/encounters`),
    ]);

    if (!pokeRes.ok) {
      return {
        detail: cached ? { ...cached, encounters: cached.encounters ?? SEED_ENCOUNTERS_BY_ID[id] ?? [] } : seed,
        fromOfflineFallback: true,
      };
    }

    const poke = await pokeRes.json();
    const species = speciesRes.ok ? await speciesRes.json() : null;
    const rawEncounters = encRes.ok ? await encRes.json() : [];

    let evolutionChain: EvolutionStage | null = seed?.evolutionChain ?? null;
    if (species?.evolution_chain?.url) {
      try {
        const evoRes = await fetch(species.evolution_chain.url);
        if (evoRes.ok) {
          const evoJson = await evoRes.json();
          if (evoJson?.chain) {
            evolutionChain = parseEvolutionNode(evoJson.chain);
          }
        }
      } catch {
        // Keep seed chain if available
      }
    }

    const types: PokemonTypeName[] = (poke.types ?? [])
      .map((t: any) => t.type?.name)
      .filter((t: string): t is PokemonTypeName => isValidType(t));

    const stats = (poke.stats ?? []).map((s: any) => ({
      key: s.stat.name,
      label: STAT_LABELS[s.stat.name] ?? s.stat.name.toUpperCase(),
      value: Number(s.base_stat ?? 0),
    }));

    const abilities = (poke.abilities ?? []).map((a: any) => ({
      name: a.ability?.name ?? '',
      isHidden: Boolean(a.is_hidden),
    }));

    const moveMap = new Map<string, PokemonMoveRef>();
    for (const m of poke.moves ?? []) {
      const moveName: string = m.move?.name;
      if (!moveName) continue;
      const detailsList = Array.isArray(m.version_group_details) ? m.version_group_details : [];
      const latest = detailsList[detailsList.length - 1];
      const learnMethod = mapLearnMethod(latest?.move_learn_method?.name ?? 'level-up');
      const levelLearnedAt = Number(latest?.level_learned_at ?? 0);
      const seedMove = SEED_MOVES_BY_NAME[moveName];

      moveMap.set(`${moveName}:${learnMethod}`, {
        name: moveName,
        learnMethod,
        levelLearnedAt,
        type: seedMove?.type,
        damageClass: seedMove?.damageClass,
        power: seedMove?.power,
        accuracy: seedMove?.accuracy,
        pp: seedMove?.pp,
      });
    }

    const moves = Array.from(moveMap.values()).sort((a, b) => {
      if (a.learnMethod === 'level-up' && b.learnMethod === 'level-up') {
        return a.levelLearnedAt - b.levelLearnedAt || a.name.localeCompare(b.name);
      }
      if (a.learnMethod === 'level-up') return -1;
      if (b.learnMethod === 'level-up') return 1;
      return a.name.localeCompare(b.name);
    });

    const flavorEntry =
      species?.flavor_text_entries?.find((e: any) => e.language?.name === 'pt-BR') ??
      species?.flavor_text_entries?.find((e: any) => e.language?.name === 'en');

    const genusEntry =
      species?.genera?.find((g: any) => g.language?.name === 'pt-BR') ??
      species?.genera?.find((g: any) => g.language?.name === 'en');

    const cleanedFlavor = flavorEntry?.flavor_text
      ? String(flavorEntry.flavor_text).replace(/[\f\n\r]+/g, ' ').replace(/\s+/g, ' ').trim()
      : seed?.flavorText ?? 'Dados registrados na National Pokédex.';

    const encounters = parseEncounters(rawEncounters, poke.id);

    const detail: PokemonDetail = {
      id: poke.id,
      name: poke.name,
      types,
      generation: getGenerationByPokemonId(poke.id),
      spriteUrl:
        poke.sprites?.other?.['official-artwork']?.front_default ??
        getOfficialArtworkUrl(poke.id),
      isOfflineSeed: Boolean(seed),
      heightDm: Number(poke.height ?? 0),
      weightHg: Number(poke.weight ?? 0),
      flavorText: cleanedFlavor,
      genus: genusEntry?.genus ?? seed?.genus ?? 'Pokémon',
      stats,
      abilities,
      generationSprites: extractGenerationSprites(poke.sprites, poke.id),
      moves,
      evolutionChain,
      encounters,
      isEnriched: true,
    };

    await putCachedPokemon(detail);
    return { detail, fromOfflineFallback: false };
  } catch {
    return {
      detail: cached
        ? { ...cached, encounters: cached.encounters ?? SEED_ENCOUNTERS_BY_ID[id] ?? [] }
        : seed,
      fromOfflineFallback: true,
    };
  }
}

export async function fetchMoveDetailHybrid(moveName: string): Promise<MoveEntry | null> {
  const normalized = moveName.toLowerCase().trim();
  const cached = await getCachedMove(normalized);
  if (cached) return cached;

  const seed = SEED_MOVES_BY_NAME[normalized];
  if (seed) return seed;

  try {
    const res = await fetch(`${API_BASE}/move/${encodeURIComponent(normalized)}`);
    if (!res.ok) return null;
    const data = await res.json();

    const typeRaw = data.type?.name ?? 'normal';
    const type: PokemonTypeName = isValidType(typeRaw) ? typeRaw : 'normal';
    const clsRaw = data.damage_class?.name;
    const damageClass: MoveDamageClass =
      clsRaw === 'physical' || clsRaw === 'special' || clsRaw === 'status' ? clsRaw : 'status';

    const effectEntry =
      data.effect_entries?.find((e: any) => e.language?.name === 'en') ??
      data.flavor_text_entries?.find((e: any) => e.language?.name === 'en');

    const rawEffect =
      effectEntry?.short_effect ||
      effectEntry?.effect ||
      effectEntry?.flavor_text ||
      'Sem descrição detalhada.';
    const effect = String(rawEffect)
      .replace(/\$effect_chance/g, String(data.effect_chance ?? ''))
      .replace(/[\f\n\r]+/g, ' ')
      .trim();

    const genNum = parseIdFromUrl(data.generation?.url ?? '') || 1;
    const learnedByIds: number[] = (data.learned_by_pokemon ?? [])
      .map((p: any) => parseIdFromUrl(p.url))
      .filter((pid: number) => pid >= 1 && pid <= 1025)
      .slice(0, 24);

    const entry: MoveEntry = {
      id: Number(data.id ?? 0),
      name: data.name ?? normalized,
      type,
      damageClass,
      power: data.power ?? null,
      accuracy: data.accuracy ?? null,
      pp: data.pp ?? null,
      priority: Number(data.priority ?? 0),
      generation: genNum,
      effect,
      learnedByIds,
    };

    await putCachedMove(entry);
    return entry;
  } catch {
    return null;
  }
}

export function getInitialMovesCatalog(cachedMoves: MoveEntry[]): MoveEntry[] {
  const map = new Map<string, MoveEntry>();
  for (const m of SEED_MOVES) {
    map.set(m.name, m);
  }
  for (const m of cachedMoves) {
    map.set(m.name, m);
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}
