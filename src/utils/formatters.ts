import type { BackupPayload, MoveLearnMethod, PokemonSummary, UserAppState } from '../types/pokemon';

export const APP_VERSION = '1.0.0';

export function formatDexId(id: number): string {
  return `#${String(id).padStart(4, '0')}`;
}

export function formatDisplayName(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatHeightMeters(dm: number): string {
  return `${(dm / 10).toFixed(1)} m`;
}

export function formatWeightKg(hg: number): string {
  return `${(hg / 10).toFixed(1)} kg`;
}

/**
 * Returns local calendar date in YYYY-MM-DD without UTC timezone drift.
 */
export function getLocalDateISO(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatLocalDateBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatLearnMethodPt(method: MoveLearnMethod): string {
  switch (method) {
    case 'level-up':
      return 'Nível';
    case 'machine':
      return 'TM/HM';
    case 'egg':
      return 'Ovo';
    case 'tutor':
      return 'Tutor';
  }
}

export function formatDamageClassPt(cls: 'physical' | 'special' | 'status'): string {
  switch (cls) {
    case 'physical':
      return 'Físico';
    case 'special':
      return 'Especial';
    case 'status':
      return 'Status';
  }
}

export function clampLevel(value: number): number {
  if (!Number.isFinite(value)) return 50;
  return Math.max(1, Math.min(100, Math.round(value)));
}

export function sanitizeNickname(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 24);
}

export function validateBackupJson(rawText: string): {
  valid: boolean;
  error?: string;
  state?: UserAppState;
} {
  try {
    const parsed = JSON.parse(rawText) as Partial<BackupPayload> | Partial<UserAppState>;
    const candidate =
      parsed && typeof parsed === 'object' && 'data' in parsed && parsed.data
        ? (parsed.data as Partial<UserAppState>)
        : (parsed as Partial<UserAppState>);

    if (!candidate || typeof candidate !== 'object') {
      return { valid: false, error: 'JSON inválido ou vazio.' };
    }

    const theme =
      candidate.theme === 'dark' || candidate.theme === 'light' || candidate.theme === 'pokedex'
        ? candidate.theme
        : 'dark';

    const favorites = Array.isArray(candidate.favorites)
      ? Array.from(
          new Set(
            candidate.favorites
              .map((n) => Number(n))
              .filter((n) => Number.isInteger(n) && n >= 1 && n <= 2000)
          )
        )
      : [];

    const captured: Record<number, string> = {};
    if (candidate.captured && typeof candidate.captured === 'object') {
      for (const [k, v] of Object.entries(candidate.captured)) {
        const id = Number(k);
        if (Number.isInteger(id) && id >= 1 && id <= 2000 && typeof v === 'string') {
          captured[id] = v;
        }
      }
    }

    const team = Array.isArray(candidate.team)
      ? candidate.team
          .slice(0, 6)
          .filter((m) => m && typeof m === 'object' && Number.isInteger(Number(m.pokemonId)))
          .map((m, idx) => ({
            slotId: typeof m.slotId === 'string' && m.slotId ? m.slotId : `slot-${Date.now()}-${idx}`,
            pokemonId: Number(m.pokemonId),
            nickname: sanitizeNickname(typeof m.nickname === 'string' ? m.nickname : ''),
            level: clampLevel(Number(m.level ?? 50)),
            selectedMoves: Array.isArray(m.selectedMoves)
              ? m.selectedMoves.filter((mv): mv is string => typeof mv === 'string').slice(0, 4)
              : [],
            notes: typeof m.notes === 'string' ? m.notes.slice(0, 120) : '',
            addedAt: typeof m.addedAt === 'string' && m.addedAt ? m.addedAt : getLocalDateISO(),
          }))
      : [];

    return {
      valid: true,
      state: {
        version: APP_VERSION,
        theme,
        favorites,
        captured,
        team,
        updatedAt: getLocalDateISO(),
      },
    };
  } catch {
    return { valid: false, error: 'Não foi possível ler o JSON. Verifique a sintaxe.' };
  }
}

export function buildCollectionCsv(
  state: UserAppState,
  dexMap: Map<number, PokemonSummary>
): string {
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows: string[] = [
    ['Numero', 'Nome', 'Tipos', 'Favorito', 'Capturado', 'DataCaptura', 'NoTime', 'NivelTime', 'Apelido', 'Golpes'].join(','),
  ];

  const allIds = new Set<number>([
    ...state.favorites,
    ...Object.keys(state.captured).map(Number),
    ...state.team.map((t) => t.pokemonId),
  ]);

  const sortedIds = Array.from(allIds).sort((a, b) => a - b);

  for (const id of sortedIds) {
    const info = dexMap.get(id);
    const teamEntry = state.team.find((t) => t.pokemonId === id);
    const capturedDate = state.captured[id] ?? '';
    rows.push(
      [
        formatDexId(id),
        info ? formatDisplayName(info.name) : `Pokemon ${id}`,
        info ? info.types.join('/') : '',
        state.favorites.includes(id) ? 'Sim' : 'Nao',
        capturedDate ? 'Sim' : 'Nao',
        capturedDate,
        teamEntry ? 'Sim' : 'Nao',
        teamEntry ? teamEntry.level : '',
        teamEntry ? teamEntry.nickname : '',
        teamEntry ? teamEntry.selectedMoves.map(formatDisplayName).join(' | ') : '',
      ]
        .map(escape)
        .join(',')
    );
  }

  return rows.join('\n');
}
