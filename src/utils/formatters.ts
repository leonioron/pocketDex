import type { BackupPayload, MoveLearnMethod, UserAppState } from '../types/pokemon';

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

export function formatAreaName(rawSlug: string): string {
  const cleaned = rawSlug
    .replace(/-area$/i, '')
    .replace(/-/g, ' ')
    .replace(/\b(\d+f|b\d+f)\b/gi, (m) => m.toUpperCase());

  return cleaned
    .split(' ')
    .filter(Boolean)
    .map((word) => {
      if (/^(B?\d+F|SS|MT)$/i.test(word)) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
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

export function formatEncounterMethodPt(slug: string): string {
  const map: Record<string, string> = {
    walk: 'Grama alta / Caminhar',
    surf: 'Surfando na água',
    'old-rod': 'Pesca (Vara Velha)',
    'good-rod': 'Pesca (Vara Boa)',
    'super-rod': 'Pesca (Super Vara)',
    'rock-smash': 'Quebrar Pedra',
    headbutt: 'Cabeçada em Árvore',
    'dark-grass': 'Grama Escura',
    'grass-spots': 'Grama Tremendo',
    'cave-spots': 'Poeira em Caverna',
    'bridge-spots': 'Sombra na Ponte',
    'surf-spots': 'Água Agitada',
    'super-rod-spots': 'Pesca em Água Agitada',
    gift: 'Presente / NPC',
    'gift-egg': 'Ovo de Presente',
    'only-one': 'Encontro Único / Estático',
    pokeflute: 'Poké Flute',
    'seaweed': 'Algas (Mergulho)',
    'yellow-flowers': 'Flores Amarelas',
    'purple-flowers': 'Flores Roxas',
    'red-flowers': 'Flores Vermelhas',
    'rough-terrain': 'Terreno Rochoso',
    'sos-encounter': 'Chamado SOS',
    'bubbling-spots': 'Água Borbulhando',
    'berry-piles': 'Monte de Berries',
    'npc-trade': 'Troca com NPC',
    'overworld': 'Mapa Aberto / Visível',
  };
  return map[slug] ?? formatDisplayName(slug);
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
        : 'pokedex';

    return {
      valid: true,
      state: {
        version: APP_VERSION,
        theme,
        updatedAt: getLocalDateISO(),
      },
    };
  } catch {
    return { valid: false, error: 'Não foi possível ler o JSON. Verifique a sintaxe.' };
  }
}
